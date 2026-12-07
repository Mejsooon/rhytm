import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, useLocaleInfo } from "framer"

/**
 * MiniScene — małe, żywe fragmenty interfejsu rhytm do kart w sekcji „Dla kogo” (w stylu Ferndesk).
 * Sześć scen: jedno miejsce, „Teraz”, rutyna, postęp, klawiatura, spokój. Scena odtwarza się,
 * gdy karta wjedzie na ekran, i jeszcze raz po najechaniu na kartę. Przy ograniczeniu animacji
 * od razu widać stan końcowy. Dane jak w makietach z artefaktu Rhytm Design.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 320
 * @framerIntrinsicHeight 150
 */
type Scene = "one" | "now" | "routine" | "progress" | "keys" | "calm"

const TX = {
    pl: {
        now: "TRWA · zostało 40 min", run: "Bieg 10 km", runMeta: "16:00–17:00 · Sport", t1: "Rozgrzewka 10 min", t2: "8 km w tempie 5:30", done: "Zakończ",
        h1: "Woda 2 l", s1: "codziennie", h2: "Siłownia", s2: "pn, śr, pt", h3: "Czytanie 20 min", s3: "5× w tygodniu", remind: "Przypomnienie · 20:00", remindT: "Woda 2 l",
        streak: "dni serii", week: "ostatnie 3 tygodnie", typed: "bieg 10 km jutro 7:00", chip: "Bieg · jutro, 7:00", reduce: "Ograniczaj animacje",
    },
    en: {
        now: "NOW · 40 min left", run: "10 km run", runMeta: "16:00–17:00 · Sport", t1: "Warm-up 10 min", t2: "8 km at 5:30 pace", done: "Finish",
        h1: "Water 2 l", s1: "daily", h2: "Gym", s2: "Mon, Wed, Fri", h3: "Reading 20 min", s3: "5× a week", remind: "Reminder · 20:00", remindT: "Water 2 l",
        streak: "day streak", week: "last 3 weeks", typed: "run 10 km tomorrow 7:00", chip: "Run · tomorrow, 7:00", reduce: "Reduce motion",
    },
}

const LOGO = `<g transform="translate(0,2.003)"><rect x="0" y="16" width="2" height="2" fill="#F3A06F"/><rect x="2" y="16" width="2" height="2" fill="#F0CF72"/><rect x="4" y="16" width="2" height="2" fill="#F3A06F"/><rect x="6" y="16" width="2" height="2" fill="#F0CF72"/><rect x="8" y="16" width="2" height="2" fill="#F3A06F"/><rect x="10" y="16" width="8" height="2" fill="#F0CF72"/><rect x="18" y="16" width="2" height="2" fill="#86CFA0"/><rect x="44" y="16" width="6" height="2" fill="#3F7350"/><rect x="50" y="16" width="2" height="2" fill="#1D3527"/><rect x="52" y="16" width="2" height="2" fill="#3F7350"/><rect x="54" y="16" width="2" height="2" fill="#1D3527"/><rect x="56" y="16" width="2" height="2" fill="#3F7350"/><rect x="60" y="16" width="2" height="2" fill="#1D3527"/><rect x="2" y="10" width="2" height="2" fill="#F3A06F"/><rect x="18" y="10" width="6" height="2" fill="#F0CF72"/><rect x="24" y="10" width="2" height="2" fill="#86CFA0"/><rect x="26" y="10" width="2" height="2" fill="#F0CF72"/><rect x="30" y="10" width="2" height="2" fill="#86CFA0"/><rect x="34" y="10" width="6" height="2" fill="#86CFA0"/><rect x="40" y="10" width="2" height="2" fill="#3F7350"/><rect x="42" y="10" width="2" height="2" fill="#86CFA0"/><rect x="44" y="10" width="4" height="2" fill="#3F7350"/><rect x="58" y="10" width="2" height="2" fill="#3F7350"/><rect x="2" y="12" width="2" height="2" fill="#F0CF72"/><rect x="4" y="12" width="2" height="2" fill="#F3A06F"/><rect x="12" y="12" width="2" height="2" fill="#F0CF72"/><rect x="16" y="12" width="2" height="2" fill="#F0CF72"/><rect x="18" y="12" width="2" height="2" fill="#86CFA0"/><rect x="20" y="12" width="2" height="2" fill="#F0CF72"/><rect x="22" y="12" width="4" height="2" fill="#86CFA0"/><rect x="40" y="12" width="10" height="2" fill="#3F7350"/><rect x="60" y="12" width="2" height="2" fill="#1D3527"/><rect x="2" y="14" width="6" height="2" fill="#F3A06F"/><rect x="8" y="14" width="2" height="2" fill="#F0CF72"/><rect x="10" y="14" width="2" height="2" fill="#F3A06F"/><rect x="12" y="14" width="2" height="2" fill="#F0CF72"/><rect x="14" y="14" width="2" height="2" fill="#F3A06F"/><rect x="16" y="14" width="8" height="2" fill="#F0CF72"/><rect x="42" y="14" width="2" height="2" fill="#86CFA0"/><rect x="44" y="14" width="2" height="2" fill="#3F7350"/><rect x="46" y="14" width="2" height="2" fill="#86CFA0"/><rect x="48" y="14" width="8" height="2" fill="#3F7350"/><rect x="56" y="14" width="2" height="2" fill="#1D3527"/><rect x="58" y="14" width="2" height="2" fill="#3F7350"/><rect x="2" y="18" width="6" height="2" fill="#F3A06F"/><rect x="8" y="18" width="2" height="2" fill="#F0CF72"/><rect x="10" y="18" width="2" height="2" fill="#F3A06F"/><rect x="12" y="18" width="8" height="2" fill="#F0CF72"/><rect x="46" y="18" width="10" height="2" fill="#3F7350"/><rect x="56" y="18" width="2" height="2" fill="#1D3527"/><rect x="58" y="18" width="2" height="2" fill="#3F7350"/><rect x="4" y="20" width="2" height="2" fill="#F3A06F"/><rect x="8" y="20" width="6" height="2" fill="#F0CF72"/><rect x="48" y="20" width="6" height="2" fill="#3F7350"/><rect x="54" y="20" width="2" height="2" fill="#1D3527"/><rect x="56" y="20" width="2" height="2" fill="#3F7350"/><rect x="6" y="22" width="2" height="2" fill="#F3A06F"/><rect x="10" y="22" width="2" height="2" fill="#F3A06F"/><rect x="50" y="22" width="2" height="2" fill="#3F7350"/><rect x="54" y="22" width="2" height="2" fill="#3F7350"/><rect x="20" y="8" width="2" height="2" fill="#F0CF72"/><rect x="22" y="8" width="2" height="2" fill="#86CFA0"/><rect x="24" y="8" width="2" height="2" fill="#F0CF72"/><rect x="26" y="8" width="8" height="2" fill="#86CFA0"/><rect x="34" y="8" width="2" height="2" fill="#3F7350"/><rect x="36" y="8" width="2" height="2" fill="#86CFA0"/><rect x="38" y="8" width="2" height="2" fill="#3F7350"/><rect x="40" y="8" width="2" height="2" fill="#86CFA0"/><rect x="42" y="8" width="2" height="2" fill="#3F7350"/><rect x="22" y="6" width="2" height="2" fill="#F0CF72"/><rect x="24" y="6" width="2" height="2" fill="#86CFA0"/><rect x="26" y="6" width="2" height="2" fill="#F0CF72"/><rect x="28" y="6" width="2" height="2" fill="#86CFA0"/><rect x="30" y="6" width="2" height="2" fill="#F0CF72"/><rect x="32" y="6" width="8" height="2" fill="#86CFA0"/><rect x="40" y="6" width="2" height="2" fill="#3F7350"/><rect x="42" y="6" width="2" height="2" fill="#86CFA0"/><rect x="24" y="4" width="10" height="2" fill="#86CFA0"/><rect x="34" y="4" width="2" height="2" fill="#3F7350"/><rect x="36" y="4" width="2" height="2" fill="#86CFA0"/><rect x="26" y="2" width="2" height="2" fill="#F0CF72"/><rect x="28" y="2" width="8" height="2" fill="#86CFA0"/><rect x="32" y="0" width="2" height="2" fill="#86CFA0"/></g><g transform="translate(71,0)"><path d="M1.482421875 22.0H4.275390625V14.931640625C4.275390625 13.40625 5.4248046875 12.33203125 6.982421875 12.33203125C7.4765625 12.33203125 8.0673828125 12.4072265625 8.3037109375 12.4716796875V9.904296875C8.03515625 9.861328125 7.5947265625 9.8291015625 7.283203125 9.8291015625C5.908203125 9.8291015625 4.748046875 10.61328125 4.318359375 11.9990234375H4.189453125V9.990234375H1.482421875ZM12.5687890625 14.9638671875C12.5687890625 13.2236328125 13.6430078125 12.2138671875 15.136171875 12.2138671875C16.597109375000002 12.2138671875 17.477968750000002 13.1806640625 17.477968750000002 14.7919921875V22.0H20.281679687500002V14.3623046875C20.281679687500002 11.47265625 18.638125000000002 9.83984375 16.167421875000002 9.83984375C14.4594140625 9.83984375 13.245546875 10.634765625 12.5258203125 12.2138671875V5.994140625H9.7758203125V22.0H12.5687890625ZM22.688359375 26.2861328125C23.0643359375 26.4365234375 23.762578125 26.576171875 24.5575 26.576171875C26.727421875 26.576171875 27.9627734375 25.4697265625 28.6932421875 23.546875L33.849492187500005 9.990234375H30.895390625L28.6287890625 16.521484375C28.274296875 17.552734375 28.0057421875 18.5947265625 27.7371875 19.6474609375C27.500859375 18.5947265625 27.26453125 17.5634765625 26.92078125 16.521484375L24.729375 9.990234375H21.743046875L26.27625 22.04296875L26.104375 22.8056640625C25.8143359375 24.1806640625 24.9334765625 24.5244140625 23.676640625 24.19140625L23.3436328125 24.10546875ZM40.8645703125 9.990234375H38.5442578125V7.1328125H35.7512890625V9.990234375H34.04328125V12.181640625H35.7512890625V18.8525390625C35.7512890625 20.9794921875 37.029609375 22.1611328125 39.3284375 22.1611328125C39.9192578125 22.1611328125 40.5852734375 22.0859375 41.197578125 21.9033203125L40.7571484375 19.744140625C40.48859375 19.80859375 39.994453125 19.8837890625 39.736640625 19.8837890625C38.8880078125 19.8837890625 38.5442578125 19.486328125 38.5442578125 18.6162109375V12.181640625H40.8645703125ZM42.6374609375 22.0H45.4304296875V14.6416015625C45.4304296875 13.041015625 46.4401953125 12.181640625 47.6648046875 12.181640625C48.8464453125 12.181640625 49.695078125 12.9765625 49.695078125 14.201171875V22.0H52.42359375V14.458984375C52.42359375 13.1162109375 53.2507421875 12.181640625 54.6042578125 12.181640625C55.753671875 12.181640625 56.6775 12.84765625 56.6775 14.330078125V22.0H59.4812109375V13.900390625C59.4812109375 11.236328125 57.8269140625 9.796875 55.667734375 9.796875C53.9812109375 9.796875 52.4773046875 10.677734375 51.8327734375 12.4072265625C51.3171484375 10.69921875 50.296640625 9.796875 48.749765625 9.796875C47.3210546875 9.796875 45.9675390625 10.5703125 45.3444921875 12.2783203125L45.2585546875 9.990234375H42.6374609375Z" fill="#18181B"/></g>`

const CSS = `
.ms{container-type:inline-size;position:relative;width:100%;height:100%;border-radius:10px;background:#F6F5F1;border:1px solid #ECEAE4;overflow:hidden;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#18181B;-webkit-font-smoothing:antialiased;box-sizing:border-box}
.ms *{box-sizing:border-box;white-space:nowrap}
.ms-c{position:absolute;inset:0;display:grid;place-items:center}
.ms-card{background:#fff;border:1px solid #E7E5DF;border-radius:10px;box-shadow:0 1px 2px rgba(24,24,27,.04),0 10px 24px -14px rgba(24,24,27,.22)}
.ms-mono{font:500 10px/1 "Geist Mono",ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase}
.ease{transition-timing-function:cubic-bezier(.2,.7,.1,1)}
/* 1 — jedno miejsce */
.ms-app{position:absolute;top:50%;left:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:9px;display:grid;place-items:center;color:#18181B;box-shadow:0 6px 14px -8px rgba(24,24,27,.35);transition:transform .9s cubic-bezier(.2,.7,.1,1),opacity .5s}
.ms-logo{position:absolute;top:50%;left:50%;display:flex;align-items:center;gap:8px;transform:translate(-50%,-50%) scale(.6);opacity:0;transition:transform .7s cubic-bezier(.2,.9,.2,1.25) .55s,opacity .4s .55s}
.on .ms-logo{transform:translate(-50%,-50%) scale(1);opacity:1}
.ms-logo b{font:650 20px/1 Inter,sans-serif;letter-spacing:-.02em}
.ms-dots{display:grid;grid-template-columns:repeat(3,6px);gap:2px}
.ms-dots i{width:6px;height:6px;border-radius:1.5px}
/* 2 — teraz */
.ms-now{width:78%;padding:12px 14px}
.ms-now .tag{display:flex;align-items:center;gap:6px;color:#3F7350}
.ms-now .tag i{width:6px;height:6px;border-radius:9px;background:#3F7350;animation:msPulse 1.6s infinite}
@keyframes msPulse{50%{opacity:.35}}
.ms-now h5{margin:8px 0 2px;font:650 14px/1.2 Inter,sans-serif}
.ms-now p{margin:0;font:400 11px/1.3 Inter,sans-serif;color:#71717A}
.ms-bar{margin-top:9px;height:4px;border-radius:9px;background:#EFEDE8;overflow:hidden}
.ms-bar i{display:block;height:100%;width:30%;background:#3F7350;border-radius:9px;transition:width 2.2s cubic-bezier(.2,.7,.1,1) .2s}
.on .ms-bar i{width:68%}
.ms-row{display:flex;align-items:center;gap:7px;margin-top:7px;font:400 11px/1 Inter,sans-serif;color:#3F3F46}
.ms-cb{width:12px;height:12px;border-radius:3px;border:1.5px solid #C4C4CC;display:grid;place-items:center;transition:background .3s .9s,border-color .3s .9s}
.ms-cb svg{opacity:0;transition:opacity .2s 1s}
.on .ms-cb.go{background:#3F7350;border-color:#3F7350}
.on .ms-cb.go svg{opacity:1}
.ms-row span{transition:color .3s .9s}
.on .ms-row.go span{color:#A1A1AA;text-decoration:line-through}
/* 3 — rutyna */
.ms-hab{position:absolute;left:14px;right:14px;display:flex;align-items:center;gap:8px;padding:6px 10px;height:28px;font:550 12px/1 Inter,sans-serif;opacity:0;transform:translateY(8px);transition:opacity .45s,transform .6s cubic-bezier(.2,.7,.1,1)}
.on .ms-hab{opacity:1;transform:none}
.ms-hab em{margin-left:auto;font-style:normal;font:500 10.5px/1 Inter,sans-serif;color:#3F7350;background:#E9F2EB;padding:4px 7px;border-radius:999px}
.ms-hab .sq{width:10px;height:10px;border-radius:3px;flex:none}
.ms-toast{position:absolute;left:50%;bottom:7px;display:flex;align-items:center;gap:8px;padding:5px 10px;margin-left:-90px;width:180px;transform:translateY(140%);opacity:0;transition:transform .6s cubic-bezier(.2,.9,.2,1.15) 1.1s,opacity .3s 1.1s}
.on .ms-toast{transform:none;opacity:1}
.ms-toast b{display:block;font:600 11px/1.2 Inter,sans-serif}
.ms-toast span{display:block;font:400 10px/1.2 Inter,sans-serif;color:#71717A}
/* 4 — postęp */
.ms-hm{display:grid;grid-template-columns:repeat(14,1fr);gap:3px;width:84%}
.ms-hm i{aspect-ratio:1;border-radius:2px;background:#EFEDE8;transition:background .3s,transform .3s}
.ms-streak{display:flex;align-items:baseline;gap:6px;margin-bottom:12px;width:84%}
.ms-streak b{font:650 30px/1 Archivo,Inter,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.ms-streak span{font:500 12px/1 Inter,sans-serif;color:#71717A}
.ms-streak em{margin-left:auto}
/* 5 — klawiatura */
.ms-keys{display:flex;gap:6px;justify-content:center;margin-bottom:12px}
.ms-key{min-width:30px;height:28px;padding:0 8px;border-radius:7px;background:#fff;border:1px solid #DEDCD6;box-shadow:0 2px 0 #DEDCD6;display:grid;place-items:center;font:500 11px/1 "Geist Mono",ui-monospace,monospace;color:#3F3F46;transition:transform .12s,box-shadow .12s}
.ms-key.dn{transform:translateY(2px);box-shadow:0 0 0 #DEDCD6;background:#F2F7F3;border-color:#CFE2D4;color:#2F5239}
.ms-inp{width:84%;height:34px;display:flex;align-items:center;gap:6px;padding:0 10px;font:400 12px/1 Inter,sans-serif;color:#18181B}
.ms-inp .plus{color:#A1A1AA}
.ms-caret{width:1.5px;height:14px;background:#18181B;animation:msBlink 1s steps(1) infinite}
@keyframes msBlink{50%{opacity:0}}
.ms-chip{margin-left:auto;font:500 10.5px/1 Inter,sans-serif;color:#C2410C;background:#FDEBDD;padding:4px 7px;border-radius:999px;white-space:nowrap;opacity:0;transform:scale(.8);transition:opacity .3s,transform .4s cubic-bezier(.2,.9,.2,1.3)}
.ms-chip.show{opacity:1;transform:none}
/* 6 — spokój */
.ms-sw{display:flex;gap:7px;margin-bottom:14px}
.ms-sw i{width:26px;height:26px;border-radius:7px;transition:filter .8s,transform .8s}
.ms-sw.wig i{animation:msWig 1.1s ease-in-out infinite}
.ms-sw.wig i:nth-child(2){animation-delay:.12s}.ms-sw.wig i:nth-child(3){animation-delay:.24s}.ms-sw.wig i:nth-child(4){animation-delay:.36s}.ms-sw.wig i:nth-child(5){animation-delay:.48s}
@keyframes msWig{50%{transform:translateY(-6px) rotate(-4deg)}}
.ms-sw.calm i{filter:saturate(.75)}
.ms-tg{display:flex;align-items:center;gap:10px;padding:8px 12px;font:500 12px/1 Inter,sans-serif}
.ms-sw2{width:30px;height:18px;border-radius:99px;background:#D4D4D8;position:relative;transition:background .35s}
.ms-sw2 i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:99px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .35s cubic-bezier(.2,.7,.1,1)}
.ms-sw2.on2{background:#3F7350}
.ms-sw2.on2 i{transform:translateX(12px)}
@container (max-width:300px){.ms-streak em{display:none}.ms-inp{width:92%;padding:0 8px;font-size:11px}.ms-chip{font-size:9.5px;padding:3px 6px}.ms-hab{left:10px;right:10px;font-size:11px}.ms-hab em{font-size:9.5px}}
@media (prefers-reduced-motion: reduce){.ms *{animation:none!important;transition:none!important}}
`

const APPS = [["#8FB0F0", "cal"], ["#F3A06F", "run"], ["#86CFA0", "chk"], ["#B7A7EC", "moon"], ["#F0CF72", "sheet"]]
const IC: Record<string, React.ReactNode> = {
    cal: (<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
    run: (<path d="M22 12h-4l-3 9L9 3l-3 9H2" />),
    chk: (<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="m8 12 3 3 5-6" /></>),
    moon: (<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />),
    sheet: (<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18" /></>),
    bell: (<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>),
    flame: (<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />),
}
const Svg = ({ n, s = 15, sw = 2 }: { n: string; s?: number; sw?: number }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{IC[n]}</svg>
)
const Check = () => (<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>)
const HM = [0, 1, 2, 3, 2, 3, 3, 1, 3, 2, 3, 3, 2, 3, 2, 3, 3, 1, 3, 3, 2, 3, 3, 2, 3, 3, 3, 2, 3, 2, 3, 3, 3, 2, 3, 3, 3, 3, 2, 3, 3, 3]
const LV = ["#EFEDE8", "#C9DCCD", "#86CFA0", "#3F7350"]

export default function MiniScene({ scene, style }: { scene: Scene; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const t = String(info?.activeLocale?.code || "").toLowerCase().startsWith("en") ? TX.en : TX.pl
    const box = React.useRef<HTMLDivElement>(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [run, setRun] = React.useState(0) // licznik odtworzeń
    const [on, setOn] = React.useState(isCanvas)
    const [reduced, setReduced] = React.useState(false)
    const [tick, setTick] = React.useState(0) // czas sceny w krokach 80 ms (liczniki, pisanie, kafelki)

    React.useEffect(() => {
        const r = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        setReduced(r)
        if (isCanvas || r) {
            setOn(true)
            setTick(999)
            return
        }
        const el = box.current
        if (!el) return
        const io = new IntersectionObserver((es) => {
            if (es[0].isIntersecting) {
                setRun((n) => (n === 0 ? 1 : n))
                io.disconnect()
            }
        }, { threshold: 0.6 })
        io.observe(el)
        // ponowne odtworzenie po najechaniu na kartę
        const card = (el.parentElement && el.parentElement.parentElement) || el
        const enter = () => setRun((n) => n + 1)
        card.addEventListener("mouseenter", enter)
        return () => { io.disconnect(); card.removeEventListener("mouseenter", enter) }
    }, [isCanvas])

    React.useEffect(() => {
        if (!run || reduced || isCanvas) return
        setOn(false)
        setTick(0)
        let id = 0
        const r1 = requestAnimationFrame(() => {
            id = requestAnimationFrame(() => setOn(true))
        })
        const iv = window.setInterval(() => setTick((x) => (x >= 120 ? x : x + 1)), 80)
        return () => { cancelAnimationFrame(r1); cancelAnimationFrame(id); clearInterval(iv) }
    }, [run, reduced, isCanvas])

    const cls = "ms" + (on ? " on" : "")
    let body: React.ReactNode = null

    if (scene === "one") {
        const spread = [-112, -56, 0, 56, 112]
        body = (
            <div className="ms-c">
                {APPS.map(([c, ic], i) => (
                    <span key={i} className="ms-app" style={{ background: c, transform: on ? "translate(0,0) scale(.2)" : `translate(${spread[i]}px, ${[-14, 10, -8, 12, -10][i]}px) rotate(${[-8, 6, -4, 7, -6][i]}deg)`, opacity: on ? 0 : 1, transitionDelay: `${i * 0.05}s` }}>
                        <Svg n={ic} />
                    </span>
                ))}
                <span className="ms-logo"><svg className="ms-mark" viewBox="0 0 131.964 27.5" width="160" shapeRendering="crispEdges" aria-label="rhytm" role="img" dangerouslySetInnerHTML={{ __html: LOGO }} /></span>
            </div>
        )
    } else if (scene === "now") {
        body = (
            <div className="ms-c">
                <div className="ms-card ms-now">
                    <div className="tag ms-mono"><i />{t.now}</div>
                    <h5>{t.run}</h5>
                    <p>{t.runMeta}</p>
                    <div className="ms-bar"><i /></div>
                    <div className="ms-row go"><span className="ms-cb go"><Check /></span><span>{t.t1}</span></div>
                    <div className="ms-row"><span className="ms-cb" /><span>{t.t2}</span></div>
                </div>
            </div>
        )
    } else if (scene === "routine") {
        const rows = [[t.h1, t.s1, "#86CFA0"], [t.h2, t.s2, "#F3A06F"], [t.h3, t.s3, "#8FB0F0"]]
        body = (
            <>
                {rows.map(([h, s, c], i) => (
                    <div key={i} className="ms-card ms-hab" style={{ top: 8 + i * 31, transitionDelay: `${0.1 + i * 0.15}s` }}>
                        <span className="sq" style={{ background: c }} />
                        {h}
                        <em>{s}</em>
                    </div>
                ))}
                <div className="ms-card ms-toast">
                    <span style={{ color: "#3F7350", display: "flex" }}><Svg n="bell" s={14} /></span>
                    <span><b>{t.remind}</b><span>{t.remindT}</span></span>
                </div>
            </>
        )
    } else if (scene === "progress") {
        const shown = Math.min(HM.length, Math.max(0, tick - 2))
        const streak = Math.min(21, Math.round(Math.max(0, tick - 6) * 0.9))
        body = (
            <div className="ms-c">
                <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div className="ms-streak">
                        <span style={{ color: "#C2410C", display: "flex", alignSelf: "center" }}><Svg n="flame" s={18} /></span>
                        <b>{streak}</b>
                        <span>{t.streak}</span>
                        <em className="ms-mono" style={{ color: "#A8A29E", fontStyle: "normal" }}>{t.week}</em>
                    </div>
                    <div className="ms-hm">
                        {HM.map((lv, i) => <i key={i} style={{ background: i < shown ? LV[lv] : LV[0], transform: i === shown - 1 && shown < HM.length ? "scale(1.25)" : "none" }} />)}
                    </div>
                </div>
            </div>
        )
    } else if (scene === "keys") {
        const pressed = (k: number) => tick >= 2 + k * 2 && tick < 9
        const chars = Math.max(0, Math.min(t.typed.length, tick - 9))
        body = (
            <div className="ms-c">
                <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div className="ms-keys">
                        {["Ctrl", "⇧", "K"].map((k, i) => <span key={k} className={"ms-key" + (pressed(i) ? " dn" : "")}>{k}</span>)}
                    </div>
                    <div className="ms-card ms-inp">
                        <span className="plus">+</span>
                        <span>{t.typed.slice(0, chars)}</span>
                        {chars < t.typed.length ? <i className="ms-caret" /> : null}
                        <span className={"ms-chip" + (chars >= t.typed.length ? " show" : "")}>{t.chip}</span>
                    </div>
                </div>
            </div>
        )
    } else {
        const calm = tick >= 10
        body = (
            <div className="ms-c">
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div className={"ms-sw " + (calm ? "calm" : "wig")}>
                        {["#8FB0F0", "#86CFA0", "#F3A06F", "#F0CF72", "#3F7350"].map((c) => <i key={c} style={{ background: c }} />)}
                    </div>
                    <div className="ms-card ms-tg">
                        <span className={"ms-sw2" + (calm ? " on2" : "")}><i /></span>
                        {t.reduce}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div ref={box} className={cls} style={style} aria-hidden="true">
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            {body}
        </div>
    )
}

MiniScene.displayName = "Mini Scene"
MiniScene.defaultProps = { scene: "now" }
addPropertyControls(MiniScene, {
    scene: {
        type: ControlType.Enum, title: "Scena",
        options: ["one", "now", "routine", "progress", "keys", "calm"],
        optionTitles: ["Jedno miejsce", "Teraz", "Rutyna", "Postęp", "Klawiatura", "Spokój"],
    },
})
