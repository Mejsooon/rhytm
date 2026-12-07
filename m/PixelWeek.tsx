import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, useLocaleInfo } from "framer"

/**
 * PixelWeek — „dzień w rytmie” w pikselach. Siatka tygodnia (pn–nd, 6:00–24:00) jak pasy z hero;
 * bloki dnia w kolorach kategorii rhytm spadają z góry na swoje miejsca jak w Tetrisie
 * (z lekkim odbiciem) i układają się w spokojny tydzień. Ruch zależy od przewijania, w obie strony.
 * Przy ograniczeniu animacji od razu widać ułożony tydzień.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 460
 * @framerIntrinsicHeight 420
 */
const BASE_W = 460
const BASE_H = 420
const CELL = 12
const GAP = 2
const P = CELL + GAP
const SUB = 4 // komórek na dzień
const H0 = 6
const H1 = 24
const ROWS = H1 - H0
const GX = 34 // lewy margines na godziny
const GY = 34 // górny margines na dni
const DG = 8 // odstęp między dniami
const DW = SUB * P - GAP
const DX = (d: number) => d * (DW + DG)
const GW = 7 * DW + 6 * DG
const GH = ROWS * P - GAP

const CAT: Record<string, { c: string; pl: string; en: string }> = {
    st: { c: "#8FB0F0", pl: "Studia", en: "Study" },
    pr: { c: "#86CFA0", pl: "Projekty", en: "Projects" },
    sp: { c: "#F3A06F", pl: "Sport", en: "Sport" },
    dm: { c: "#F0CF72", pl: "Dom", en: "Home" },
    sn: { c: "#3F7350", pl: "Sen", en: "Sleep" },
}
// [dzień 0–6, od godz., ile godz., kategoria, szerokość w komórkach (domyślnie 4), przesunięcie]
const BLOCKS: [number, number, number, string, number?, number?][] = [
    [0, 8, 2, "st"], [0, 10, 2, "pr"], [0, 13, 2, "st"], [0, 17, 2, "sp"], [0, 19, 1, "dm"], [0, 23, 1, "sn"],
    [1, 7, 1, "dm", 2], [1, 10, 3, "pr"], [1, 13, 2, "st"], [1, 16, 1, "sp"], [1, 18, 2, "st"], [1, 23, 1, "sn"],
    [2, 7, 1, "dm", 2], [2, 9, 2, "pr"], [2, 12, 2, "st"], [2, 15, 2, "pr"], [2, 18, 2, "sp"], [2, 22, 2, "sn"],
    [3, 10, 2, "st"], [3, 14, 2, "pr"], [3, 19, 1, "dm"], [3, 23, 1, "sn"],
    [4, 9, 3, "pr"], [4, 13, 2, "pr"], [4, 17, 2, "sp"], [4, 23, 1, "sn"],
    [5, 9, 2, "sp"], [5, 12, 1, "dm"], [5, 14, 2, "pr"], [5, 20, 1, "dm", 2], [5, 23, 1, "sn"],
    [6, 10, 1, "dm", 2], [6, 12, 2, "st"], [6, 19, 1, "dm"], [6, 22, 2, "sn"],
]
const DAYS = { pl: ["pn", "wt", "śr", "czw", "pt", "sob", "nd"], en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] }

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
// spadek z grawitacją i małym odbiciem na końcu
const drop = (t: number) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    if (t < 0.72) { const k = t / 0.72; return k * k }
    const k = (t - 0.72) / 0.28
    return 1 - Math.sin(k * Math.PI) * 0.06
}

const cellsBg = (color: string): React.CSSProperties => ({
    backgroundColor: color,
    backgroundImage: `linear-gradient(to right, transparent ${CELL}px, var(--pw-bg) ${CELL}px), linear-gradient(to bottom, transparent ${CELL}px, var(--pw-bg) ${CELL}px)`,
    backgroundSize: `${P}px ${P}px`,
})

export default function PixelWeek({ start, end, preview, background, style }: { start: number; end: number; preview: "auto" | "empty" | "full"; background: string; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const en = String(info?.activeLocale?.code || "").toLowerCase().startsWith("en")
    const box = React.useRef<HTMLDivElement>(null)
    const [p, setP] = React.useState(preview === "empty" ? 0 : 1)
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
        if (preview !== "auto") return setP(preview === "empty" ? 0 : 1)
        if (isCanvas) return setP(1)
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setP(1)
        let raf = 0, cur = 0, target = 0
        const measure = () => {
            const el = box.current
            if (!el) return
            const r = el.getBoundingClientRect()
            const vh = window.innerHeight || 800
            target = clamp((start * vh - (r.top + r.height * 0.25)) / ((start - end) * vh))
        }
        const loop = () => {
            cur += (target - cur) * 0.1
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
    // kolejność spadania: najpierw poranne bloki, dzień po dniu (jak klocki)
    const order = BLOCKS.map((b, i) => ({ b, i })).sort((a, z) => a.b[1] - z.b[1] || a.b[0] - z.b[0])
    const rank: number[] = []
    order.forEach((o, n) => (rank[o.i] = n))
    const N = BLOCKS.length
    const doneP = clamp((p - 0.9) / 0.1)
    const labels = en ? DAYS.en : DAYS.pl

    return (
        <div ref={box} style={{ ...style, position: "relative", width: "100%", height: "100%", ["--pw-bg" as any]: background, fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", WebkitFontSmoothing: "antialiased" }} aria-hidden="true">
            <div style={{ position: "absolute", left: 0, top: 0, width: BASE_W, height: BASE_H, transform: `scale(${k})`, transformOrigin: "0 0" }}>
                {/* dni */}
                {labels.map((d, i) => (
                    <div key={d} style={{ position: "absolute", left: GX + DX(i), top: GY - 22, width: DW, textAlign: "center", font: "500 11px/1 'Geist Mono', ui-monospace, monospace", letterSpacing: ".04em", textTransform: "uppercase", color: i === 1 ? "#3F7350" : "#A8A29E" }}>
                        {d}
                    </div>
                ))}
                {/* godziny */}
                {[6, 9, 12, 15, 18, 21, 24].map((h) => (
                    <div key={h} style={{ position: "absolute", left: 0, top: GY + (h - H0) * P - 6, width: GX - 8, textAlign: "right", font: "500 10px/1 'Geist Mono', ui-monospace, monospace", color: "#C4C0B8" }}>
                        {String(h).padStart(2, "0")}
                    </div>
                ))}
                {/* pusta siatka pikseli, kolumna na każdy dzień */}
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} style={{ position: "absolute", left: GX + DX(i), top: GY, width: DW, height: GH, ...cellsBg(i === 1 ? "#E9F0EA" : "#F1EFEA") }} />
                ))}
                {/* spadające bloki */}
                <div style={{ position: "absolute", left: GX, top: GY, width: GW, height: GH, overflow: "hidden" }}>
                    {BLOCKS.map(([d, h, len, cat, wc, off], i) => {
                        const r = rank[i]
                        const t0 = (r / N) * 0.72
                        const q = drop(clamp((p - t0) / 0.22))
                        const cells = wc || SUB
                        const x = DX(d) + (off || 0) * P
                        const y = (h - H0) * P
                        const fromY = -len * P - 20
                        const yy = fromY + (y - fromY) * q
                        return (
                            <div
                                key={i}
                                style={{
                                    position: "absolute", left: x, top: 0, width: cells * P - GAP, height: len * P - GAP,
                                    transform: `translateY(${yy}px)`, ...cellsBg(CAT[cat].c), opacity: q > 0 ? 1 : 0,
                                }}
                            />
                        )
                    })}
                    {/* linia „teraz” we wtorek o 16:20 */}
                    <div style={{ position: "absolute", left: DX(1) - 4, top: (16.33 - H0) * P, width: DW + 8, height: 2, background: "#B42318", opacity: doneP }} />
                </div>
                {/* legenda */}
                <div style={{ position: "absolute", left: GX, top: GY + GH + 18, display: "flex", gap: 14, flexWrap: "wrap" }}>
                    {Object.values(CAT).map((c) => (
                        <span key={c.pl} style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "500 11px/1 'Geist Mono', ui-monospace, monospace", letterSpacing: ".04em", textTransform: "uppercase", color: "#78716C" }}>
                            <i style={{ width: 10, height: 10, background: c.c, display: "inline-block" }} />
                            {en ? c.en : c.pl}
                        </span>
                    ))}
                </div>
                <div style={{ position: "absolute", left: GX, top: GY + GH + 42, font: "500 11px/1 'Geist Mono', ui-monospace, monospace", letterSpacing: ".04em", color: "#3F7350", opacity: doneP, textTransform: "uppercase" }}>
                    {en ? `● Week planned · ${N} blocks` : `● Tydzień ułożony · ${N} bloków`}
                </div>
            </div>
        </div>
    )
}

PixelWeek.displayName = "Pixel Week"
PixelWeek.defaultProps = { start: 0.95, end: 0.35, preview: "auto", background: "#FAFAFA" }
addPropertyControls(PixelWeek, {
    preview: { type: ControlType.Enum, title: "Stan", options: ["auto", "empty", "full"], optionTitles: ["Przy przewijaniu", "Pusty", "Ułożony"], displaySegmentedControl: true },
    background: { type: ControlType.Color, title: "Kolor tła sekcji" },
    start: { type: ControlType.Number, title: "Start (wys. ekranu)", min: 0, max: 1.2, step: 0.05 },
    end: { type: ControlType.Number, title: "Koniec (wys. ekranu)", min: 0, max: 1, step: 0.05 },
})
