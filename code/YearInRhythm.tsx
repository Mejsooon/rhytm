import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * YearInRhythm — a 3D habit heatmap built with Three.js. 53 weeks × 7 days of
 * rounded tiles rise week by week as the section scrolls (GSAP ScrollTrigger),
 * with a light pointer tilt. Falls back to a flat 2D heatmap when WebGL or the
 * libraries are unavailable, on the Framer canvas, and for reduced motion.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */

interface Props {
    empty: string
    level1: string
    level2: string
    level3: string
    level4: string
    accent: string
    label: string
    style?: React.CSSProperties
}

const THREE_URL = "https://esm.sh/three@0.160.0"
const ROUNDED_URL = "https://esm.sh/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js"
const GSAP_URL = "https://esm.sh/gsap@3.12.5"
const ST_URL = "https://esm.sh/gsap@3.12.5/ScrollTrigger"

const WEEKS = 53
const DAYS = 7

function makeData(): number[] {
    let seed = 7
    const rnd = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
    }
    const out: number[] = []
    for (let w = 0; w < WEEKS; w++) {
        const habitStrength = 0.25 + 0.65 * (w / WEEKS) + Math.sin(w / 4) * 0.08
        for (let d = 0; d < DAYS; d++) {
            const weekend = d >= 5 ? -0.15 : 0
            const v = habitStrength + weekend + (rnd() - 0.5) * 0.55
            out.push(v < 0.18 ? 0 : v < 0.42 ? 1 : v < 0.62 ? 2 : v < 0.82 ? 3 : 4)
        }
    }
    return out
}

function Flat({ colors, data, label }: { colors: string[]; data: number[]; label: string }) {
    return (
        <div role="img" aria-label={label} style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${WEEKS}, 1fr)`, gridAutoFlow: "column", gridTemplateRows: `repeat(${DAYS}, 1fr)`, gap: 3, width: "100%", aspectRatio: `${WEEKS} / ${DAYS}` }}>
                {data.map((lv, i) => (
                    <div key={i} style={{ borderRadius: 3, background: colors[lv] }} />
                ))}
            </div>
        </div>
    )
}

export default function YearInRhythm(props: Props) {
    const { empty, level1, level2, level3, level4, accent, label, style } = props
    const colors = [empty, level1, level2, level3, level4]
    const data = React.useMemo(makeData, [])
    const hostRef = React.useRef<HTMLDivElement>(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [mode, setMode] = React.useState<"loading" | "3d" | "flat">(isCanvas ? "flat" : "loading")

    React.useEffect(() => {
        if (isCanvas) return
        const host = hostRef.current
        if (!host) return
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const probe = document.createElement("canvas")
        if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) {
            setMode("flat")
            return
        }
        let disposed = false
        let teardown: (() => void) | undefined

        const start = async () => {
            const THREE: any = await import(/* @vite-ignore */ THREE_URL)
            let Rounded: any = null
            try {
                Rounded = (await import(/* @vite-ignore */ ROUNDED_URL)).RoundedBoxGeometry
            } catch {}
            let gsap: any = null
            let ScrollTrigger: any = null
            try {
                const [g, st] = await Promise.all([import(/* @vite-ignore */ GSAP_URL), import(/* @vite-ignore */ ST_URL)])
                gsap = g.gsap || g.default
                ScrollTrigger = st.ScrollTrigger || st.default
                gsap.registerPlugin(ScrollTrigger)
            } catch {}
            if (disposed) return

            const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
            renderer.outputColorSpace = THREE.SRGBColorSpace
            host.appendChild(renderer.domElement)
            renderer.domElement.style.display = "block"
            renderer.domElement.setAttribute("role", "img")
            renderer.domElement.setAttribute("aria-label", label)

            const scene = new THREE.Scene()
            const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
            camera.position.set(30, 34, 40)
            camera.lookAt(0, 0, 0)

            scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe7e1, 1.6))
            const sun = new THREE.DirectionalLight(0xffffff, 1.6)
            sun.position.set(-20, 40, 25)
            scene.add(sun)

            const size = 0.82
            const geo = Rounded ? new Rounded(size, 1, size, 3, 0.16) : new THREE.BoxGeometry(size, 1, size)
            geo.translate(0, 0.5, 0)
            const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.0 })
            const count = WEEKS * DAYS
            const mesh = new THREE.InstancedMesh(geo, mat, count)
            const group = new THREE.Group()
            group.add(mesh)
            scene.add(group)

            const palette = colors.map((c) => new THREE.Color(c))
            const accentColor = new THREE.Color(accent)
            const heights = data.map((lv) => 0.12 + lv * 0.42)
            const best = data.reduce((bi, lv, i) => (lv === 4 && i > count - 40 ? i : bi), -1)
            for (let i = 0; i < count; i++) mesh.setColorAt(i, i === best ? accentColor : palette[data[i]])
            mesh.instanceColor!.needsUpdate = true

            const dummy = new THREE.Object3D()
            const state = { progress: reduced ? 1 : 0 }
            const layout = () => {
                for (let i = 0; i < count; i++) {
                    const w = Math.floor(i / DAYS)
                    const d = i % DAYS
                    const local = Math.min(1, Math.max(0, state.progress * (WEEKS + 10) - w) / 10)
                    const eased = 1 - Math.pow(1 - local, 3)
                    dummy.position.set((w - WEEKS / 2) * 1, 0, (d - DAYS / 2) * 1)
                    dummy.scale.set(1, Math.max(0.04, heights[i] * eased), 1)
                    dummy.updateMatrix()
                    mesh.setMatrixAt(i, dummy.matrix)
                }
                mesh.instanceMatrix.needsUpdate = true
            }
            layout()

            const fit = () => {
                const r = host.getBoundingClientRect()
                renderer.setSize(r.width, r.height, false)
                renderer.domElement.style.width = r.width + "px"
                renderer.domElement.style.height = r.height + "px"
                const aspect = r.width / Math.max(1, r.height)
                const half = 17.5
                camera.left = -half
                camera.right = half
                camera.top = half / aspect
                camera.bottom = -half / aspect
                camera.zoom = aspect < 1.6 ? 0.95 : 1.25
                camera.updateProjectionMatrix()
            }
            fit()
            const ro = new ResizeObserver(fit)
            ro.observe(host)

            const tilt = { x: 0, y: 0, tx: 0, ty: 0 }
            const onMove = (e: PointerEvent) => {
                const r = host.getBoundingClientRect()
                tilt.tx = ((e.clientX - r.left) / r.width - 0.5) * 0.18
                tilt.ty = ((e.clientY - r.top) / r.height - 0.5) * 0.08
            }
            host.addEventListener("pointermove", onMove)

            let trigger: any = null
            if (gsap && ScrollTrigger && !reduced) {
                trigger = gsap.to(state, {
                    progress: 1,
                    ease: "none",
                    scrollTrigger: { trigger: host, start: "top 85%", end: "bottom 40%", scrub: 0.8 },
                    onUpdate: layout,
                })
            } else {
                state.progress = 1
                layout()
            }

            let raf = 0
            let visible = true
            const tick = () => {
                tilt.x += (tilt.tx - tilt.x) * 0.06
                tilt.y += (tilt.ty - tilt.y) * 0.06
                group.rotation.y = tilt.x
                group.rotation.x = tilt.y
                renderer.render(scene, camera)
                if (visible) raf = requestAnimationFrame(tick)
            }
            const io = new IntersectionObserver(([entry]) => {
                const was = visible
                visible = entry.isIntersecting
                if (visible && !was) raf = requestAnimationFrame(tick)
            })
            io.observe(host)
            tick()
            setMode("3d")

            teardown = () => {
                cancelAnimationFrame(raf)
                io.disconnect()
                ro.disconnect()
                host.removeEventListener("pointermove", onMove)
                trigger?.scrollTrigger?.kill()
                trigger?.kill()
                geo.dispose()
                mat.dispose()
                renderer.dispose()
                renderer.domElement.remove()
            }
        }

        start().catch(() => !disposed && setMode("flat"))
        return () => {
            disposed = true
            teardown?.()
        }
    }, [empty, level1, level2, level3, level4, accent, label, isCanvas])

    return (
        <div style={{ position: "relative", width: "100%", height: "100%", ...style }}>
            <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />
            {mode === "flat" && (
                <div style={{ position: "absolute", inset: "0 4%" }}>
                    <Flat colors={colors} data={data} label={label} />
                </div>
            )}
        </div>
    )
}

YearInRhythm.defaultProps = {
    empty: "#ECECEE",
    level1: "#C9DCCD",
    level2: "#8DB59A",
    level3: "#5A8A68",
    level4: "#3F7350",
    accent: "#FDE68A",
    label: "Mapa nawyków z całego roku: kolumny tygodni rosną, gdy przewijasz",
}

addPropertyControls(YearInRhythm, {
    empty: { type: ControlType.Color, title: "Empty" },
    level1: { type: ControlType.Color, title: "Level 1" },
    level2: { type: ControlType.Color, title: "Level 2" },
    level3: { type: ControlType.Color, title: "Level 3" },
    level4: { type: ControlType.Color, title: "Level 4" },
    accent: { type: ControlType.Color, title: "Best day" },
    label: { type: ControlType.String, title: "Alt text" },
})
