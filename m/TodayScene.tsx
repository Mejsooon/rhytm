import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, useLocaleInfo } from "framer"

/**
 * TodayScene — małe, zapętlone animacje ekranu Dziś w rhytm (styl kart Ferndesk, jak CalScene).
 * Sceny: now (trwający blok i odhaczanie zadań), ended („Jak poszło?” po końcu bloku),
 * summary (Podsumuj dzień), week (tydzień w godzinach: ten / poprzedni), confirm (Do potwierdzenia),
 * insight (Wniosek tygodnia). Gra, gdy jest widoczna; przy ograniczeniu ruchu pokazuje stan końcowy.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 520
 * @framerIntrinsicHeight 300
 */

const CSS = `
.ts{position:relative;width:100%;height:100%;overflow:hidden;border-radius:12px;background:#F6F5F1;border:1px solid #ECEAE4;box-sizing:border-box;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#18181B;-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","cv03","cv04";container-type:inline-size}
.ts *{box-sizing:border-box}
.ts-sc{position:absolute;inset:0;transition:opacity .35s ease}
.ts.rs .ts-sc *{transition:none!important}
.ts-card{position:absolute;left:50%;top:50%;background:#fff;border:1px solid #E7E5DF;border-radius:12px;box-shadow:0 1px 2px rgba(24,24,27,.05),0 16px 32px -16px rgba(24,24,27,.28);transform:translate(-50%,-50%);transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.2,1.1)}
.ts-h{display:flex;align-items:center;gap:6px;font:600 11.5px/1 Inter,sans-serif}
.ts-h .n{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border-radius:5px;background:#F1F0EC;font:600 9.5px/1 Inter,sans-serif;color:#52525B}
.ts-h .r{margin-left:auto;font:500 9.5px/1 Inter,sans-serif;color:#71717A}
.ts-box{border:1px solid #ECEAE4;border-radius:10px;padding:10px 11px;margin-top:9px;transition:border-color .35s,background .35s,box-shadow .35s}
.ts-box.ask{border-color:#EBD9A0;background:#FFFCF2;box-shadow:0 0 0 3px rgba(240,207,114,.18)}
.ts-k{display:flex;align-items:center;gap:6px;font:600 8.5px/1 'Geist Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#3F7350}
.ts-k i{width:6px;height:6px;border-radius:9px;background:currentColor;flex:none}
.ts-ttl{font:600 12.5px/1.25 Inter,sans-serif;margin-top:7px}
.ts-sub{font:400 9.5px/1.35 Inter,sans-serif;color:#71717A;margin-top:2px}
.ts-bar{height:4px;border-radius:9px;background:#EFEDE8;overflow:hidden;margin-top:8px}
.ts-bar i{display:block;height:100%;background:#3F7350;border-radius:9px;transition:width .6s cubic-bezier(.2,.8,.2,1)}
.ts-task{display:flex;align-items:center;gap:7px;padding:3.5px 0;font:500 10px/1.2 Inter,sans-serif;color:#3F3F46}
.ts-cb{flex:none;width:12px;height:12px;border-radius:3px;border:1.5px solid #C4C4CC;display:grid;place-items:center;transition:background .25s,border-color .25s}
.ts-cb svg{opacity:0;transition:opacity .2s}
.ts-task span{transition:color .25s}
.ts-task.done .ts-cb{background:#3F7350;border-color:#3F7350}
.ts-task.done .ts-cb svg{opacity:1}
.ts-task.done span{color:#A1A1AA;text-decoration:line-through}
.ts-btns{display:flex;gap:6px;margin-top:9px}
.ts-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:24px;padding:0 10px;border-radius:7px;border:1px solid #E4E4E7;background:#fff;font:500 10px/1 Inter,sans-serif;color:#18181B;transition:transform .15s,box-shadow .2s,background .2s}
.ts-btn.p{background:#18181B;border-color:#18181B;color:#fff;flex:1}
.ts-btn.g{border-color:transparent;background:transparent;color:#52525B}
.ts-btn.dn{transform:scale(.95)}
.ts-sug{display:flex;gap:6px;margin-top:8px;padding:6px 8px;border-radius:7px;background:#FDF5DD;font:500 9.5px/1.35 Inter,sans-serif;color:#7A5B12}
.ts-xf{position:relative;display:grid}
.ts-xf>div{grid-area:1/1;min-width:0}
.ts-xf>div{transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}
.ts-xf>div.hid{opacity:0;transform:translateY(6px);pointer-events:none}
.ts-cur{position:absolute;width:16px;height:16px;z-index:5;transition:left .7s cubic-bezier(.3,.7,.2,1),top .7s cubic-bezier(.3,.7,.2,1),transform .15s,opacity .3s;pointer-events:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
.ts-cur.dn{transform:scale(.85)}
.ts-toast{position:absolute;left:50%;bottom:12px;transform:translate(-50%,170%);display:flex;align-items:center;gap:10px;padding:7px 10px 7px 12px;border-radius:9px;background:#18181B;color:#fff;font:500 10px/1 Inter,sans-serif;white-space:nowrap;transition:transform .5s cubic-bezier(.2,.9,.2,1.15);z-index:6}
.ts-toast.on{transform:translate(-50%,0)}
.ts-toast b{color:#B7E4C3;font-weight:600}
.ts-row{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid #F4F3F0;font:500 10px/1.25 Inter,sans-serif;transition:opacity .35s,max-height .45s cubic-bezier(.2,.8,.2,1),padding .45s;max-height:60px;overflow:hidden}
.ts-row.gone{opacity:0;max-height:0;padding:0;border-top-color:transparent}
.ts-ic{flex:none;width:22px;height:22px;border-radius:6px;display:grid;place-items:center;font:600 9px/1 Inter,sans-serif;background:#EEF2FD;color:#2B3F8C}
.ts-ic.sp{background:#FFF1EB;color:#C2410C}
.ts-ic.do{background:#FDF5DD;color:#7A5B12}
.ts-row .m{display:block;font-weight:400;color:#71717A;font-size:9px;margin-top:1px}
.ts-row .tx{min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-ib{flex:none;width:22px;height:22px;border-radius:6px;border:1px solid #E4E4E7;display:grid;place-items:center;transition:transform .15s,background .2s}
.ts-ib.dn{transform:scale(.9);background:#F4F9F5}
.ts-pill{flex:none;padding:3px 7px;border-radius:99px;background:#EEF2FD;color:#2B3F8C;font:600 9px/1 Inter,sans-serif;font-variant-numeric:tabular-nums}
.ts-seg{position:relative;display:inline-flex;padding:2px;border-radius:7px;background:#F1F0EC;flex:none}
.ts-seg span{position:relative;z-index:1;width:56px;text-align:center;padding:4px 0;font:500 9px/1 Inter,sans-serif;color:#71717A;transition:color .25s}
.ts-seg span.on{color:#18181B}
.ts-seg i{position:absolute;top:2px;bottom:2px;width:56px;border-radius:5px;background:#fff;box-shadow:0 1px 2px rgba(24,24,27,.12);transition:left .4s cubic-bezier(.2,.8,.2,1),opacity .25s}
.ts-slot{display:flex;align-items:center;gap:7px;margin:0 0 0 30px;padding:0 8px;border:1px solid #E4E4E7;border-radius:7px;font:500 9.5px/1.2 Inter,sans-serif;max-height:0;opacity:0;overflow:hidden;transition:max-height .45s cubic-bezier(.2,.8,.2,1),opacity .35s,padding .45s,margin .45s}
.ts-slot.on{max-height:40px;opacity:1;padding:6px 8px;margin:2px 0 6px 30px}
.ts-slot .m{color:#71717A;font-weight:400}
.ts-dk{position:absolute;inset:16px;border-radius:12px;background:#1D3527;color:#F6F5F1;padding:14px 16px;overflow:hidden}
.ts-wk{display:flex;align-items:center;gap:8px}
.ts-wk .tag{padding:3px 6px;border-radius:5px;background:#3F7350;color:#E8F1EA;font:600 8px/1 'Geist Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase}
.ts-wk .rg{font:600 8.5px/1 'Geist Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#B7CDBD}
.ts-wseg{margin-left:auto;position:relative;display:inline-flex;padding:2px;border-radius:7px;background:rgba(255,255,255,.08)}
.ts-wseg span{position:relative;z-index:1;width:64px;text-align:center;padding:4px 0;font:500 9px/1 Inter,sans-serif;color:#B7CDBD;transition:color .25s}
.ts-wseg span.on{color:#1D3527}
.ts-wseg i{position:absolute;top:2px;bottom:2px;width:64px;border-radius:5px;background:#F6F5F1;transition:left .4s cubic-bezier(.2,.8,.2,1)}
.ts-big{font:600 15px/1.2 Inter,sans-serif;margin-top:10px;letter-spacing:-.01em}
.ts-chart{position:absolute;left:16px;right:16px;bottom:12px;height:58%;display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end}
.ts-col{display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;min-width:0}
.ts-colb{flex:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-height:0}
.ts-col b{font:600 8.5px/1 Inter,sans-serif;color:#E8F1EA;font-variant-numeric:tabular-nums}
.ts-col em{font:500 8px/1 Inter,sans-serif;font-style:normal;color:#8FAF98;white-space:nowrap}
.ts-stk{width:72%;max-width:30px;display:flex;flex-direction:column;border-radius:5px;overflow:hidden;transition:height .6s cubic-bezier(.2,.8,.2,1)}
.ts-stk p{margin:0;transition:height .6s cubic-bezier(.2,.8,.2,1)}
.ts-stk.fu{opacity:.55}
.ts-stk.td{box-shadow:0 0 0 1.5px #F0CF72}
.ts-ins{font:400 11px/1.5 Inter,sans-serif;color:#3F3F46;margin-top:8px}
.ts-ins mark{background:transparent;color:inherit;font-weight:600;padding:0 1px;border-radius:3px;transition:background .45s,color .45s}
.ts-ins mark.on{background:#E3F0E6;color:#2F5239}
.ts-ins mark.on.w{background:#FDEDEA;color:#B42318}
.ts-cmp{display:grid;grid-template-columns:auto 1fr auto;gap:6px 9px;align-items:center;margin-top:10px;font:500 9.5px/1 Inter,sans-serif;color:#52525B}
.ts-cmp .tr{height:6px;border-radius:9px;background:#EFEDE8;overflow:hidden}
.ts-cmp .tr i{display:block;height:100%;border-radius:9px;transition:width .8s cubic-bezier(.2,.8,.2,1)}
.ts-cmp b{font-weight:600;color:#18181B;font-variant-numeric:tabular-nums}
@container (max-width:420px){.ts-card{transform:translate(-50%,-50%) scale(.9)}.ts-dk{inset:10px}.ts-col em{font-size:7px}}
@media (prefers-reduced-motion: reduce){.ts *{transition:none!important;animation:none!important}}
`

const Check = ({ c = "#fff" }: { c?: string }) => (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
)
const X = () => (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#D9493B" strokeWidth="3" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
)
const Cursor = ({ x, y, down, hide }: { x: string | number; y: string | number; down?: boolean; hide?: boolean }) => (
    <svg className={"ts-cur" + (down ? " dn" : "")} style={{ left: x, top: y, opacity: hide ? 0 : 1 }} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 3l14 8-6.5 1.5L9 19z" fill="#18181B" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
)

const TXT = {
    pl: {
        teraz: "Teraz", end: "do końca dnia", trwa: "Trwa · zostało", min: "min", bieg: "Bieg 10 km", bmeta: "16:00–17:00 · Sport · tempo celu 5:30/km",
        t1: "Rozgrzewka 10 min", t2: "8 km w tempie 5:30", t3: "Rozciąganie po biegu", fin: "Zakończ", skip: "Pomiń",
        ask: "Jak poszło? · skończył się o 17:00", sug: "Sugestia: zrobiony. 2 z 3 zadań odhaczone.", ok: "Zrobione", no: "Niezrobione", later: "Później",
        next: "Dalej dziś", nauka: "Nauka do kolokwium", nmeta: "18:30–20:00 · 0/4 zadań", za: "za 1 h 25 min", czyt: "Czytanie", cmeta: "21:30–22:00 · nawyk „Czytanie”", wiecz: "wieczór", saved: "Bieg 10 km — zrobione", undo: "Cofnij",
        sumT: "Podsumuj dzień", sumS: "2 bloki z dziś i wczoraj czekają na decyzję", wyk: "Wykład — Systemy operacyjne", wmeta: "dziś 13:00–14:30", mat: "Matematyka — ćwiczenia", mmeta: "wczoraj 08:00–10:00 · 1/3 zadań",
        seg: ["Zrobione", "Niezrobione", "Przenieś"], na: "Na", slot: "Jutro, śr 18.11 · 11:00–13:00", slotM: "pierwsze wolne 2 h", rest: "Resztę oznacz jako zrobione", save: "Zapisz (2)", sumDone: "Zapisano podsumowanie: 1 zrobione, 1 przeniesione",
        rytm: "rytm", thisW: "Ten tydzień", prevW: "Poprzedni", rng: ["tydzień 16–22 lis", "tydzień 9–15 lis"], wT: ["2 z 6 bloków za Tobą", "Zeszły tydzień: 30,5 h w blokach"],
        lbl: [["pn 16", "wt 17", "śr 18", "czw 19", "pt 20", "sob 21", "nd 22"], ["pn 9", "wt 10", "śr 11", "czw 12", "pt 13", "sob 14", "nd 15"]],
        conf: "Do potwierdzenia", all: "Podsumuj wszystkie", cw: "dziś 13:00–14:30 · z Kalendarza", cm: "wczoraj 08:00–10:00 · 1/3 zadań", last: "Ostatnio: Wykład — zrobione", allDone: "Wszystko potwierdzone.",
        insT: "Wniosek tygodnia", ins: ["Bloki rano (10–13) kończysz w ", "92%", ", wieczorne w ", "61%", ". Spróbuj przenieść „Naukę do kolokwium” na przedpołudnie."], morn: "rano", eve: "wieczorem", prop: "Zaproponuj termin", hide: "Ukryj",
    },
    en: {
        teraz: "Now", end: "until end of day", trwa: "Now · left", min: "min", bieg: "10 km run", bmeta: "4:00–5:00 PM · Sport · target pace 5:30/km",
        t1: "10 min warm-up", t2: "8 km at 5:30 pace", t3: "Stretch after the run", fin: "Finish", skip: "Skip",
        ask: "How did it go? · ended at 5:00 PM", sug: "Suggestion: done. 2 of 3 tasks checked.", ok: "Done", no: "Not done", later: "Later",
        next: "Next today", nauka: "Exam prep", nmeta: "6:30–8:00 PM · 0/4 tasks", za: "in 1 h 25 min", czyt: "Reading", cmeta: "9:30–10:00 PM · habit “Reading”", wiecz: "evening", saved: "10 km run — done", undo: "Undo",
        sumT: "Wrap up the day", sumS: "2 blocks from today and yesterday need a decision", wyk: "Lecture — Operating systems", wmeta: "today 1:00–2:30 PM", mat: "Math — exercises", mmeta: "yesterday 8:00–10:00 AM · 1/3 tasks",
        seg: ["Done", "Not done", "Move"], na: "To", slot: "Tomorrow, Wed 11/18 · 11:00 AM–1:00 PM", slotM: "first free 2 h", rest: "Mark the rest as done", save: "Save (2)", sumDone: "Wrap-up saved: 1 done, 1 moved",
        rytm: "rhythm", thisW: "This week", prevW: "Previous", rng: ["week Nov 16–22", "week Nov 9–15"], wT: ["2 of 6 blocks behind you", "Last week: 30.5 h in blocks"],
        lbl: [["Mon 16", "Tue 17", "Wed 18", "Thu 19", "Fri 20", "Sat 21", "Sun 22"], ["Mon 9", "Tue 10", "Wed 11", "Thu 12", "Fri 13", "Sat 14", "Sun 15"]],
        conf: "To confirm", all: "Wrap up all", cw: "today 1:00–2:30 PM · from Calendar", cm: "yesterday 8:00–10:00 AM · 1/3 tasks", last: "Last: Lecture — done", allDone: "Everything confirmed.",
        insT: "Insight of the week", ins: ["You finish morning blocks (10–1) ", "92%", " of the time, evening ones ", "61%", ". Try moving “Exam prep” to the morning."], morn: "morning", eve: "evening", prop: "Suggest a time", hide: "Hide",
    },
}

// harmonogram: [czas trwania kroku w ms]
const PLANS: Record<string, number[]> = {
    now: [1000, 1000, 1000, 1100, 2400],
    ended: [1200, 1400, 900, 500, 2600],
    summary: [900, 1000, 1200, 800, 600, 2600],
    week: [2600, 2600],
    confirm: [1000, 700, 1000, 700, 2400],
    insight: [700, 1000, 1000, 2800],
}

// godziny w blokach [Studia, Projekty, Sport, Dom] — te same dane co w makiecie ekranu Dziś
const WEEK = [
    [[4, 0, 1.5, 0.5], [3, 2.5, 1, 1], [1.5, 2, 1.5, 0.5], [2, 1, 1, 1], [0, 3, 1.5, 0.5], [0, 2, 1.5, 0.5], [0, 1, 0, 0.5]],
    [[3, 1, 1, 0.5], [2.5, 2, 1.5, 0.5], [2, 2.5, 0, 1], [3, 1, 1.5, 0.5], [0, 2.5, 1, 1], [0, 1.5, 2, 0.5], [0, 0, 0, 1]],
]
const COLS = ["#8fb0f0", "#86cfa0", "#f3a06f", "#f0cf72"]

export default function TodayScene({ scene, style }: { scene: keyof typeof PLANS; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const en = /^en/i.test(String(info?.activeLocale?.code || ""))
    const T = en ? TXT.en : TXT.pl
    const plan = PLANS[scene] || PLANS.now
    const last = plan.length - 1
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const still = isCanvas || reduce
    const [k, setK] = React.useState(still ? last : 0)
    const [vis, setVis] = React.useState(false)
    const [fade, setFade] = React.useState(0) // 0 widoczna, 1 wygasa, 2 reset bez przejść
    const el = React.useRef<HTMLDivElement>(null)

    React.useEffect(() => {
        if (still || !el.current || typeof IntersectionObserver === "undefined") return
        const io = new IntersectionObserver((es) => setVis(es[0].intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] })
        io.observe(el.current)
        return () => io.disconnect()
    }, [still])

    React.useEffect(() => {
        if (still || !vis) return
        // scena „week” przełącza się w kółko bez wygaszania
        if (k >= last && scene === "week") {
            const t = setTimeout(() => setK(0), plan[k])
            return () => clearTimeout(t)
        }
        if (k >= last) {
            const t1 = setTimeout(() => setFade(1), plan[k])
            const t2 = setTimeout(() => setFade(2), plan[k] + 380)
            const t3 = setTimeout(() => { setK(0); requestAnimationFrame(() => requestAnimationFrame(() => setFade(0))) }, plan[k] + 420)
            return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
        }
        const t = setTimeout(() => setK((s) => s + 1), plan[k])
        return () => clearTimeout(t)
    }, [k, vis, still, last, plan, scene])

    const at = (n: number) => k >= n
    let body: React.ReactNode = null

    if (scene === "now") {
        const done = Math.min(3, k)
        const left = [40, 31, 19, 6, 6][k]
        body = (
            <div className="ts-card" style={{ width: 300, padding: 12 }}>
                <div className="ts-h">{T.teraz}<span className="n">3</span><span className="r">{T.end}</span></div>
                <div className="ts-box">
                    <div className="ts-k"><i />{T.trwa} {left} {T.min}</div>
                    <div className="ts-ttl">{T.bieg}</div>
                    <div className="ts-sub">{T.bmeta}</div>
                    <div className="ts-bar"><i style={{ width: 100 - left * 1.6 + "%" }} /></div>
                    <div style={{ marginTop: 7 }}>
                        {[T.t1, T.t2, T.t3].map((t, i) => (
                            <div key={i} className={"ts-task" + (done > i ? " done" : "")}>
                                <span className="ts-cb"><Check /></span>
                                <span>{t}</span>
                            </div>
                        ))}
                    </div>
                    <div className="ts-btns">
                        <span className="ts-btn p"><Check />{T.fin}</span>
                        <span className="ts-btn">{T.skip}</span>
                    </div>
                </div>
            </div>
        )
    }

    if (scene === "ended") {
        const ask = at(1) && !at(4)
        const after = at(4)
        body = (
            <>
                <div className="ts-card" style={{ width: 300, padding: 12 }}>
                    <div className="ts-h">{T.teraz}<span className="n">{after ? 2 : 3}</span><span className="r">{T.end}</span></div>
                    <div className="ts-xf">
                        <div className={after ? "hid" : ""}>
                            <div className={"ts-box" + (ask ? " ask" : "")}>
                                <div className="ts-xf">
                                    <div className={"ts-k" + (ask ? " hid" : "")} style={{ display: "flex" }}><i />{T.trwa} 2 {T.min}</div>
                                    <div className={"ts-k" + (ask ? "" : " hid")} style={{ display: "flex", color: "#7A5B12" }}><i />{T.ask}</div>
                                </div>
                                <div className="ts-ttl">{T.bieg}</div>
                                <div className="ts-sub">{T.bmeta}</div>
                                <div className="ts-xf">
                                    <div className={ask ? "hid" : ""}>
                                        <div className="ts-bar"><i style={{ width: "96%" }} /></div>
                                        <div style={{ marginTop: 6 }}>
                                            {[T.t1, T.t2, T.t3].map((t, i) => (
                                                <div key={i} className={"ts-task" + (i < 2 ? " done" : "")}>
                                                    <span className="ts-cb"><Check /></span>
                                                    <span>{t}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className={ask ? "" : "hid"}>
                                        <div className="ts-sug">☆ {T.sug}</div>
                                        <div className="ts-btns">
                                            <span className={"ts-btn p" + (k === 3 ? " dn" : "")}><Check />{T.ok}</span>
                                            <span className="ts-btn">{T.no}</span>
                                            <span className="ts-btn g">{T.later}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className={after ? "" : "hid"} style={{ paddingTop: 10 }}>
                            <div style={{ font: "500 9.5px/1 Inter,sans-serif", color: "#71717A" }}>{T.next}</div>
                            <div className="ts-row" style={{ borderTop: 0, marginTop: 4 }}>
                                <span className="ts-ic">St</span>
                                <span className="tx">{T.nauka}<span className="m">{T.nmeta}</span></span>
                                <span className="ts-pill">{T.za}</span>
                            </div>
                            <div className="ts-row">
                                <span className="ts-ic do">Do</span>
                                <span className="tx">{T.czyt}<span className="m">{T.cmeta}</span></span>
                                <span className="ts-pill" style={{ background: "#F1F0EC", color: "#52525B" }}>{T.wiecz}</span>
                            </div>
                            <div className="ts-row">
                                <span className="ts-ic">St</span>
                                <span className="tx">{T.wyk}<span className="m">{T.cw}</span></span>
                                <span className="ts-ib"><Check c="#3F7350" /></span>
                            </div>
                        </div>
                    </div>
                    {!still ? <Cursor x={at(2) ? 70 : 230} y={at(2) ? 158 : 190} down={k === 3} hide={!at(1) || at(4)} /> : null}
                </div>
                <div className={"ts-toast" + (at(4) ? " on" : "")}>{T.saved}<b>{T.undo}</b></div>
            </>
        )
    }

    if (scene === "summary") {
        const s1 = at(1) ? 0 : -1
        const s2 = at(2) ? 2 : -1
        const Seg = ({ v }: { v: number }) => (
            <span className="ts-seg">
                <i style={{ left: 2 + Math.max(0, v) * 56, opacity: v < 0 ? 0 : 1 }} />
                {T.seg.map((x, i) => <span key={i} className={i === v ? "on" : ""}>{x}</span>)}
            </span>
        )
        body = (
            <>
                <div className="ts-card" style={{ width: 380, padding: "12px 14px" }}>
                    <div className="ts-ttl" style={{ marginTop: 0, fontSize: 13 }}>{T.sumT}</div>
                    <div className="ts-sub" style={{ marginBottom: 6 }}>{T.sumS}</div>
                    <div className="ts-row">
                        <span className="ts-ic">St</span>
                        <span className="tx">{T.wyk}<span className="m">{T.wmeta}</span></span>
                        {Seg({ v: s1 })}
                    </div>
                    <div className="ts-row">
                        <span className="ts-ic">St</span>
                        <span className="tx">{T.mat}<span className="m">{T.mmeta}</span></span>
                        {Seg({ v: s2 })}
                    </div>
                    <div className={"ts-slot" + (at(2) ? " on" : "")}>
                        <span className="m">{T.na}</span><b style={{ fontWeight: 600 }}>{T.slot}</b><span className="m">· {T.slotM}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, paddingTop: 9, borderTop: "1px solid #F4F3F0" }}>
                        <span className="ts-btn g" style={{ paddingLeft: 0 }}>{T.rest}</span>
                        <span className={"ts-btn p" + (k === 4 ? " dn" : "")} style={{ flex: "none", marginLeft: "auto" }}>{T.save}</span>
                    </div>
                </div>
                {!still ? <Cursor x={at(3) ? "79%" : at(2) ? "74%" : "62%"} y={at(3) ? "78%" : at(2) ? "52%" : "38%"} down={k === 1 || k === 2 || k === 4} hide={k === 0 || at(5)} /> : null}
                <div className={"ts-toast" + (at(5) ? " on" : "")}>{T.sumDone}</div>
            </>
        )
    }

    if (scene === "week") {
        const p = still ? 0 : k
        const data = WEEK[p]
        const MAX = 9
        body = (
            <div className="ts-dk">
                <div className="ts-wk">
                    <span className="tag">{T.rytm}</span>
                    <span className="rg">{T.rng[p]}</span>
                    <span className="ts-wseg">
                        <i style={{ left: 2 + p * 64 }} />
                        <span className={p === 0 ? "on" : ""}>{T.thisW}</span>
                        <span className={p === 1 ? "on" : ""}>{T.prevW}</span>
                    </span>
                </div>
                <div className="ts-big">{T.wT[p]}</div>
                <div className="ts-chart">
                    {data.map((d, i) => {
                        const tot = d.reduce((a, b) => a + b, 0)
                        const fu = p === 0 && i > 1
                        return (
                            <div key={i} className="ts-col">
                                <div className="ts-colb">
                                    <b>{tot ? String(Math.round(tot * 10) / 10).replace(".", en ? "." : ",") : "–"}</b>
                                    <div className={"ts-stk" + (fu ? " fu" : "") + (p === 0 && i === 1 ? " td" : "")} style={{ height: (tot / MAX) * 100 + "%" }}>
                                        {[3, 2, 1, 0].map((j) => <p key={j} style={{ height: tot ? (d[j] / tot) * 100 + "%" : 0, background: COLS[j] }} />)}
                                    </div>
                                </div>
                                <em>{T.lbl[p][i]}</em>
                            </div>
                        )
                    })}
                </div>
            </div>
        )
    }

    if (scene === "confirm") {
        const g1 = at(2)
        const g2 = at(4)
        body = (
            <>
                <div className="ts-card" style={{ width: 320, padding: 12 }}>
                    <div className="ts-h">{T.conf}<span className="n">{g2 ? 0 : g1 ? 1 : 2}</span><span className="r" style={{ textDecoration: "underline", color: "#2F5239" }}>{T.all}</span></div>
                    <div style={{ marginTop: 6 }}>
                        <div className={"ts-row" + (g1 ? " gone" : "")}>
                            <span className="ts-ic">St</span>
                            <span className="tx">{T.wyk}<span className="m">{T.cw}</span></span>
                            <span className={"ts-ib" + (k === 1 ? " dn" : "")}><Check c="#3F7350" /></span>
                            <span className="ts-ib"><X /></span>
                        </div>
                        <div className={"ts-row" + (g2 ? " gone" : "")}>
                            <span className="ts-ic">St</span>
                            <span className="tx">{T.mat}<span className="m">{T.cm}</span></span>
                            <span className={"ts-ib" + (k === 3 ? " dn" : "")}><Check c="#3F7350" /></span>
                            <span className="ts-ib"><X /></span>
                        </div>
                        <div className={"ts-row" + (g2 ? "" : " gone")} style={{ color: "#3F7350" }}>
                            <span className="ts-cb" style={{ background: "#3F7350", borderColor: "#3F7350" }}><Check /></span>{T.allDone}
                        </div>
                    </div>
                    <div style={{ marginTop: 8, padding: "7px 9px", borderRadius: 7, background: "#F6F5F1", font: "500 9.5px/1.2 Inter,sans-serif", color: "#52525B", display: "flex", gap: 8, opacity: g1 ? 1 : 0, transition: "opacity .35s" }}>
                        {T.last}<span style={{ marginLeft: "auto", textDecoration: "underline" }}>{T.undo}</span>
                    </div>
                    {!still ? <Cursor x={252} y={g1 ? 70 : 52} down={k === 1 || k === 3} hide={k === 0 || at(4)} /> : null}
                </div>
            </>
        )
    }

    if (scene === "insight") {
        const hl = at(1)
        const hl2 = at(2)
        body = (
            <div className="ts-card" style={{ width: 330, padding: 14 }}>
                <div className="ts-h" style={{ fontSize: 12.5 }}>{T.insT}</div>
                <div className="ts-ins">
                    {T.ins[0]}<mark className={hl ? "on" : ""}>{T.ins[1]}</mark>{T.ins[2]}<mark className={"w" + (hl2 ? " on" : "")}>{T.ins[3]}</mark>{T.ins[4]}
                </div>
                <div className="ts-cmp">
                    <span>{T.morn}</span><span className="tr"><i style={{ width: hl ? "92%" : "0%", background: "#3F7350" }} /></span><b>92%</b>
                    <span>{T.eve}</span><span className="tr"><i style={{ width: hl2 ? "61%" : "0%", background: "#D9493B" }} /></span><b>61%</b>
                </div>
                <div className="ts-btns" style={{ marginTop: 12 }}>
                    <span className="ts-btn" style={{ boxShadow: at(3) ? "0 0 0 3px rgba(63,115,80,.15)" : "none", borderColor: at(3) ? "#3F7350" : undefined }}>{T.prop}</span>
                    <span className="ts-btn g">{T.hide}</span>
                </div>
            </div>
        )
    }

    return (
        <div ref={el} className={"ts" + (fade === 2 ? " rs" : "")} style={style} aria-hidden="true">
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="ts-sc" style={{ opacity: fade ? 0 : 1 }}>{body}</div>
        </div>
    )
}

TodayScene.displayName = "Today Scene"
TodayScene.defaultProps = { scene: "now" }
addPropertyControls(TodayScene, {
    scene: { type: ControlType.Enum, title: "Scena", options: ["now", "ended", "summary", "week", "confirm", "insight"], optionTitles: ["Trwający blok", "Jak poszło?", "Podsumuj dzień", "Tydzień w godzinach", "Do potwierdzenia", "Wniosek tygodnia"] },
})
