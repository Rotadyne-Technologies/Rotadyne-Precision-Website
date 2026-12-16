/**
 * Validation for an uploaded drawing: extension, size and the file's own signature,
 * so a renamed file of another type is refused.
 */

export const MAX_DRAWING_BYTES = 4 * 1024 * 1024

type Kind = 'pdf' | 'step' | 'iges' | 'dxf' | 'dwg' | 'png' | 'jpeg'

const EXTENSIONS: Record<string, Kind> = {
  pdf: 'pdf',
  step: 'step',
  stp: 'step',
  igs: 'iges',
  iges: 'iges',
  dxf: 'dxf',
  dwg: 'dwg',
  png: 'png',
  jpg: 'jpeg',
  jpeg: 'jpeg',
}

export const CONTENT_TYPES: Record<Kind, string> = {
  pdf: 'application/pdf',
  step: 'model/step',
  iges: 'model/iges',
  dxf: 'image/vnd.dxf',
  dwg: 'image/vnd.dwg',
  png: 'image/png',
  jpeg: 'image/jpeg',
}

export const ACCEPT = '.pdf,.step,.stp,.igs,.iges,.dxf,.dwg,.png,.jpg,.jpeg'
export const ACCEPT_LABEL = 'PDF, STEP, IGES, DXF, DWG, PNG or JPG'

export type DrawingCheck =
  | { ok: true; name: string; kind: Kind; contentType: string; bytes: Uint8Array }
  | { ok: false; error: string }

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase()
}

/** A file name that is safe to use in storage paths and email headers. */
export function safeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? 'drawing'
  const ext = extensionOf(base)
  const stem = (ext ? base.slice(0, -(ext.length + 1)) : base)
    .normalize('NFKD')
    .replace(/[^A-Za-z0-9._ -]+/g, '_')
    .replace(/\s+/g, '-')
    .replace(/_+/g, '_')
    .replace(/^[-_.]+|[-_.]+$/g, '')
    .slice(0, 80)
  return `${stem || 'drawing'}${ext ? `.${ext}` : ''}`
}

const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length))

function startsWith(bytes: Uint8Array, signature: readonly number[]) {
  return signature.every((b, i) => bytes[i] === b)
}

/** Checks that the first bytes of the file match its extension. */
export function signatureMatches(kind: Kind, bytes: Uint8Array): boolean {
  switch (kind) {
    case 'pdf':
      return ascii(bytes, 0, 1024).includes('%PDF-')
    case 'png':
      return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    case 'jpeg':
      return startsWith(bytes, [0xff, 0xd8, 0xff])
    case 'dwg':
      return /^AC10\d\d/.test(ascii(bytes, 0, 6))
    case 'step': {
      // Some CAD tools start STEP files with a UTF-8 byte-order mark (EF BB BF).
      const bom = startsWith(bytes, [0xef, 0xbb, 0xbf]) ? 3 : 0
      const head = ascii(bytes, bom, 256).replace(/^\s+/, '')
      return head.startsWith('ISO-10303-21')
    }
    case 'iges': {
      // IGES is fixed-format text: 80-column records with the section letter in column 73.
      const firstLine = ascii(bytes, 0, 82).split(/\r?\n/)[0] ?? ''
      return firstLine.length >= 73 && /[SFG]/.test(firstLine.charAt(72))
    }
    case 'dxf': {
      const head = ascii(bytes, 0, 128)
      if (head.startsWith('AutoCAD Binary DXF')) return true
      return /^\s*(?:999\s*\r?\n.*\r?\n\s*)?0\s*\r?\n\s*SECTION/.test(head)
    }
  }
}

export async function checkDrawing(file: File | null): Promise<DrawingCheck | null> {
  if (!file || file.size === 0 || !file.name) return null
  const ext = extensionOf(file.name)
  const kind = EXTENSIONS[ext]
  if (!kind) return { ok: false, error: `Attach the drawing as ${ACCEPT_LABEL}.` }
  if (file.size > MAX_DRAWING_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1)
    return {
      ok: false,
      error: `This file is ${mb}\u00A0MB. The limit is 4\u00A0MB: send a PDF of the drawing here, and we will ask for larger CAD files by email.`,
    }
  }
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!signatureMatches(kind, bytes)) {
    return { ok: false, error: `This file does not look like a ${ext.toUpperCase()} file. Check it opens, then attach it again.` }
  }
  return { ok: true, name: safeFileName(file.name), kind, contentType: CONTENT_TYPES[kind], bytes }
}
