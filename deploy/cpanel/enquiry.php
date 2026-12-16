<?php
/**
 * Rotadyne website: the enquiry form on a cPanel (Apache + PHP) host.
 *
 * The same rules as the Vercel version (src/app/contact/actions.ts): the enquiry is checked
 * again here, automated posts are refused, one address can send only a few enquiries in a
 * while, and the enquiry is emailed to Rotadyne through the server's own mail, with the
 * drawing attached. A copy of each enquiry is kept in a private folder outside the website.
 *
 * The page's script asks for JSON; a browser without JavaScript gets a plain result page.
 * Written to run on PHP 5.4 and every later version (the hosting ran PHP 5.4 in 2026); set the
 * domain to a current PHP version in cPanel's MultiPHP Manager all the same.
 */

// ---------- Settings ----------
define('ENQUIRY_TO', 'info@rotadynetools.com');        // inbox for enquiries; separate several with commas
define('ENQUIRY_FROM', 'website@rotadynetools.com');   // sender, on the site's own domain
define('ENQUIRY_FROM_NAME', 'Rotadyne Website');
define('CONTACT_EMAIL', 'info@rotadynetools.com');
define('CONTACT_PHONE', '+91 233 221 1550');
define('CONTACT_PHONE_TEL', '+912332211550');

define('MAX_DRAWING_BYTES', 4194304); // 4 MB
define('MIN_FILL_MS', 2500);
define('MAX_FORM_AGE_MS', 86400000);
define('ACCEPT_LABEL', 'PDF, STEP, IGES, DXF, DWG, PNG or JPG');
define('NBSP', "\xC2\xA0");
define('RSQUO', "\xE2\x80\x99");

function rate_windows() { return array(array(5, 600), array(20, 86400)); } // [enquiries, seconds]

function limits() {
  return array(
    'name' => 120, 'company' => 160, 'email' => 254, 'phone' => 32,
    'part' => 200, 'material' => 120, 'notes' => 3000, 'links' => 3,
  );
}

function quantities() {
  return array(
    'Samples or prototypes', 'Up to 1,000 a year', '1,000 to 10,000 a year',
    '10,000 to 50,000 a year', 'More than 50,000 a year', 'Not sure yet',
  );
}

function extensions() {
  return array(
    'pdf' => 'pdf', 'step' => 'step', 'stp' => 'step', 'igs' => 'iges', 'iges' => 'iges',
    'dxf' => 'dxf', 'dwg' => 'dwg', 'png' => 'png', 'jpg' => 'jpeg', 'jpeg' => 'jpeg',
  );
}

function content_types() {
  return array(
    'pdf' => 'application/pdf', 'step' => 'model/step', 'iges' => 'model/iges', 'dxf' => 'image/vnd.dxf',
    'dwg' => 'image/vnd.dwg', 'png' => 'image/png', 'jpeg' => 'image/jpeg',
  );
}

function too_large_message($size) {
  $lead = $size ? 'This file is ' . number_format($size / 1048576, 1) . NBSP . 'MB.' : 'This file is too large.';
  return $lead . ' The limit is 4' . NBSP . 'MB: send a PDF of the drawing here, and we will ask for larger CAD files by email.';
}

/** Random bytes on every PHP version: random_bytes (7+), OpenSSL, or mt_rand as a last resort. */
function some_random_bytes($length) {
  // phpcs:ignore PHPCompatibility.FunctionUse.NewFunctions.random_bytesFound -- guarded by function_exists
  if (function_exists('random_bytes')) return random_bytes($length);
  if (function_exists('openssl_random_pseudo_bytes')) {
    $bytes = openssl_random_pseudo_bytes($length);
    if ($bytes !== false && strlen($bytes) === $length) return $bytes;
  }
  $bytes = '';
  for ($i = 0; $i < $length; $i++) $bytes .= chr(mt_rand(0, 255));
  return $bytes;
}

// ---------- Helpers ----------
function text_length($text) {
  return function_exists('mb_strlen') ? mb_strlen($text, 'UTF-8') : (int) preg_match_all('/./us', $text);
}

/** Trims, removes control characters and, for single-line fields, line breaks. */
function clean($value, $multiline = false) {
  if (!is_string($value) || !preg_match('//u', $value)) return '';
  $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $value);
  $text = $multiline ? preg_replace("/\r\n?/", "\n", $text) : preg_replace('/\s+/u', ' ', $text);
  return trim((string) $text);
}

function count_links($text) {
  return (int) preg_match_all('/\b(?:https?:\/\/|www\.)\S+/i', $text);
}

function contact_line() {
  return 'email ' . CONTACT_EMAIL . ' or call ' . CONTACT_PHONE . '.';
}

function read_fields() {
  $get = function ($name) { return isset($_POST[$name]) ? $_POST[$name] : ''; };
  return [
    'name' => clean($get('name')),
    'company' => clean($get('company')),
    'email' => strtolower(clean($get('email'))),
    'phone' => clean($get('phone')),
    'part' => clean($get('part')),
    'material' => clean($get('material')),
    'quantity' => clean($get('quantity')),
    'notes' => clean($get('notes'), true),
  ];
}

function validate_fields($f) {
  $L = limits();
  $e = [];
  $name = text_length($f['name']);
  if ($name < 2) $e['name'] = 'Enter your name.';
  elseif ($name > $L['name']) $e['name'] = 'Shorten your name to ' . $L['name'] . ' characters or fewer.';
  elseif (count_links($f['name'])) $e['name'] = 'Enter your name without a web address.';

  $company = text_length($f['company']);
  if ($company < 2) $e['company'] = 'Enter your company' . RSQUO . 's name.';
  elseif ($company > $L['company']) $e['company'] = 'Shorten the company name to ' . $L['company'] . ' characters or fewer.';

  if ($f['email'] === '') $e['email'] = 'Enter your email address so we can reply.';
  elseif (text_length($f['email']) > $L['email'] || !preg_match('/^[^\s@<>()\[\]\\\\,;:"]{1,64}@[^\s@<>()\[\]\\\\,;:"]+\.[A-Za-z]{2,}$/u', $f['email']))
    $e['email'] = 'Enter an email address in the format name@company.com.';

  if ($f['phone'] !== '') {
    $digits = strlen(preg_replace('/\D/', '', $f['phone']));
    if (!preg_match('/^[+()\-.\s0-9]{7,32}$/', $f['phone']) || $digits < 7 || $digits > 15)
      $e['phone'] = 'Enter a phone number with country code, for example +91 233 221 1550, or leave it empty.';
  }

  $part = text_length($f['part']);
  if ($part < 2) $e['part'] = 'Describe the part: its name, number or what it does.';
  elseif ($part > $L['part']) $e['part'] = 'Shorten this to ' . $L['part'] . ' characters or fewer, and add detail in the notes.';

  if (text_length($f['material']) > $L['material']) $e['material'] = 'Shorten the material to ' . $L['material'] . ' characters or fewer.';

  if ($f['quantity'] !== '' && !in_array($f['quantity'], quantities(), true)) $e['quantity'] = 'Choose a quantity from the list.';

  if (text_length($f['notes']) > $L['notes']) $e['notes'] = 'Shorten the notes to ' . $L['notes'] . ' characters or fewer.';
  elseif (count_links($f['notes']) > $L['links']) $e['notes'] = 'Include no more than ' . $L['links'] . ' web links in the notes.';

  return $e;
}

function extension_of($name) {
  $dot = strrpos($name, '.');
  return $dot === false ? '' : strtolower(substr($name, $dot + 1));
}

/** A file name that is safe in email headers and on disk. */
function safe_file_name($name) {
  $parts = preg_split('#[\\\\/]#', $name);
  $base = (string) end($parts);
  $ext = extension_of($base);
  $stem = $ext !== '' ? substr($base, 0, -(strlen($ext) + 1)) : $base;
  if (class_exists('Normalizer')) $stem = (string) Normalizer::normalize($stem, Normalizer::FORM_KD);
  $stem = preg_replace('/[^A-Za-z0-9._ -]+/', '_', $stem);
  $stem = preg_replace('/\s+/', '-', $stem);
  $stem = preg_replace('/_+/', '_', $stem);
  $stem = substr(preg_replace('/^[-_.]+|[-_.]+$/', '', $stem), 0, 80);
  return ($stem !== '' ? $stem : 'drawing') . ($ext !== '' ? '.' . $ext : '');
}

/** Checks that the first bytes of the file match its extension. */
function signature_matches($kind, $head) {
  switch ($kind) {
    case 'pdf':
      return strpos(substr($head, 0, 1024), '%PDF-') !== false;
    case 'png':
      return strncmp($head, "\x89PNG\r\n\x1a\n", 8) === 0;
    case 'jpeg':
      return strncmp($head, "\xFF\xD8\xFF", 3) === 0;
    case 'dwg':
      return (bool) preg_match('/^AC10\d\d/', substr($head, 0, 6));
    case 'step':
      $start = strncmp($head, "\xEF\xBB\xBF", 3) === 0 ? 3 : 0;
      return strpos(ltrim(substr($head, $start, 256)), 'ISO-10303-21') === 0;
    case 'iges':
      $line = preg_split('/\r?\n/', substr($head, 0, 82))[0];
      return strlen($line) >= 73 && strpos('SFG', $line[72]) !== false;
    case 'dxf':
      $start = substr($head, 0, 128);
      if (strpos($start, 'AutoCAD Binary DXF') === 0) return true;
      return (bool) preg_match('/^\s*(?:999\s*\r?\n.*\r?\n\s*)?0\s*\r?\n\s*SECTION/', $start);
  }
  return false;
}

/** null when no file was attached; otherwise ['ok' => true, ...] or ['ok' => false, 'error' => ...]. */
function check_drawing() {
  if (empty($_FILES['drawing']) || !is_array($_FILES['drawing'])) return null;
  $file = $_FILES['drawing'];
  $error = isset($file['error']) ? (int) $file['error'] : UPLOAD_ERR_NO_FILE;
  if ($error === UPLOAD_ERR_NO_FILE || ($error === UPLOAD_ERR_OK && (int) $file['size'] === 0)) return null;
  $name = is_string($file['name']) ? $file['name'] : '';
  if ($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE) {
    return ['ok' => false, 'error' => too_large_message(0)];
  }
  if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
    return ['ok' => false, 'error' => 'The drawing did not arrive. Attach it again.'];
  }
  $ext = extension_of($name);
  $kinds = extensions();
  if (!isset($kinds[$ext])) return ['ok' => false, 'error' => 'Attach the drawing as ' . ACCEPT_LABEL . '.'];
  $kind = $kinds[$ext];
  $types = content_types();
  $size = (int) $file['size'];
  if ($size > MAX_DRAWING_BYTES) {
    return ['ok' => false, 'error' => too_large_message($size)];
  }
  $bytes = (string) file_get_contents($file['tmp_name']);
  if (!signature_matches($kind, $bytes)) {
    return ['ok' => false, 'error' => 'This file does not look like a ' . strtoupper($ext) . ' file. Check it opens, then attach it again.'];
  }
  return ['ok' => true, 'name' => safe_file_name($name), 'type' => $types[$kind], 'bytes' => $bytes];
}

function private_dir() {
  // One level above the website's folder, so nothing in it can be opened from the web.
  $dir = dirname(__DIR__) . '/.rotadyne-enquiries';
  if (!is_dir($dir)) @mkdir($dir, 0700, true);
  if (is_dir($dir) && is_writable($dir)) return $dir;
  $tmp = rtrim(sys_get_temp_dir(), '/') . '/rotadyne-enquiries-' . substr(md5(__DIR__), 0, 12);
  if (!is_dir($tmp)) @mkdir($tmp, 0700, true);
  return $tmp;
}

/** Sliding-window limit per client address. Only enquiries that would be sent are counted. */
function rate_limited($address) {
  $file = private_dir() . '/rate-' . hash('sha256', $address) . '.json';
  $handle = @fopen($file, 'c+');
  if (!$handle) return false;
  flock($handle, LOCK_EX);
  $now = time();
  $longest = 0;
  foreach (rate_windows() as $w) $longest = max($longest, $w[1]);
  $times = json_decode((string) stream_get_contents($handle), true);
  $times = array_values(array_filter(is_array($times) ? $times : [], function ($t) use ($now, $longest) {
    return is_int($t) && $now - $t < $longest;
  }));
  $limited = false;
  foreach (rate_windows() as $w) {
    $recent = count(array_filter($times, function ($t) use ($now, $w) { return $now - $t < $w[1]; }));
    if ($recent >= $w[0]) $limited = true;
  }
  if (!$limited) $times[] = $now;
  ftruncate($handle, 0);
  rewind($handle);
  fwrite($handle, json_encode($times));
  flock($handle, LOCK_UN);
  fclose($handle);
  return $limited;
}

function reference() {
  $alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  $code = '';
  for ($i = 0; $i < 6; $i++) $code .= $alphabet[ord(some_random_bytes(1)) % 36];
  return 'RFQ-' . gmdate('Ymd') . '-' . $code;
}

function header_safe($text, $max = 140) {
  return substr(preg_replace('/[\r\n]+/', ' ', $text), 0, $max);
}

function encode_header($text) {
  return preg_match('/[^\x20-\x7E]/', $text) ? '=?UTF-8?B?' . base64_encode($text) . '?=' : $text;
}

function e($text) {
  return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function compose_email($f, $ref, $drawing) {
  $rows = [
    ['Reference', $ref],
    ['Name', $f['name']],
    ['Company', $f['company']],
    ['Email', $f['email']],
    ['Phone', $f['phone'] !== '' ? $f['phone'] : 'Not given'],
    ['Part', $f['part']],
    ['Material', $f['material'] !== '' ? $f['material'] : 'Not given'],
    ['Annual quantity', $f['quantity'] !== '' ? $f['quantity'] : 'Not given'],
    ['Drawing', $drawing ? $drawing['name'] . ' (' . round(strlen($drawing['bytes']) / 1024) . ' KB), attached' : 'None attached'],
  ];
  $notes = $f['notes'] !== '' ? $f['notes'] : 'None';
  $text = "New enquiry from the website.\n\n";
  foreach ($rows as $row) $text .= $row[0] . ': ' . $row[1] . "\n";
  $text .= "\nNotes:\n" . $notes . "\n\nReply to this email to answer the enquirer directly.\n";
  $html = '<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1c1e21">'
    . '<p>New enquiry from the website.</p><table cellpadding="6" cellspacing="0" style="border-collapse:collapse">';
  foreach ($rows as $row) $html .= '<tr><td style="color:#545a61;vertical-align:top">' . e($row[0]) . '</td><td>' . e($row[1]) . '</td></tr>';
  $html .= '</table><p style="color:#545a61;margin-bottom:4px">Notes</p><p style="white-space:pre-wrap;margin-top:0">' . e($notes)
    . '</p><p style="color:#545a61">Reply to this email to answer the enquirer directly.</p></body></html>';
  $subject = header_safe('Enquiry ' . $ref . ': ' . $f['part'] . ' (' . $f['company'] . ')');
  return ['subject' => $subject, 'text' => $text, 'html' => $html];
}

function send_email($message, $replyTo, $ref, $drawing) {
  if (!function_exists('mail')) return false;
  $mixed = 'mixed-' . bin2hex(some_random_bytes(12));
  $alt = 'alt-' . bin2hex(some_random_bytes(12));
  $eol = "\r\n";
  $headers = [
    'From: ' . encode_header(ENQUIRY_FROM_NAME) . ' <' . ENQUIRY_FROM . '>',
    'Reply-To: ' . header_safe($replyTo, 254),
    'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="' . $mixed . '"',
    'X-Enquiry-Reference: ' . $ref,
  ];
  $body = '--' . $mixed . $eol
    . 'Content-Type: multipart/alternative; boundary="' . $alt . '"' . $eol . $eol
    . '--' . $alt . $eol
    . 'Content-Type: text/plain; charset=UTF-8' . $eol
    . 'Content-Transfer-Encoding: base64' . $eol . $eol
    . chunk_split(base64_encode($message['text']), 76, $eol)
    . '--' . $alt . $eol
    . 'Content-Type: text/html; charset=UTF-8' . $eol
    . 'Content-Transfer-Encoding: base64' . $eol . $eol
    . chunk_split(base64_encode($message['html']), 76, $eol)
    . '--' . $alt . '--' . $eol;
  if ($drawing) {
    $body .= '--' . $mixed . $eol
      . 'Content-Type: ' . $drawing['type'] . '; name="' . $drawing['name'] . '"' . $eol
      . 'Content-Disposition: attachment; filename="' . $drawing['name'] . '"' . $eol
      . 'Content-Transfer-Encoding: base64' . $eol . $eol
      . chunk_split(base64_encode($drawing['bytes']), 76, $eol);
  }
  $body .= '--' . $mixed . '--' . $eol;
  $subject = encode_header($message['subject']);
  $sent = @mail(ENQUIRY_TO, $subject, $body, implode($eol, $headers), '-f' . ENQUIRY_FROM);
  if (!$sent) $sent = @mail(ENQUIRY_TO, $subject, $body, implode($eol, $headers));
  return (bool) $sent;
}

/** A private copy of the enquiry and its drawing, outside the website's folder. */
function keep_copy($f, $ref, $drawing, $emailed) {
  $dir = private_dir() . '/' . gmdate('Y-m') . '/' . $ref;
  if (!@mkdir($dir, 0700, true) && !is_dir($dir)) return;
  $record = $f + ['reference' => $ref, 'received' => gmdate('c'), 'emailed' => $emailed];
  if ($drawing) $record['drawing'] = $drawing['name'];
  @file_put_contents($dir . '/enquiry.json', json_encode($record, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  if ($drawing) @file_put_contents($dir . '/' . $drawing['name'], $drawing['bytes']);
}

// ---------- Answer ----------
function wants_json() {
  return isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;
}

function respond($state, $status = 200) {
  http_response_code($status);
  header('Cache-Control: no-store');
  if (wants_json()) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($state, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
  }
  header('Content-Type: text/html; charset=utf-8');
  $title = 'Enquiry not sent';
  $body = '';
  switch ($state['status']) {
    case 'sent':
      $title = 'Enquiry sent';
      $body = '<p>Your reference is <strong>' . e($state['reference']) . '</strong>. We will reply to <strong>' . e($state['email'])
        . '</strong>. If you do not hear from us, call <a href="tel:' . CONTACT_PHONE_TEL . '">' . e(CONTACT_PHONE) . '</a> and quote the reference.</p>';
      break;
    case 'invalid':
      $title = 'Check your enquiry';
      $body = '<p>Go back to the form, correct these and send it again:</p><ul>';
      foreach ($state['errors'] as $message) $body .= '<li>' . e($message) . '</li>';
      $body .= '</ul>';
      if (!empty($state['hadDrawing'])) $body .= '<p>Attach the drawing again: browsers clear the file when you go back.</p>';
      break;
    case 'unavailable':
      $body = '<p>Online enquiries are not working at the moment. Email <a href="mailto:' . CONTACT_EMAIL . '">' . CONTACT_EMAIL
        . '</a> with the drawing attached, or call <a href="tel:' . CONTACT_PHONE_TEL . '">' . e(CONTACT_PHONE) . '</a>.</p>';
      break;
    default:
      $body = '<p>' . e($state['message']) . '</p>';
  }
  echo '<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    . '<meta name="robots" content="noindex"><title>' . e($title) . ' | Rotadyne Precision Engineering</title>'
    . '<style>body{margin:0;background:#f3f2ee;color:#1c1e21;font:18px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'
    . 'main{max-width:40rem;margin:0 auto;padding:4rem 1.25rem}h1{font-weight:400;font-size:2.4rem;line-height:1.1;margin:0 0 1.5rem}'
    . 'a{color:inherit}li{margin:.4rem 0}.actions{margin-top:2rem;display:flex;gap:1.5rem;flex-wrap:wrap}'
    . '.button{background:#d8222a;color:#fff;padding:.75rem 1.25rem;text-decoration:none;font-weight:600}</style></head>'
    . '<body><main><h1>' . e($title) . '</h1>' . $body
    . '<p class="actions"><a class="button" href="/contact">Back to the enquiry form</a><a href="/">Rotadyne home page</a></p></main></body></html>';
  exit;
}

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: /contact', true, 303);
  exit;
}

$rejected = ['status' => 'rejected', 'message' => 'This enquiry could not be sent. ' . ucfirst(contact_line())];

// Posts from other websites are refused.
if (!empty($_SERVER['HTTP_ORIGIN'])) {
  $origin = parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST);
  $host = preg_replace('/:\d+$/', '', isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');
  if (!$origin || strcasecmp($origin, $host) !== 0) respond($rejected, 403);
}

// The upload was larger than the server accepts, so PHP dropped the whole form.
if (empty($_POST) && isset($_SERVER['CONTENT_LENGTH']) && (int) $_SERVER['CONTENT_LENGTH'] > 0) {
  respond(['status' => 'invalid', 'errors' => ['drawing' => too_large_message(0)], 'values' => (object) [], 'hadDrawing' => true]);
}

// Automated submissions: answer without detail and send nothing.
$honeypot = isset($_POST['website']) ? (string) $_POST['website'] : '';
$elapsed = isset($_POST['elapsed']) ? (string) $_POST['elapsed'] : '';
if (trim($honeypot) !== '') respond($rejected);
if ($elapsed !== '' && (!is_numeric($elapsed) || (float) $elapsed < MIN_FILL_MS || (float) $elapsed > MAX_FORM_AGE_MS)) respond($rejected);

$fields = read_fields();
$errors = validate_fields($fields);
$drawing = check_drawing();
if ($drawing && !$drawing['ok']) $errors['drawing'] = $drawing['error'];
if ($errors) {
  respond(['status' => 'invalid', 'errors' => $errors, 'values' => $fields, 'hadDrawing' => (bool) $drawing]);
}

if (rate_limited(isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown')) {
  respond(['status' => 'rate_limited', 'message' => 'Too many enquiries have come from this connection in a short time. Wait ten minutes and send it again, or ' . contact_line()], 429);
}

if (!function_exists('mail')) {
  respond(['status' => 'unavailable', 'values' => $fields]);
}

$ref = reference();
$attachment = $drawing && $drawing['ok'] ? $drawing : null;
$sent = send_email(compose_email($fields, $ref, $attachment), $fields['email'], $ref, $attachment);
keep_copy($fields, $ref, $attachment, $sent);
if (!$sent) {
  respond(['status' => 'failed', 'values' => $fields, 'message' => 'The enquiry could not be delivered just now. Try again in a few minutes, or ' . contact_line()]);
}
respond(['status' => 'sent', 'reference' => $ref, 'email' => $fields['email']]);
