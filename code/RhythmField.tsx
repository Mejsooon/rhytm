import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * RhythmField — WebGL shader background.
 * A grid of rounded cells (like Rhytm's logo and habit heatmap) that light up
 * in a slow diagonal wave. The pointer leaves a soft ripple. Static for
 * reduced motion, paused off-screen.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */

interface Props {
    base: string
    level1: string
    level2: string
    level3: string
    accent: string
    cell: number
    gap: number
    speed: number
    density: number
    focusX: number
    focusY: number
    interactive: boolean
    style?: React.CSSProperties
}

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uDpr;
uniform float uCell;
uniform float uGap;
uniform float uDensity;
uniform vec2 uFocus;
uniform vec3 uMouse;
uniform vec3 cBase;
uniform vec3 c1;
uniform vec3 c2;
uniform vec3 c3;
uniform vec3 cAcc;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float roundedBox(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main(){
  vec2 frag = gl_FragCoord.xy / uDpr;
  vec2 res = uRes / uDpr;
  frag.y = res.y - frag.y;
  float pitch = uCell + uGap;
  vec2 id = floor(frag / pitch);
  vec2 local = frag - id * pitch - pitch * 0.5;
  float d = roundedBox(local, vec2(uCell * 0.5), uCell * 0.26);
  float shape = 1.0 - smoothstep(-0.6, 0.6, d);

  float h = hash(id);
  float h2 = hash(id + 17.3);
  float wave = sin(dot(id, vec2(0.34, 0.22)) - uTime * 0.9) * 0.5 + 0.5;
  float slow = sin(id.x * 0.11 + uTime * 0.35 + h * 6.2831) * 0.5 + 0.5;
  float v = wave * 0.55 + slow * 0.25 + h * 0.35;

  vec2 cellCenter = (id + 0.5) * pitch;
  float md = distance(cellCenter, uMouse.xy);
  float ring = exp(-pow((md - uMouse.z) / 70.0, 2.0)) * step(0.0, uMouse.z);
  float near = exp(-md / 160.0) * 0.55;
  v += ring * 0.6 + near * step(0.0, uMouse.z);

  vec2 fp = cellCenter / res;
  float fd = distance(fp * vec2(res.x / res.y, 1.0), uFocus * vec2(res.x / res.y, 1.0));
  float mask = 1.0 - smoothstep(0.08, 0.95, fd);
  v *= mix(0.55, 1.15, mask);

  float gate = step(1.0 - uDensity, h2 * 0.6 + v * 0.55);
  vec3 col = cBase;
  float alpha = 0.55 * mask + 0.12;
  if (gate > 0.5) {
    if (v > 1.02) { col = c3; alpha = 0.95; }
    else if (v > 0.84) { col = c2; alpha = 0.9; }
    else { col = c1; alpha = 0.85; }
    if (h > 0.985 && v > 0.8) { col = cAcc; alpha = 1.0; }
    alpha *= mask * 0.9 + 0.1;
  }
  gl_FragColor = vec4(col * shape * alpha, shape * alpha);
}
`

function hexToRgb(hex: string): [number, number, number] {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i.exec(hex || "")
    if (!m) {
        const rgb = /rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(hex || "")
        if (rgb) return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255]
        return [0.9, 0.9, 0.9]
    }
    return [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255]
}

export default function RhythmField(props: Props) {
    const {
        base, level1, level2, level3, accent,
        cell, gap, speed, density, focusX, focusY, interactive, style,
    } = props
    const canvasRef = React.useRef<HTMLCanvasElement>(null)
    const [failed, setFailed] = React.useState(false)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    React.useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true })
        if (!gl) {
            setFailed(true)
            return
        }
        const compile = (type: number, src: string) => {
            const s = gl.createShader(type)!
            gl.shaderSource(s, src)
            gl.compileShader(s)
            return s
        }
        const prog = gl.createProgram()!
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
        gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            setFailed(true)
            return
        }
        gl.useProgram(prog)
        const buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
        const loc = gl.getAttribLocation(prog, "p")
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

        const u = (n: string) => gl.getUniformLocation(prog, n)
        const uRes = u("uRes"), uTime = u("uTime"), uDpr = u("uDpr"), uMouse = u("uMouse")
        gl.uniform1f(u("uCell"), cell)
        gl.uniform1f(u("uGap"), gap)
        gl.uniform1f(u("uDensity"), density)
        gl.uniform2f(u("uFocus"), focusX, focusY)
        gl.uniform3fv(u("cBase"), hexToRgb(base))
        gl.uniform3fv(u("c1"), hexToRgb(level1))
        gl.uniform3fv(u("c2"), hexToRgb(level2))
        gl.uniform3fv(u("c3"), hexToRgb(level3))
        gl.uniform3fv(u("cAcc"), hexToRgb(accent))

        const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
        const resize = () => {
            const r = canvas.getBoundingClientRect()
            canvas.width = Math.max(1, Math.round(r.width * dpr))
            canvas.height = Math.max(1, Math.round(r.height * dpr))
            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.uniform2f(uRes, canvas.width, canvas.height)
            gl.uniform1f(uDpr, dpr)
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(canvas)

        const mouse = { x: -9999, y: -9999, r: -1, target: -1 }
        const onMove = (e: PointerEvent) => {
            const r = canvas.getBoundingClientRect()
            mouse.x = e.clientX - r.left
            mouse.y = e.clientY - r.top
            if (mouse.r < 0 || mouse.r > 420) mouse.r = 0
        }
        if (interactive && !isCanvas) window.addEventListener("pointermove", onMove, { passive: true })

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let raf = 0
        let visible = true
        let last = performance.now()
        let t = 3.0
        const draw = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            t += dt * speed
            if (mouse.r >= 0) mouse.r += dt * 260
            gl.uniform1f(uTime, t)
            gl.uniform3f(uMouse, mouse.x, mouse.y, mouse.r)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
            if (visible && !reduced && !isCanvas) raf = requestAnimationFrame(draw)
        }
        draw(performance.now())

        const io = new IntersectionObserver(([entry]) => {
            const was = visible
            visible = entry.isIntersecting && !document.hidden
            if (visible && !was && !reduced && !isCanvas) {
                last = performance.now()
                raf = requestAnimationFrame(draw)
            }
        })
        io.observe(canvas)

        return () => {
            cancelAnimationFrame(raf)
            io.disconnect()
            ro.disconnect()
            window.removeEventListener("pointermove", onMove)
            gl.getExtension("WEBGL_lose_context")?.loseContext()
        }
    }, [base, level1, level2, level3, accent, cell, gap, speed, density, focusX, focusY, interactive, isCanvas])

    return (
        <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none", ...style }}>
            {!failed && <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />}
        </div>
    )
}

RhythmField.defaultProps = {
    base: "#E4E4E7",
    level1: "#C9DCCD",
    level2: "#6B9A78",
    level3: "#3F7350",
    accent: "#FDE68A",
    cell: 14,
    gap: 6,
    speed: 1,
    density: 0.42,
    focusX: 0.78,
    focusY: 0.28,
    interactive: true,
}

addPropertyControls(RhythmField, {
    base: { type: ControlType.Color, title: "Empty" },
    level1: { type: ControlType.Color, title: "Level 1" },
    level2: { type: ControlType.Color, title: "Level 2" },
    level3: { type: ControlType.Color, title: "Level 3" },
    accent: { type: ControlType.Color, title: "Accent" },
    cell: { type: ControlType.Number, title: "Cell", min: 6, max: 40, step: 1, unit: "px" },
    gap: { type: ControlType.Number, title: "Gap", min: 2, max: 20, step: 1, unit: "px" },
    speed: { type: ControlType.Number, title: "Speed", min: 0, max: 3, step: 0.1 },
    density: { type: ControlType.Number, title: "Density", min: 0, max: 1, step: 0.01 },
    focusX: { type: ControlType.Number, title: "Focus X", min: 0, max: 1, step: 0.01 },
    focusY: { type: ControlType.Number, title: "Focus Y", min: 0, max: 1, step: 0.01 },
    interactive: { type: ControlType.Boolean, title: "Pointer" },
})
