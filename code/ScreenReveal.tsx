import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * ScreenReveal — shows an app screenshot in a quiet bezel. With GSAP
 * ScrollTrigger it starts tilted back and settles flat as it scrolls into
 * view; a light pointer tilt follows. Flat and still for reduced motion,
 * on the Framer canvas, or if GSAP cannot load.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */

interface Props {
    image: { src: string; srcSet?: string; alt?: string }
    alt: string
    ratio: number
    tilt: number
    radius: number
    bezel: boolean
    pointerTilt: boolean
    style?: React.CSSProperties
}

const GSAP = "https://esm.sh/gsap@3.12.5"
const SCROLL_TRIGGER = "https://esm.sh/gsap@3.12.5/ScrollTrigger"

export default function ScreenReveal(props: Props) {
    const { image, alt, ratio, tilt, radius, bezel, pointerTilt, style } = props
    const wrapRef = React.useRef<HTMLDivElement>(null)
    const cardRef = React.useRef<HTMLDivElement>(null)
    const innerRef = React.useRef<HTMLDivElement>(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    React.useEffect(() => {
        if (isCanvas) return
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (reduced) return
        let killed = false
        let cleanup: (() => void) | undefined

        Promise.all([import(/* @vite-ignore */ GSAP), import(/* @vite-ignore */ SCROLL_TRIGGER)])
            .then(([g, st]) => {
                if (killed || !cardRef.current || !wrapRef.current) return
                const gsap = g.gsap || g.default
                const ScrollTrigger = st.ScrollTrigger || st.default
                gsap.registerPlugin(ScrollTrigger)
                const tween = gsap.fromTo(
                    cardRef.current,
                    { rotateX: tilt, scale: 0.92, y: 60, transformOrigin: "50% 0%" },
                    {
                        rotateX: 0, scale: 1, y: 0, ease: "none",
                        scrollTrigger: { trigger: wrapRef.current, start: "top 95%", end: "top 25%", scrub: 0.6 },
                    }
                )
                let onMove: ((e: PointerEvent) => void) | undefined
                let onLeave: (() => void) | undefined
                if (pointerTilt && innerRef.current && window.matchMedia("(pointer: fine)").matches) {
                    const qx = gsap.quickTo(innerRef.current, "rotateY", { duration: 0.8, ease: "power3" })
                    const qy = gsap.quickTo(innerRef.current, "rotateX", { duration: 0.8, ease: "power3" })
                    onMove = (e: PointerEvent) => {
                        const r = wrapRef.current!.getBoundingClientRect()
                        const nx = (e.clientX - r.left) / r.width - 0.5
                        const ny = (e.clientY - r.top) / r.height - 0.5
                        qx(nx * 3)
                        qy(-ny * 2)
                    }
                    onLeave = () => { qx(0); qy(0) }
                    wrapRef.current.addEventListener("pointermove", onMove)
                    wrapRef.current.addEventListener("pointerleave", onLeave)
                }
                cleanup = () => {
                    tween.scrollTrigger?.kill()
                    tween.kill()
                    if (onMove) wrapRef.current?.removeEventListener("pointermove", onMove)
                    if (onLeave) wrapRef.current?.removeEventListener("pointerleave", onLeave)
                }
            })
            .catch(() => {})

        return () => {
            killed = true
            cleanup?.()
        }
    }, [tilt, pointerTilt, isCanvas])

    const src = image?.src
    return (
        <div ref={wrapRef} style={{ width: "100%", perspective: 1600, ...style }}>
            <div ref={cardRef} style={{ width: "100%", transformStyle: "preserve-3d", willChange: "transform" }}>
                <div
                    ref={innerRef}
                    style={{
                        padding: bezel ? 8 : 0,
                        borderRadius: radius + (bezel ? 8 : 0),
                        background: bezel ? "rgba(255,255,255,0.72)" : "transparent",
                        border: bezel ? "1px solid #E4E4E7" : "none",
                        boxShadow: "0 1px 2px rgba(24,24,27,0.04), 0 12px 32px -8px rgba(24,24,27,0.10), 0 48px 96px -24px rgba(29,53,39,0.18)",
                        backdropFilter: bezel ? "blur(8px)" : undefined,
                        transformStyle: "preserve-3d",
                    }}
                >
                    <div style={{ position: "relative", width: "100%", aspectRatio: String(ratio), borderRadius: radius, overflow: "hidden", border: "1px solid #E4E4E7", background: "#FAFAFA" }}>
                        {src ? (
                            <img
                                src={src}
                                srcSet={image?.srcSet}
                                sizes="(max-width: 810px) 100vw, 1200px"
                                alt={alt || image?.alt || ""}
                                loading="lazy"
                                decoding="async"
                                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top left", display: "block" }}
                            />
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    )
}

ScreenReveal.defaultProps = {
    alt: "",
    ratio: 1.6,
    tilt: 16,
    radius: 14,
    bezel: true,
    pointerTilt: true,
}

addPropertyControls(ScreenReveal, {
    image: { type: ControlType.ResponsiveImage, title: "Image" },
    alt: { type: ControlType.String, title: "Alt" },
    ratio: { type: ControlType.Number, title: "Ratio", min: 0.5, max: 3, step: 0.01 },
    tilt: { type: ControlType.Number, title: "Start tilt", min: 0, max: 40, step: 1, unit: "°" },
    radius: { type: ControlType.Number, title: "Radius", min: 0, max: 32, step: 1 },
    bezel: { type: ControlType.Boolean, title: "Bezel" },
    pointerTilt: { type: ControlType.Boolean, title: "Pointer tilt" },
})
