import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Tablica split-flap z danymi rhytm. Litery przewracają się po kolei, zestawy zmieniają się same albo po kliknięciu zakładki.

interface Props {
    interval: number
    autoplay: boolean
    style?: React.CSSProperties
}

const SETS = [
    { tab: "Dziś", title: "WTOREK 17 LISTOPADA", rows: [["BLOKI", "2/6"], ["BIEG", "10 KM"], ["SEN", "7:10 H"], ["NAWYKI", "3/5"], ["SERIA", "12 DNI"]] },
    { tab: "Tydzień", title: "TYDZIEŃ 16–22 LISTOPADA", rows: [["BLOKI", "9/23"], ["BIEG", "18 KM"], ["SEN", "7:39 H"], ["NAWYKI", "73%"], ["W BLOKACH", "13,4 H"]] },
    { tab: "Listopad", title: "LISTOPAD 2026", rows: [["BLOKI", "64%"], ["BIEG", "42,4 KM"], ["SIŁOWNIA", "19260 KG"], ["SUBSKRYPCJE", "517 ZŁ"], ["REKORD", "5:18/KM"]] },
]
const LCOLS = 11
const VCOLS = 9
const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZĄĆĘŁŃÓŚŹŻ0123456789%/:,.–"

type Cell = { cur: string; target: string; queue: string[]; start: number; p: number }

function padL(s: string, n: number) { return (s + " ".repeat(n)).slice(0, n) }
function padR(s: string, n: number) { return (" ".repeat(n) + s).slice(-n) }

function rowsFor(i: number) {
    return SETS[i].rows.map(([l, v]) => padL(l, LCOLS) + padR(v, VCOLS))
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function FlapBoard(props: Props) {
    const { interval = 6, autoplay = true, style } = props
    const [active, setActive] = React.useState(0)
    const activeRef = React.useRef(0)
    const wrap = React.useRef<HTMLDivElement>(null)
    const cv = React.useRef<HTMLCanvasElement>(null)
    const cells = React.useRef<Cell[][]>([])
    const pausedAt = React.useRef(0)
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail

    const setTarget = React.useCallback((i: number, now: number, instant = false) => {
        const rows = rowsFor(i)
        if (!cells.current.length) cells.current = rows.map((r) => r.split("").map((c) => ({ cur: " ", target: c, queue: [], start: 0, p: 1 })))
        rows.forEach((r, ri) =>
            r.split("").forEach((ch, ci) => {
                const cell = cells.current[ri][ci]
                cell.target = ch
                if (instant) { cell.cur = ch; cell.queue = []; cell.p = 1; return }
                if (cell.cur === ch && cell.queue.length === 0) return
                const steps = 3 + ((ri * 7 + ci * 13) % 6)
                const q: string[] = []
                for (let k = 0; k < steps; k++) q.push(CHARS[(ri * 31 + ci * 17 + k * 7 + i * 3) % CHARS.length])
                q.push(ch)
                cell.queue = q
                cell.start = now + ri * 90 + ci * 28
                cell.p = 1
            })
        )
    }, [])

    React.useEffect(() => {
        const el = wrap.current, canvas = cv.current
        if (!el || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const still = isStatic || reduce
        let W = 0, H = 0, raf = 0, lastSwitch = performance.now(), inView = true
        setTarget(activeRef.current, performance.now(), still)
        const FLIP = 75

        const resize = () => {
            const r = el.getBoundingClientRect()
            W = Math.max(240, r.width); H = Math.max(120, r.height - 44)
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
            canvas.style.width = W + "px"; canvas.style.height = H + "px"
            draw(performance.now())
        }

        const draw = (now: number) => {
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, W, H)
            const narrow = W < 640
            const cols = narrow ? VCOLS : LCOLS + VCOLS
            const gapCol = narrow ? 0 : Math.max(10, W * 0.025)
            const g = Math.max(2, W * 0.004)
            const rowsN = cells.current.length
            const labelH = narrow ? 22 : 0
            const cw = Math.min(58, (W - gapCol - g * (cols - 1)) / cols)
            const ch = Math.min(cw * 1.38, (H - rowsN * labelH - g * 2 * (rowsN - 1)) / rowsN)
            const totalW = cw * cols + g * (cols - 1) + gapCol - (narrow ? 0 : g)
            const ox = (W - totalW) / 2
            const totalH = (ch + labelH) * rowsN + g * 2 * (rowsN - 1)
            const oy = (H - totalH) / 2
            const fs = Math.round(ch * 0.56)
            if (narrow) {
                ctx.textAlign = "left"
                ctx.textBaseline = "alphabetic"
                ctx.fillStyle = "#71717A"
                ctx.font = `500 11px 'Geist Mono', ui-monospace, monospace`
                SETS[activeRef.current].rows.forEach((r, ri) => ctx.fillText(r[0], ox, oy + ri * (ch + labelH + g * 2) + 14))
            }
            ctx.textAlign = "center"
            ctx.textBaseline = "middle"
            cells.current.forEach((row, ri) =>
                row.forEach((cell, ci) => {
                    if (narrow && ci < LCOLS) { if (cell.queue.length && now >= cell.start) { const p = (now - cell.start) / FLIP; if (p >= 1) { cell.cur = cell.queue.shift() as string; cell.start = now } } return }
                    // postęp przewijania
                    if (cell.queue.length && now >= cell.start) {
                        const p = (now - cell.start) / FLIP
                        if (p >= 1) { cell.cur = cell.queue.shift() as string; cell.start = now; cell.p = cell.queue.length ? 0 : 1 } else cell.p = p
                    }
                    const isVal = ci >= LCOLS
                    const x = narrow ? ox + (ci - LCOLS) * (cw + g) : ox + ci * (cw + g) + (isVal ? gapCol - g : 0)
                    const y = oy + ri * (ch + labelH + g * 2) + labelH
                    const next = cell.queue.length && now >= cell.start ? cell.queue[0] : cell.cur
                    const p = cell.queue.length && now >= cell.start ? cell.p : 1
                    const bg = isVal ? "#1D3527" : "#F1F0EC"
                    const fg = isVal ? (ri === 0 && ci === LCOLS + VCOLS - 1 ? "#F3A06F" : "#FAFAF8") : "#3F3F46"
                    const face = (c: string, clipTop: boolean, sy: number) => {
                        ctx.save()
                        ctx.beginPath()
                        if (clipTop) ctx.rect(x, y, cw, ch / 2); else ctx.rect(x, y + ch / 2, cw, ch / 2)
                        ctx.clip()
                        ctx.translate(0, y + ch / 2)
                        ctx.scale(1, sy)
                        ctx.translate(0, -(y + ch / 2))
                        ctx.fillStyle = bg
                        ctx.beginPath(); (ctx as any).roundRect(x, y, cw, ch, Math.max(3, cw * 0.12)); ctx.fill()
                        ctx.fillStyle = fg
                        ctx.font = `500 ${fs}px 'Geist Mono', ui-monospace, monospace`
                        ctx.fillText(c, x + cw / 2, y + ch / 2 + fs * 0.04)
                        ctx.restore()
                    }
                    if (p >= 1) {
                        face(cell.cur, true, 1); face(cell.cur, false, 1)
                    } else if (p < 0.5) {
                        face(next, true, 1)          // pod spodem: góra nowej litery
                        face(cell.cur, false, 1)     // dół starej
                        face(cell.cur, true, 1 - p * 2) // opadająca klapka
                    } else {
                        face(next, true, 1)
                        face(cell.cur, false, 1)
                        face(next, false, p * 2 - 1)   // klapka ląduje na dole
                    }
                    // szczelina
                    ctx.fillStyle = isVal ? "rgba(0,0,0,0.35)" : "rgba(24,24,27,0.08)"
                    ctx.fillRect(x, y + ch / 2 - 0.5, cw, 1)
                })
            )
        }

        const loop = () => {
            const now = performance.now()
            if (autoplay && !still && now - lastSwitch > interval * 1000 && now > pausedAt.current) {
                const n = (activeRef.current + 1) % SETS.length
                activeRef.current = n; setActive(n); setTarget(n, now); lastSwitch = now
            }
            draw(now)
            raf = requestAnimationFrame(loop)
        }
        const ro = new ResizeObserver(resize); ro.observe(el); resize()
        const io = new IntersectionObserver((e) => {
            const v = e[0]?.isIntersecting ?? true
            if (v && !inView && !still) { setTarget(activeRef.current, performance.now()) }
            inView = v
            cancelAnimationFrame(raf)
            if (v && !still) raf = requestAnimationFrame(loop)
        })
        io.observe(el)
        ;(document as any).fonts?.ready?.then(() => draw(performance.now()))
        ;(el as any).__switch = (i: number) => { activeRef.current = i; setTarget(i, performance.now(), still); lastSwitch = performance.now(); pausedAt.current = performance.now() + 12000; draw(performance.now()) }
        return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
    }, [interval, autoplay, isStatic, setTarget])

    const pick = (i: number) => { setActive(i); (wrap.current as any)?.__switch?.(i) }

    return (
        <div ref={wrap} style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", ...style }}>
            <div style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, fontFamily: "'Geist Mono', ui-monospace, monospace", fontSize: 12, letterSpacing: "0.08em", color: "#71717A" }}>
                <span>{SETS[active].title}</span>
                <div role="tablist" aria-label="Zakres danych" style={{ display: "flex", gap: 4, padding: 3, borderRadius: 999, background: "#F1F0EC" }}>
                    {SETS.map((s, i) => (
                        <button key={s.tab} role="tab" aria-selected={i === active} onClick={() => pick(i)}
                            style={{ border: 0, cursor: "pointer", borderRadius: 999, padding: "6px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em", background: i === active ? "#FFFFFF" : "transparent", color: i === active ? "#18181B" : "#71717A", boxShadow: i === active ? "0 1px 2px rgba(24,24,27,.08)" : "none" }}>
                            {s.tab}
                        </button>
                    ))}
                </div>
            </div>
            <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
                <canvas ref={cv} role="img" aria-label={SETS[active].rows.map((r) => r.join(" ")).join(", ")} style={{ position: "absolute", left: 0, top: 0, display: "block" }} />
            </div>
        </div>
    )
}

addPropertyControls(FlapBoard, {
    autoplay: { type: ControlType.Boolean, title: "Auto", defaultValue: true },
    interval: { type: ControlType.Number, title: "Co ile s", min: 3, max: 20, defaultValue: 6, hidden: (p: Props) => !p.autoplay },
})
