import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, useLocaleInfo } from "framer"

/**
 * AppsGather — „Pięć aplikacji → jedna”. Rozrzucone karteczki aplikacji (kalendarz, dziennik treningów,
 * tracker nawyków, dziennik snu, arkusz subskrypcji) przy przewijaniu zjeżdżają się i stają się paskiem
 * bocznym jednego okna rhytm, a w oknie pojawia się plan dnia. Ruch zależy od przewijania (płynnie,
 * w obie strony). Przy ograniczeniu animacji od razu widać stan końcowy.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 460
 * @framerIntrinsicHeight 420
 */
const BASE_W = 460
const BASE_H = 420

const APPS = [
    { c: "#8FB0F0", i: "cal", pl: ["Kalendarz", "Kalendarz"], en: ["Calendar app", "Calendar"], from: [8, 26, -8] },
    { c: "#F3A06F", i: "run", pl: ["Dziennik treningów", "Sport"], en: ["Workout log", "Sport"], from: [250, 4, 6] },
    { c: "#86CFA0", i: "chk", pl: ["Tracker nawyków", "Nawyki"], en: ["Habit tracker", "Habits"], from: [30, 176, 5] },
    { c: "#B7A7EC", i: "moon", pl: ["Dziennik snu", "Sen"], en: ["Sleep log", "Sleep"], from: [262, 150, -7] },
    { c: "#F0CF72", i: "sheet", pl: ["Arkusz subskrypcji", "Subskrypcje"], en: ["Subscriptions sheet", "Subscriptions"], from: [118, 318, -3] },
]
const ICONS: Record<string, React.ReactNode> = {
    cal: (<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
    run: (<path d="M22 12h-4l-3 9L9 3l-3 9H2" />),
    chk: (<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="m8 12 3 3 5-6" /></>),
    moon: (<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />),
    sheet: (<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18" /></>),
}

// okno docelowe (w układzie 460×420)
const WIN = { x: 14, y: 34, w: 432, h: 352 }
const ROW = { x: WIN.x + 12, y: WIN.y + 52, w: 152, h: 32, gap: 6 }
const CARD = { w: 190, h: 46 }

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (t: number) => 1 - Math.pow(1 - t, 3)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export default function AppsGather({ start, end, preview, style }: { start: number; end: number; preview: "auto" | "scattered" | "merged"; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const en = String(info?.activeLocale?.code || "").toLowerCase().startsWith("en")
    const box = React.useRef<HTMLDivElement>(null)
    const [p, setP] = React.useState(preview === "scattered" ? 0 : 1)
    const [W, setW] = React.useState(BASE_W)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    React.useLayoutEffect(() => {
        const el = box.current
        if (!el) return
        setW(el.getBoundingClientRect().width || BASE_W)
        const ro = new ResizeObserver((es) => setW(es[0].contentRect.width || BASE_W))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    React.useEffect(() => {
        if (preview !== "auto") {
            setP(preview === "scattered" ? 0 : 1)
            return
        }
        if (isCanvas) return setP(1)
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (reduced) return setP(1)
        let raf = 0
        let cur = 0
        let target = 0
        const measure = () => {
            const el = box.current
            if (!el) return
            const r = el.getBoundingClientRect()
            const vh = window.innerHeight || 800
            // 0 gdy górna krawędź jest na `start` wysokości ekranu, 1 gdy jest na `end`
            const top = r.top + r.height * 0.25
            target = clamp((start * vh - top) / ((start - end) * vh))
        }
        const loop = () => {
            cur += (target - cur) * 0.12
            if (Math.abs(target - cur) < 0.001) cur = target
            setP(cur)
            raf = cur !== target ? requestAnimationFrame(loop) : 0
        }
        const onScroll = () => {
            measure()
            if (!raf) raf = requestAnimationFrame(loop)
        }
        measure()
        cur = target
        setP(cur)
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            cancelAnimationFrame(raf)
        }
    }, [start, end, preview, isCanvas])

    const k = W / BASE_W
    const winP = ease(clamp((p - 0.35) / 0.45))
    const contentP = clamp((p - 0.72) / 0.28)
    const titleP = clamp((p - 0.55) / 0.3)

    return (
        <div ref={box} style={{ ...style, position: "relative", width: "100%", height: "100%", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", WebkitFontSmoothing: "antialiased" }} aria-hidden="true">
            <div style={{ position: "absolute", left: 0, top: 0, width: BASE_W, height: BASE_H, transform: `scale(${k})`, transformOrigin: "0 0" }}>
                {/* okno rhytm */}
                <div
                    style={{
                        position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 14, background: "#fff",
                        border: "1px solid #E4E2DC", boxShadow: "0 1px 2px rgba(24,24,27,.04), 0 24px 56px -24px rgba(29,53,39,.28)",
                        opacity: winP, transform: `scale(${lerp(0.9, 1, winP)})`, transformOrigin: "40% 50%", overflow: "hidden",
                    }}
                >
                    <div style={{ height: 40, display: "flex", alignItems: "center", gap: 8, padding: "0 14px", borderBottom: "1px solid #EFEDE8", background: "#FBFAF8" }}>
                        <span style={{ display: "grid", gridTemplateColumns: "repeat(3,4px)", gap: 1.5 }}>
                            {["#3F7350", "#86CFA0", "#F0CF72", "#86CFA0", "#18181B", "#C9DCCD", "#F3A06F", "#3F7350", "#18181B"].map((c, i) => <i key={i} style={{ width: 4, height: 4, background: c, borderRadius: 1 }} />)}
                        </span>
                        <b style={{ fontSize: 14, fontWeight: 650, letterSpacing: "-0.01em", color: "#18181B" }}>rhytm</b>
                        <span style={{ marginLeft: "auto", display: "flex", gap: 5 }}>{[0, 1, 2].map((i) => <i key={i} style={{ width: 7, height: 7, borderRadius: 9, background: "#E4E2DC" }} />)}</span>
                    </div>
                    <div style={{ position: "absolute", left: 176, top: 40, bottom: 0, width: 1, background: "#EFEDE8" }} />
                    {/* treść „Dziś” */}
                    <div style={{ position: "absolute", left: 194, top: 58, right: 16 }}>
                        <div style={{ fontSize: 11, color: "#71717A", opacity: titleP }}>{en ? "Tuesday, 17 November" : "Wtorek, 17 listopada"}</div>
                        <div style={{ marginTop: 4, fontSize: 17, fontWeight: 650, letterSpacing: "-0.02em", color: "#18181B", opacity: titleP, transform: `translateY(${(1 - titleP) * 6}px)` }}>{en ? "Your day, in rhythm" : "Twój dzień w rytmie"}</div>
                        {[
                            ["#8FB0F0", en ? "Study · 8:00–10:00" : "Studia · 8:00–10:00", 0.92],
                            ["#F3A06F", en ? "10 km run · 16:00" : "Bieg 10 km · 16:00", 0.7],
                            ["#F0CF72", en ? "Home · 19:00" : "Dom · 19:00", 0.55],
                        ].map(([c, t, w], i) => {
                            const q = ease(clamp(contentP * 1.6 - i * 0.22))
                            return (
                                <div key={i} style={{ marginTop: i ? 8 : 16, height: 30, width: `${(w as number) * 100}%`, borderRadius: 7, background: `${c}33`, borderLeft: `3px solid ${c}`, display: "flex", alignItems: "center", padding: "0 10px", fontSize: 11.5, fontWeight: 550, color: "#3F3F46", opacity: q, transform: `translateX(${(1 - q) * 14}px)`, whiteSpace: "nowrap", overflow: "hidden" }}>
                                    {t as string}
                                </div>
                            )
                        })}
                        <div style={{ marginTop: 18, fontSize: 10.5, color: "#71717A", opacity: ease(clamp(contentP * 1.4 - 0.5)) }}>{en ? "Habits · this week" : "Nawyki · ten tydzień"}</div>
                        <div style={{ marginTop: 6, display: "grid", gridTemplateColumns: "repeat(14, 1fr)", gap: 3 }}>
                            {Array.from({ length: 28 }).map((_, i) => {
                                const lv = [3, 2, 3, 1, 3, 2, 0, 3, 3, 2, 3, 1, 2, 3, 2, 3, 1, 3, 3, 2, 0, 3, 2, 3, 3, 1, 3, 2][i]
                                const q = clamp(contentP * 2.2 - 0.6 - i * 0.018)
                                return <i key={i} style={{ aspectRatio: "1", borderRadius: 2, background: ["#EFEDE8", "#C9DCCD", "#86CFA0", "#3F7350"][lv], opacity: q, transform: `scale(${lerp(0.4, 1, q)})` }} />
                            })}
                        </div>
                    </div>
                </div>
                {/* karteczki aplikacji → wiersze paska bocznego */}
                {APPS.map((a, i) => {
                    const local = ease(clamp((p - i * 0.06) / 0.7))
                    const [fx, fy, fr] = a.from
                    const tx = ROW.x
                    const ty = ROW.y + i * (ROW.h + ROW.gap)
                    const x = lerp(fx, tx, local)
                    const y = lerp(fy, ty, local)
                    const w = lerp(CARD.w, ROW.w, local)
                    const h = lerp(CARD.h, ROW.h, local)
                    const rot = lerp(fr, 0, local)
                    const lab = en ? a.en : a.pl
                    const swap = clamp((local - 0.55) / 0.3)
                    const active = i === 0 && local > 0.95
                    return (
                        <div
                            key={i}
                            style={{
                                position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`,
                                display: "flex", alignItems: "center", gap: lerp(10, 8, local), padding: `0 ${lerp(12, 8, local)}px`,
                                borderRadius: lerp(12, 8, local), background: active ? "#F2F7F3" : "#fff",
                                border: `1px solid ${local > 0.9 ? (active ? "#CFE2D4" : "transparent") : "#E4E2DC"}`,
                                boxShadow: `0 ${lerp(10, 0, local)}px ${lerp(26, 0, local)}px -12px rgba(24,24,27,${lerp(0.25, 0, local)}), 0 1px 2px rgba(24,24,27,${lerp(0.06, 0, local)})`,
                                zIndex: 2, boxSizing: "border-box", overflow: "hidden", whiteSpace: "nowrap",
                            }}
                        >
                            <span style={{ flex: "none", width: lerp(26, 20, local), height: lerp(26, 20, local), borderRadius: lerp(7, 5, local), background: a.c, display: "grid", placeItems: "center", color: "#18181B" }}>
                                <svg width={lerp(14, 12, local)} height={lerp(14, 12, local)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[a.i]}</svg>
                            </span>
                            <span style={{ position: "relative", flex: 1, height: 18, fontSize: lerp(14, 12.5, local), fontWeight: 550, color: "#27272A" }}>
                                <span style={{ position: "absolute", left: 0, top: 0, opacity: 1 - swap }}>{lab[0]}</span>
                                <span style={{ position: "absolute", left: 0, top: 0, opacity: swap }}>{lab[1]}</span>
                            </span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

AppsGather.displayName = "Apps Gather"
AppsGather.defaultProps = { start: 0.95, end: 0.4, preview: "auto" }
addPropertyControls(AppsGather, {
    preview: { type: ControlType.Enum, title: "Stan", options: ["auto", "scattered", "merged"], optionTitles: ["Przy przewijaniu", "Rozrzucone", "Złożone"], displaySegmentedControl: true },
    start: { type: ControlType.Number, title: "Start (wys. ekranu)", min: 0, max: 1.2, step: 0.05 },
    end: { type: ControlType.Number, title: "Koniec (wys. ekranu)", min: 0, max: 1, step: 0.05 },
})
