/**
 * Live photographs. A still photograph and a depth map of the same scene are drawn with
 * WebGL, and a virtual camera moves slowly through it: near things slide past far things
 * as they would in film, instead of the whole picture panning as one flat sheet.
 *
 * No framework and no imports, so the offline preview can run the same code.
 * Each live photograph is a <figure data-live-photo data-depth="…" data-move="…"> holding
 * the <img> (which stays as the still picture) and a <canvas>. The figure is also the
 * [data-motion-root] that the pause button marks with [data-paused].
 */

export type CameraMove = 'push' | 'slide' | 'rise'

type Shot = { x: number; y: number; dolly: number }

const TAU = Math.PI * 2

/** A trace of a hand-held float, so the camera never looks locked off. */
function float(t: number, phase: number) {
  return 0.0011 * (Math.sin(t * 0.83 + phase) + 0.6 * Math.sin(t * 1.37 + phase * 1.7) + 0.35 * Math.sin(t * 2.11 + phase))
}

/** Slow camera paths that never quite repeat. */
const MOVES: Record<CameraMove, (t: number) => Shot> = {
  // Moving in towards the scene and easing back, drifting a little sideways.
  push: (t) => ({
    x: 0.008 * Math.sin((TAU * t) / 23) + float(t, 0),
    y: 0.004 * Math.sin((TAU * t) / 31 + 1.3) + float(t, 2),
    dolly: 0.06 * (0.5 - 0.5 * Math.cos((TAU * t) / 26)),
  }),
  // A slow sideways slide, like a camera on a track.
  slide: (t) => ({
    x: 0.016 * Math.sin((TAU * t) / 24) + float(t, 0),
    y: 0.004 * Math.sin((TAU * t) / 33 + 0.7) + float(t, 2),
    dolly: 0.03 * (0.5 - 0.5 * Math.cos((TAU * t) / 29)),
  }),
  // Rising and settling, like a camera on a slow crane.
  rise: (t) => ({
    x: 0.006 * Math.sin((TAU * t) / 29 + 0.4) + float(t, 0),
    y: 0.016 * Math.sin((TAU * t) / 25) + float(t, 2),
    dolly: 0.035 * (0.5 - 0.5 * Math.cos((TAU * t) / 31)),
  }),
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => {
  const c = clamp01(x)
  return c * c * (3 - 2 * c)
}

const VERTEX = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

// For each pixel on screen, march through depth from near to far and take the first
// surface the ray meets, so near objects hide what is behind them as the camera moves.
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_photo;
uniform sampler2D u_depth;
uniform vec2 u_cover;
uniform float u_zoom;
uniform vec2 u_shift;
uniform float u_dolly;
uniform float u_focus;
uniform float u_lod;
uniform float u_grain;
uniform float u_seed;
uniform float u_exposure;

const int STEPS = 28;

vec2 sourceOf(vec2 q, float layer) {
  float e = layer - u_focus;
  return (q - u_shift * e + vec2(0.5) * u_dolly * e) / (1.0 + u_dolly * e);
}

float depthAt(vec2 p) {
  return textureLod(u_depth, p, 0.0).r;
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 q = vec2(0.5) + (v_uv - 0.5) * u_cover / u_zoom;
  float layerBefore = 1.0;
  float gapBefore = depthAt(sourceOf(q, 1.0)) - 1.0;
  vec2 point = sourceOf(q, 0.0);
  for (int i = 1; i <= STEPS; i++) {
    float layer = 1.0 - float(i) / float(STEPS);
    vec2 p = sourceOf(q, layer);
    float gap = depthAt(p) - layer;
    if (gap >= 0.0) {
      float t = gapBefore / min(gapBefore - gap, -1e-5);
      point = sourceOf(q, mix(layerBefore, layer, clamp(t, 0.0, 1.0)));
      break;
    }
    layerBefore = layer;
    gapBefore = gap;
  }
  vec3 color = textureLod(u_photo, clamp(point, 0.0, 1.0), u_lod).rgb * u_exposure;
  // Fine film grain, a new pattern each frame, a little stronger in the shadows.
  float n = hash(gl_FragCoord.xy + u_seed * 61.7) + hash(gl_FragCoord.xy * 1.31 + u_seed * 23.3) - 1.0;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += n * u_grain * (1.15 - 0.6 * luma);
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`

export type LiveRenderer = {
  /** Draws the scene as it looks t seconds into the shot, at the canvas's current size. */
  draw: (t: number) => void
  dispose: () => void
}

/** Sets up WebGL for one photograph and its depth map. Throws if the browser cannot. */
export function createRenderer(
  gl: WebGL2RenderingContext,
  photo: HTMLImageElement,
  depth: HTMLImageElement,
  options: { move?: string; focus?: number } = {},
): LiveRenderer {
  const move = MOVES[options.move as CameraMove] ?? MOVES.push
  const focus = options.focus ?? 0.45

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('shader')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    return shader
  }
  const program = gl.createProgram()
  if (!program) throw new Error('program')
  const vertex = compile(gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT)
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link')
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'a_position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = {
    cover: at('u_cover'),
    zoom: at('u_zoom'),
    shift: at('u_shift'),
    dolly: at('u_dolly'),
    focus: at('u_focus'),
    lod: at('u_lod'),
    grain: at('u_grain'),
    seed: at('u_seed'),
    exposure: at('u_exposure'),
  }

  const textures: WebGLTexture[] = []
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  const upload = (unit: number, source: HTMLImageElement, single: boolean) => {
    const tex = gl.createTexture()
    textures.push(tex)
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    if (single) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, source)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    }
  }
  upload(0, photo, false)
  upload(1, depth, true)
  gl.uniform1i(at('u_photo'), 0)
  gl.uniform1i(at('u_depth'), 1)
  const photoW = photo.naturalWidth
  const photoH = photo.naturalHeight

  return {
    draw(t) {
      const { width, height } = gl.canvas
      // Everything eases in from a still frame that matches the photograph exactly.
      const ramp = smooth(t / 3)
      const shot = move(t)
      const canvasAspect = width / height
      const photoAspect = photoW / photoH
      // The share of the photograph in view along each axis, as CSS object-fit: cover crops it.
      const [coverX, coverY] =
        photoAspect > canvasAspect ? [canvasAspect / photoAspect, 1] : [1, photoAspect / canvasAspect]
      const zoom = 1 + 0.07 * ramp
      const texelsPerPixel = (photoW * coverX) / zoom / width
      gl.viewport(0, 0, width, height)
      gl.uniform2f(u.cover, coverX, coverY)
      gl.uniform1f(u.zoom, zoom)
      gl.uniform2f(u.shift, shot.x * ramp, shot.y * ramp)
      gl.uniform1f(u.dolly, shot.dolly * ramp)
      gl.uniform1f(u.focus, focus)
      gl.uniform1f(u.lod, Math.max(0, Math.log2(texelsPerPixel)))
      gl.uniform1f(u.grain, 0.03 * ramp)
      gl.uniform1f(u.seed, Math.floor(t * 24) % 997)
      gl.uniform1f(u.exposure, 1 + 0.012 * ramp * Math.sin((TAU * t) / 13))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      if (gl.isContextLost()) return
      for (const tex of textures) gl.deleteTexture(tex)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}

function whenLoaded(img: HTMLImageElement) {
  if (img.complete && img.naturalWidth > 0) return img.decode().catch(() => undefined)
  return new Promise<void>((resolve, reject) => {
    img.addEventListener('load', () => resolve(), { once: true })
    img.addEventListener('error', () => reject(new Error('photo')), { once: true })
  })
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('depth'))
    img.src = src
  })
}

/**
 * Starts a live photograph and returns a function that stops it. Does nothing for visitors
 * who ask for reduced motion, or where WebGL 2 is missing: the still photograph stays.
 */
export function startLivePhoto(root: HTMLElement, canvas: HTMLCanvasElement): () => void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const img = root.querySelector('img')
  const depthSrc = root.dataset.depth
  if (reduce.matches || !img || !depthSrc) return () => {}

  let gl: WebGL2RenderingContext | null = null
  let renderer: LiveRenderer | null = null
  let stopped = false
  let started = false
  let visible = false
  let frame = 0
  let elapsed = 0
  let last = 0
  let lastDrawn = 0

  const running = () => !!renderer && visible && !document.hidden && !('paused' in root.dataset) && !reduce.matches

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = Math.max(1, Math.round(canvas.clientWidth * dpr))
    let h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    const cap = 2_000_000
    if (w * h > cap) {
      const k = Math.sqrt(cap / (w * h))
      w = Math.round(w * k)
      h = Math.round(h * k)
    }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
  }

  function tick(now: number) {
    frame = 0
    if (stopped || !renderer || !running()) return
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    elapsed += dt
    // About 30 frames a second is plenty for slow camera moves and saves battery.
    if (now - lastDrawn >= 32) {
      lastDrawn = now
      renderer.draw(elapsed)
    }
    frame = requestAnimationFrame(tick)
  }

  function wake() {
    if (stopped || frame || !running()) return
    last = 0
    frame = requestAnimationFrame(tick)
  }

  function fail() {
    renderer?.dispose()
    renderer = null
    delete root.dataset.liveReady
  }

  function start() {
    if (started || stopped || !img || !depthSrc) return
    started = true
    Promise.all([whenLoaded(img), loadImage(depthSrc)])
      .then(([, depthImage]) => {
        if (stopped) return
        gl = canvas.getContext('webgl2', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          premultipliedAlpha: false,
          powerPreference: 'low-power',
        })
        if (!gl || gl.isContextLost()) return
        renderer = createRenderer(gl, img, depthImage, { move: root.dataset.move, focus: Number(root.dataset.focus ?? 0.45) })
        fit()
        renderer.draw(elapsed)
        root.dataset.liveReady = ''
        resizer.observe(canvas)
        wake()
      })
      .catch(fail)
  }

  // Load the depth map only when the photograph comes near the screen; run only while it is on screen.
  const near = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      near.disconnect()
      start()
    }
  }, { rootMargin: '600px 0px' })
  const watcher = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      wake()
    },
    { rootMargin: '60px 0px' },
  )
  const resizer = new ResizeObserver(() => {
    if (!renderer) return
    fit()
    renderer.draw(elapsed)
  })
  const pauser = new MutationObserver(() => wake())
  const onVisibility = () => wake()
  const onMotionChange = () => {
    if (reduce.matches) delete root.dataset.liveReady
    else if (renderer) {
      root.dataset.liveReady = ''
      wake()
    }
  }
  const onLost = (event: Event) => {
    event.preventDefault()
    renderer = null
    delete root.dataset.liveReady
  }

  canvas.addEventListener('webglcontextlost', onLost)
  document.addEventListener('visibilitychange', onVisibility)
  reduce.addEventListener('change', onMotionChange)
  near.observe(root)
  watcher.observe(root)
  pauser.observe(root, { attributes: true, attributeFilter: ['data-paused'] })

  return () => {
    stopped = true
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    renderer?.dispose()
    renderer = null
    delete root.dataset.liveReady
    near.disconnect()
    watcher.disconnect()
    resizer.disconnect()
    pauser.disconnect()
    canvas.removeEventListener('webglcontextlost', onLost)
    document.removeEventListener('visibilitychange', onVisibility)
    reduce.removeEventListener('change', onMotionChange)
    // Free the context only once the canvas has left the page; React's development re-run keeps it.
    if (gl && !canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
