import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Kalendarz jako typografia: ogromny numer dnia, pasek tygodnia i bloki tego dnia.

interface Props {
    autoplay: boolean
    interval: number
    style?: React.CSSProperties
}

type B = [string, string, "s" | "p" | "t" | "d"]
const CAT: Record<string, [string, string]> = { s: ["#8FB3E8", "Studia"], p: ["#86CFA0", "Projekty"], t: ["#F3A06F", "Sport"], d: ["#F0CF72", "Dom"] }
const DAYS: { n: number; d: string; long: string; blocks: B[] }[] = [
    { n: 16, d: "pn", long: "poniedziałek", blocks: [["08:00", "Matematyka — ćwiczenia", "s"], ["13:00", "Systemy operacyjne", "s"], ["17:00", "Siłownia — plecy", "t"], ["19:00", "Bazy danych", "s"]] },
    { n: 17, d: "wt", long: "wtorek", blocks: [["07:00", "Poranna rutyna", "d"], ["10:00", "rhytm — kod", "p"], ["13:00", "Wykład — Systemy", "s"], ["16:00", "Bieg 10 km", "t"], ["18:30", "Nauka do kolokwium", "s"], ["21:30", "Czytanie", "d"]] },
    { n: 18, d: "śr", long: "środa", blocks: [["07:00", "Poranna rutyna", "d"], ["09:00", "rhytm — kod", "p"], ["12:00", "Bazy danych", "s"], ["15:00", "Framer — strona klienta", "p"], ["18:30", "Siłownia — nogi", "t"]] },
    { n: 19, d: "czw", long: "czwartek", blocks: [["07:00", "Bieg regeneracyjny", "t"], ["10:00", "Wykład — Matematyka", "s"], ["14:00", "Nauka C#", "s"], ["19:00", "Sprzątanie", "d"]] },
    { n: 20, d: "pt", long: "piątek", blocks: [["09:00", "rhytm — kod", "p"], ["13:00", "Framer — strona klienta", "p"], ["16:30", "Fryzjer", "d"], ["17:00", "Siłownia — klatka", "t"]] },
    { n: 21, d: "sob", long: "sobota", blocks: [["09:00", "Długi bieg 15 km", "t"], ["12:00", "Zakupy", "d"], ["14:00", "rhytm — landing", "p"]] },
    { n: 22, d: "nd", long: "niedziela", blocks: [["19:00", "Planowanie tygodnia", "d"], ["20:00", "Czytanie", "d"]] },
]
const MONO = "'Geist Mono', ui-monospace, monospace"
const SANS = "'DM Sans', 'Inter', sans-serif"

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function BigDay(props: Props) {
    const { autoplay = true, interval = 3.5, style } = props
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail
    const [i, setI] = React.useState(1)
    const [prev, setPrev] = React.useState(1)
    const [w, setW] = React.useState(1100)
    const ref = React.useRef<HTMLDivElement>(null)
    const hold = React.useRef(0)

    React.useEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width || 1100))
        ro.observe(el)
        let visible = false
        const io = new IntersectionObserver((e) => (visible = e[0]?.isIntersecting ?? false))
        io.observe(el)
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const t = !isStatic && autoplay && !reduce ? window.setInterval(() => {
            if (!visible || Date.now() < hold.current) return
            setI((x) => { setPrev(x); return (x + 1) % DAYS.length })
        }, interval * 1000) : 0
        return () => { ro.disconnect(); io.disconnect(); if (t) window.clearInterval(t) }
    }, [autoplay, interval, isStatic])

    const go = (k: number) => { hold.current = Date.now() + 10000; setPrev(i); setI(k) }
    const narrow = w < 720
    const numSize = narrow ? Math.min(220, w * 0.56) : Math.min(380, w * 0.3)
    const day = DAYS[i]
    const up = i >= prev

    return (
        <div ref={ref} style={{ width: "100%", height: "100%", display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? 28 : 56, alignItems: narrow ? "stretch" : "center", ...style }}>
            <div style={{ flex: narrow ? "none" : "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: "0.08em", color: "#71717A" }}>LISTOPAD 2026 · TYDZIEŃ 47</div>
                <div aria-live="polite" style={{ position: "relative", height: numSize * 0.86, overflow: "hidden" }}>
                    {[prev, i].map((k, j) => {
                        const isNew = j === 1
                        if (k === i && !isNew && prev === i) return null
                        return (
                            <div key={k + "-" + j + "-" + i} style={{
                                position: "absolute", left: -numSize * 0.04, top: -numSize * 0.12,
                                fontFamily: SANS, fontWeight: 600, fontSize: numSize, lineHeight: 1, letterSpacing: "-0.07em",
                                color: "#18181B", whiteSpace: "nowrap",
                                animation: isNew ? `bd-in-${up ? "up" : "down"} 620ms cubic-bezier(.22,1,.36,1) both` : `bd-out-${up ? "up" : "down"} 620ms cubic-bezier(.22,1,.36,1) both`,
                            }}>
                                {DAYS[k].n}
                                <span style={{ fontSize: numSize * 0.16, letterSpacing: "-0.02em", color: "#A8A29E", marginLeft: numSize * 0.06, verticalAlign: "top", position: "relative", top: numSize * 0.2 }}>{DAYS[k].long}</span>
                            </div>
                        )
                    })}
                </div>
                <div role="tablist" aria-label="Dni tygodnia" style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6 }}>
                    {DAYS.map((d, k) => {
                        const on = k === i
                        return (
                            <button key={d.n} role="tab" aria-selected={on} onClick={() => go(k)} style={{
                                cursor: "pointer", border: 0, borderRadius: 10, padding: "10px 0 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                                background: on ? "#1D3527" : "#F1F0EC", color: on ? "#FAFAF8" : "#3F3F46", transition: "background 240ms ease, color 240ms ease",
                            }}>
                                <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.06em", opacity: 0.75 }}>{d.d.toUpperCase()}</span>
                                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 17, letterSpacing: "-0.02em" }}>{d.n}</span>
                                <span style={{ display: "flex", gap: 2, height: 4 }}>
                                    {d.blocks.slice(0, 5).map((b, q) => <i key={q} style={{ width: 4, height: 4, borderRadius: 1, background: CAT[b[2]][0] }} />)}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </div>
            <div style={{ flex: narrow ? "none" : "0 0 380px", display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 11, letterSpacing: "0.08em", color: "#A1A1AA", paddingBottom: 6 }}>
                    <span>BLOKI · {day.d.toUpperCase()} {day.n}</span><span>{day.blocks.length}</span>
                </div>
                {day.blocks.map((b, k) => (
                    <div key={day.n + "-" + k} style={{
                        display: "grid", gridTemplateColumns: "56px 1fr auto", alignItems: "center", gap: 12, padding: "12px 14px",
                        borderRadius: 12, background: "#FFFFFF", border: "1px solid #ECEAE4",
                        animation: `bd-row 520ms cubic-bezier(.22,1,.36,1) ${k * 55}ms both`,
                    }}>
                        <span style={{ fontFamily: MONO, fontSize: 12, color: "#71717A" }}>{b[0]}</span>
                        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em", color: "#18181B", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b[1]}</span>
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#71717A", fontFamily: SANS }}><i style={{ width: 8, height: 8, borderRadius: 2, background: CAT[b[2]][0] }} />{CAT[b[2]][1]}</span>
                    </div>
                ))}
            </div>
            <style>{`
@keyframes bd-in-up { from { transform: translateY(70%); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes bd-out-up { from { transform: none; opacity: 1 } to { transform: translateY(-70%); opacity: 0 } }
@keyframes bd-in-down { from { transform: translateY(-70%); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes bd-out-down { from { transform: none; opacity: 1 } to { transform: translateY(70%); opacity: 0 } }
@keyframes bd-row { from { transform: translateY(10px); opacity: 0 } to { transform: none; opacity: 1 } }
@media (prefers-reduced-motion: reduce) { [style*="bd-"] { animation: none !important } }
`}</style>
        </div>
    )
}

addPropertyControls(BigDay, {
    autoplay: { type: ControlType.Boolean, title: "Auto", defaultValue: true },
    interval: { type: ControlType.Number, title: "Co ile s", min: 2, max: 10, step: 0.5, defaultValue: 3.5, hidden: (p: Props) => !p.autoplay },
})
