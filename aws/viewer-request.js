// CloudFront Function (viewer request, runtime cloudfront-js-2.0) for the website on AWS.
// scripts/build-aws.mjs copies this file into the site template (aws/site.yml); tests run it as is.
//
// 1. www.<domain> and <domain> are both served. (While the domain's DNS stays at Squarespace,
//    Squarespace forwards the bare domain to www.)
// 2. Addresses of the previous rotadynetools.com site go to the nearest new page
//    (the same map as deploy/cpanel/.htaccess and next.config.ts).
// 3. /about/ goes to /about.
// 4. Clean addresses: /about serves about.html, / serves index.html.

var LEGACY = [
  [/^\/(?:home|index)\.php$/i, '/'],
  [/^\/home(?:\.html)?\/?$/i, '/'],
  [/^\/(?:rfq|request-a-quote|address)(?:\.php|\.html)?\/?$/i, '/contact'],
  [/^\/career(?:\.php|\.html)?\/?$/i, '/careers'],
  [/^\/(?:company_profile|profile|corporate|organizational_chart|client|safety)(?:\.php|\.html)?\/?$/i, '/about'],
  [/^\/(?:certification|qty_engineering_plant|qty_automotive_plant)(?:\.php|\.html)?\/?$/i, '/inspection-facilities'],
  [/^\/(?:infrastructure|infa_engineering_plant|infa_automotive_plant)(?:\.php|\.html)?\/?$/i, '/machining-facilities'],
  // Facility & Quality was split into two pages in December 2026.
  [/^\/quality(?:\.html)?\/?$/i, '/inspection-facilities'],
  [/^\/enginecomponents(?:\.php|\.html)?\/?$/i, '/components#engine-shafts'],
  [/^\/fuelinjectorparts(?:\.php|\.html)?\/?$/i, '/components#fuel-injection'],
  [/^\/microscope(?:\.php|\.html)?\/?$/i, '/components#turned'],
  [/^\/gallery(?:\.php|\.html)?\/?$/i, '/components#gallery-title'],
  [/^\/(?:marineengine|printingmachines|pumpcomponent|shock_absorber|valvecomponets)(?:\.php|\.html)?\/?$/i, '/components'],
  // The old site's leftover template pages, and any other old page file at the top level
  [/^\/(?:index[0-9]+|header[0-9]*|cart)\.html$/i, '/'],
  [/^\/[^\/]+\.php$/i, '/'],
]

// Files that have no extension and must not get .html added.
var EXACT = { '/opengraph-image': true }

function queryString(querystring) {
  var parts = []
  for (var key in querystring) {
    var item = querystring[key]
    var values = item.multiValue && item.multiValue.length ? item.multiValue : [item]
    for (var i = 0; i < values.length; i++) parts.push(values[i].value === '' ? key : key + '=' + values[i].value)
  }
  return parts.length ? '?' + parts.join('&') : ''
}

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: {
      location: { value: location },
      'cache-control': { value: 'public, max-age=86400' },
    },
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- CloudFront calls handler by name
function handler(event) {
  var request = event.request
  var uri = request.uri
  var query = queryString(request.querystring || {})

  for (var i = 0; i < LEGACY.length; i++) {
    if (LEGACY[i][0].test(uri)) {
      var target = LEGACY[i][1]
      var hash = target.indexOf('#')
      return redirect(hash === -1 ? target + query : target.slice(0, hash) + query + target.slice(hash))
    }
  }

  if (uri.length > 1 && uri.charAt(uri.length - 1) === '/') {
    return redirect((uri.replace(/\/+$/, '') || '/') + query)
  }

  if (uri === '/') {
    request.uri = '/index.html'
  } else if (!EXACT[uri] && uri.slice(uri.lastIndexOf('/') + 1).indexOf('.') === -1) {
    request.uri = uri + '.html'
  }
  return request
}
