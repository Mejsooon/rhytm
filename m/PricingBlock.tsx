import * as React from "react"
import { addPropertyControls, ControlType, useLocaleInfo } from "framer"

/**
 * PricingBlock — cennik rhytm w stylu strony: karta Pro z przełącznikiem
 * Miesięcznie / Rocznie, linie włosowe, etykiety mono, pod spodem karta Free
 * i karta płatności rocznej, a na dole siatka zapewnień. Teksty PL i EN zależą od języka strony.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1136
 */
const T = {
    pl: {
        pro: "Pro", monthly: "Miesięcznie", yearly: "Rocznie", free2: "2 miesiące gratis",
        proDesc: "Dla tych, którym trzy moduły to za mało i którzy chcą funkcji AI w aplikacji.",
        perMonth: "/ mies.", perYear: "/ rok", billedM: "Płatność co miesiąc", billedY: "Płatność raz w roku · ok. 15,83 zł / mies.",
        cta: "Wybierz Pro", ctaNote: "Plan zmienisz w Ustawieniach → Plan i płatności.",
        h1n: "Bez limitu", h1t: "modułów", h1s: "Subskrypcje, Budżet, Książki, Projekty, Kursy i więcej.",
        h2n: "Kredyty AI", h2t: "w planie", h2s: "Pula kredytów na funkcje AI w aplikacji.",
        feats: ["Wszystko z planu Free", "Kredyty na funkcje AI w aplikacji", "Nielimitowane moduły", "Synchronizacja sportu z Garmin (wkrótce)", "Kalendarz z blokami i zadaniami", "Nawyki, sen i sport ze statystykami"],
        compare: "Porównaj plany szczegółowo", compareSub: "Wszystkie funkcje Free i Pro w jednej tabeli.",
        freeT: "Free — 0 zł na zawsze", freeD: "Kalendarz, nawyki i sen, sport, sejf haseł i 3 moduły do wyboru. Bez karty płatniczej.", freeCta: "Zacznij za darmo",
        yearT: "Płatność roczna", yearD1: "Pro za ", yearHl: "190 zł", yearD2: " za cały rok — dwa miesiące wychodzą gratis.", yearCta: "Wybierz rocznie",
        trust: [
            ["lock", "Hasła szyfrowane", "Sejf haseł szyfrujesz w przeglądarce hasłem głównym. Bez niego nikt go nie odczyta."],
            ["device", "Przeglądarka i telefon", "Działa na komputerze i na telefonie — dodasz Rhytm do ekranu głównego."],
            ["card", "Free bez karty", "Plan Free nie wymaga karty płatniczej i nie ma limitu czasu."],
            ["settings", "Zmiana planu w minutę", "Plan zmieniasz w aplikacji: Ustawienia → Plan i płatności."],
        ],
    },
    en: {
        pro: "Pro", monthly: "Monthly", yearly: "Yearly", free2: "2 months free",
        proDesc: "For people who need more than three modules and want AI features in the app.",
        perMonth: "/ mo.", perYear: "/ yr", billedM: "Billed monthly", billedY: "Billed yearly · about 15.83 zł / mo.",
        cta: "Choose Pro", ctaNote: "Change your plan in Settings → Plan & billing.",
        h1n: "Unlimited", h1t: "modules", h1s: "Subscriptions, Budget, Books, Projects, Courses and more.",
        h2n: "AI credits", h2t: "included", h2s: "A pool of credits for the AI features in the app.",
        feats: ["Everything in Free", "Credits for in-app AI features", "Unlimited modules", "Garmin sport sync (coming soon)", "Calendar with blocks and tasks", "Habits, sleep and sport with stats"],
        compare: "Compare plans in detail", compareSub: "Every Free and Pro feature in one table.",
        freeT: "Free — 0 zł forever", freeD: "Calendar, habits and sleep, sport, password vault and 3 modules of your choice. No credit card.", freeCta: "Start for free",
        yearT: "Yearly billing", yearD1: "Pro for ", yearHl: "190 zł", yearD2: " for the whole year — two months come free.", yearCta: "Choose yearly",
        trust: [
            ["lock", "Encrypted passwords", "Your vault is encrypted in the browser with your master password. Nobody can read it without it."],
            ["device", "Browser and phone", "Works on your computer and phone — add Rhytm to your home screen."],
            ["card", "Free, no card", "The Free plan needs no credit card and never expires."],
            ["settings", "Switch plans in a minute", "Change your plan in the app: Settings → Plan & billing."],
        ],
    },
}

const ICON: Record<string, React.ReactNode> = {
    lock: (<><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>),
    device: (<><rect x="2" y="4" width="14" height="11" rx="2" /><rect x="17" y="8" width="5" height="12" rx="1.5" /><path d="M6 19h6" /></>),
    card: (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>),
    settings: (<><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></>),
    chev: (<path d="m9 18 6-6-6-6" />),
    table: (<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M9 10v10" /></>),
}
const Ic = ({ n, s = 16 }: { n: string; s?: number }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>{ICON[n]}</svg>
)

const CSS = `
.pb{--ink:#18181B;--ink2:#3F3F46;--muted:#71717A;--sage:#3F7350;--forest:#1D3527;--line:#ECEAE4;--mono:'Geist Mono',ui-monospace,monospace;--sans:'DM Sans',Inter,sans-serif;position:relative;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.pb *{box-sizing:border-box}
.pb-card{position:relative;z-index:1;background:#fff;border:1px solid var(--line);border-radius:4px;overflow:hidden}
.pb-top{display:grid;grid-template-columns:400px 1fr}
.pb-l{padding:32px;border-right:1px solid var(--line);background:#fff}
.pb-r{padding:32px 36px 30px;background:#FCFCFB;background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:16px 16px}
.pb-eye{display:block;margin-bottom:14px;font:400 11px/1 var(--mono);letter-spacing:.08em;color:#A8A29E;text-transform:uppercase}
.pb-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.pb-name{font:600 24px/1 var(--sans);letter-spacing:-.03em}
.pb-tog{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--line);border-radius:4px;background:#F6F5F1}
.pb-tog button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:2px;font:500 12px/1 var(--mono);letter-spacing:.02em;color:#57534E;white-space:nowrap}
.pb-tog button[aria-pressed="true"]{background:#fff;color:var(--ink);box-shadow:0 0 0 1px var(--line)}
.pb-tog button:focus-visible{outline:2px solid var(--sage);outline-offset:2px}
.pb-free2{font:500 10.5px/1 var(--mono);padding:3px 5px;border-radius:2px;background:#E3F1E7;color:#2F5239}
.pb-desc{margin:16px 0 0;font:400 15px/1.5 Inter,sans-serif;color:var(--ink2)}
.pb-price{display:flex;align-items:baseline;gap:10px;margin-top:26px;padding-top:22px;border-top:1px dashed var(--line)}
.pb-amt{font:600 64px/1 var(--sans);letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.pb-amt{display:inline-block;min-width:3.2ch;transform-origin:left bottom}
.pb-amt[data-pulse]{animation:pbPop .7s cubic-bezier(.2,.7,.1,1)}
@keyframes pbPop{0%{transform:scale(.96);filter:blur(1px)}55%{transform:scale(1.03);filter:blur(0)}100%{transform:scale(1)}}
.pb-swap{animation:pbIn .45s cubic-bezier(.2,.7,.1,1)}
@keyframes pbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.pb-amt[data-pulse],.pb-swap{animation:none}}
.pb-per{font:400 13px/1 var(--mono);color:var(--muted)}
.pb-billed{margin:10px 0 0;font:400 12px/1.4 var(--mono);color:var(--muted)}
.pb-cta{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:24px;height:48px;border-radius:4px;background:var(--forest);color:#fff;font:600 15px/1 Inter,sans-serif;text-decoration:none;transition:background .2s}
.pb-cta:hover{background:#2E4A38}
.pb-cta:focus-visible{outline:2px solid var(--sage);outline-offset:3px}
.pb-note{margin:12px 0 0;text-align:center;font:400 12px/1.4 var(--mono);color:var(--muted)}
.pb-hl{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line);border-radius:4px;background:#fff}
.pb-hl>div{padding:18px 20px}
.pb-hl>div+div{border-left:1px solid var(--line)}
.pb-hl b{font:600 24px/1 var(--sans);letter-spacing:-.03em;color:var(--ink)}
.pb-hl span{font:400 12px/1 var(--mono);margin-left:8px;color:var(--muted)}
.pb-hl p{margin:10px 0 0;font:400 13px/1.45 Inter,sans-serif;color:var(--muted)}
.pb-feats{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;margin:14px 0 0;padding:0;list-style:none}
.pb-feats li{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px dashed var(--line);font:400 14.5px/1.35 Inter,sans-serif;color:var(--ink)}
.pb-feats li::before{content:"+";font:400 12px/1 var(--mono);color:var(--sage);flex:none}
.pb-bar{display:flex;align-items:center;gap:12px;padding:16px 32px;border-top:1px solid var(--line);background:#fff;color:var(--ink);text-decoration:none;transition:background .2s}
.pb-bar:hover{background:#F6F5F1}
.pb-bar b{font:600 15px/1 Inter,sans-serif}
.pb-bar span{font:400 12px/1 var(--mono);color:var(--muted)}
.pb-bar i{margin-left:auto;color:var(--muted);display:flex}
.pb-low{display:grid;grid-template-columns:1fr 1fr;margin-top:16px;position:relative;z-index:1;border:1px solid var(--line);border-radius:4px;overflow:hidden}
.pb-free{position:relative;overflow:hidden;padding:30px 32px;background:var(--forest);color:#fff}
.pb-year{padding:30px 32px;background:#fff;border-left:1px solid var(--line)}
.pb-low .pb-eye{color:#86CFA0;opacity:.85}
.pb-year .pb-eye{color:#A8A29E;opacity:1}
.pb-low h3{margin:0;font:600 24px/1.1 var(--sans);letter-spacing:-.03em}
.pb-low p{margin:12px 0 0;font:400 15px/1.5 Inter,sans-serif;max-width:440px}
.pb-free p{color:rgba(255,255,255,.72)}
.pb-year p{color:var(--ink2)}
.pb-year mark{background:#E3F1E7;color:#2F5239;padding:1px 5px;border-radius:2px;font-weight:600}
.pb-link{display:inline-flex;align-items:center;gap:8px;margin-top:22px;height:40px;padding:0 14px;border-radius:4px;font:600 14px/1 Inter,sans-serif;text-decoration:none;transition:background .2s}
.pb-free .pb-link{color:var(--forest);background:#fff}
.pb-free .pb-link:hover{background:#E3F1E7}
.pb-year .pb-link{color:var(--ink);border:1px solid #D4D4D8;background:#fff}
.pb-year .pb-link:hover{background:#F4F4F2}
.pb-btn{cursor:pointer}
.pb-btn:focus-visible,.pb-link:focus-visible{outline:2px solid var(--sage);outline-offset:3px}
.pb-cells{position:absolute;right:24px;bottom:24px;display:grid;grid-template-columns:repeat(3,14px);gap:4px}
.pb-cells i{width:14px;height:14px;border-radius:3px}
.pb-trust{display:grid;grid-template-columns:repeat(4,1fr);margin-top:56px;border-top:1px solid var(--line);border-left:1px solid var(--line)}
.pb-trust div{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:18px 20px;background:#fff}
.pb-trust small{display:block;font:400 10.5px/1 var(--mono);letter-spacing:.08em;color:#A8A29E}
.pb-trust h4{margin:12px 0 0;display:flex;align-items:center;gap:8px;font:600 15px/1.3 Inter,sans-serif;color:var(--ink)}
.pb-trust h4 svg{color:var(--sage)}
.pb-trust p{margin:8px 0 0;font:400 13.5px/1.5 Inter,sans-serif;color:var(--muted)}
@container pb (max-width: 900px){.pb-top{grid-template-columns:1fr}.pb-l{border-right:0;border-bottom:1px solid var(--line)}.pb-r{padding:28px 32px}.pb-trust{grid-template-columns:1fr 1fr}}
@container pb (max-width: 600px){.pb-row{flex-wrap:wrap}.pb-l,.pb-r{padding:24px 20px}.pb-hl,.pb-feats,.pb-low,.pb-trust{grid-template-columns:1fr}.pb-hl>div+div{border-left:0;border-top:1px solid var(--line)}.pb-year{border-left:0;border-top:1px solid var(--line)}.pb-bar{padding:16px 20px}.pb-bar span{display:none}.pb-free,.pb-year{padding:26px 22px}.pb-amt{font-size:52px}}
`

// liczba płynnie „dojeżdża” do nowej wartości (ease-out), z lekkim podbiciem skali na końcu
function useCountTo(target: number, ms = 700) {
    const [v, setV] = React.useState(target)
    const from = React.useRef(target)
    React.useEffect(() => {
        const reduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const start = from.current
        if (reduced || start === target) {
            from.current = target
            setV(target)
            return
        }
        let raf = 0
        const t0 = performance.now()
        const tick = (now: number) => {
            const k = Math.min(1, (now - t0) / ms)
            const e = 1 - Math.pow(1 - k, 4)
            const cur = start + (target - start) * e
            from.current = cur
            setV(cur)
            if (k < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [target, ms])
    return v
}

export default function PricingBlock({ appUrl, compareUrl, style }: { appUrl: string; compareUrl: string; bands?: boolean; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const code = String(info?.activeLocale?.code || "pl")
    const t = code.toLowerCase().startsWith("en") ? T.en : T.pl
    const [yearly, setYearly] = React.useState(false)
    const price = useCountTo(yearly ? 190 : 19)
    const [pulse, setPulse] = React.useState(0)
    React.useEffect(() => setPulse((p) => p + 1), [yearly])
    return (
        <div className="pb" style={{ ...style, width: "100%", containerType: "inline-size", containerName: "pb" } as any}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="pb-card">
                <div className="pb-top">
                    <div className="pb-l">
                        <span className="pb-eye">:: Plan</span>
                        <div className="pb-row">
                            <span className="pb-name">{t.pro}</span>
                            <div className="pb-tog" role="group" aria-label={t.monthly + " / " + t.yearly}>
                                <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>{t.monthly}</button>
                                <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
                                    {t.yearly} <span className="pb-free2">{t.free2}</span>
                                </button>
                            </div>
                        </div>
                        <p className="pb-desc">{t.proDesc}</p>
                        <div className="pb-price" aria-live="polite">
                            <span className="pb-amt" key={"a" + pulse} data-pulse={pulse > 1 ? "1" : undefined}>{Math.round(price)} zł</span>
                            <span className="pb-per pb-swap" key={"p" + pulse}>{yearly ? t.perYear : t.perMonth}</span>
                        </div>
                        <p className="pb-billed pb-swap" key={"b" + pulse}>{yearly ? t.billedY : t.billedM}</p>
                        <a className="pb-cta" href={appUrl}>{t.cta} <Ic n="chev" s={16} /></a>
                        <p className="pb-note">{t.ctaNote}</p>
                    </div>
                    <div className="pb-r">
                        <div className="pb-hl">
                            <div><b>{t.h1n}</b><span>{t.h1t}</span><p>{t.h1s}</p></div>
                            <div><b>{t.h2n}</b><span>{t.h2t}</span><p>{t.h2s}</p></div>
                        </div>
                        <ul className="pb-feats">{t.feats.map((f) => <li key={f}>{f}</li>)}</ul>
                    </div>
                </div>
                <a className="pb-bar" href={compareUrl}>
                    <Ic n="table" s={18} /> <b>{t.compare}</b> <span>{t.compareSub}</span> <i><Ic n="chev" s={16} /></i>
                </a>
            </div>
            <div className="pb-low">
                <div className="pb-free">
                    <span className="pb-eye">:: Free</span>
                    <h3>{t.freeT}</h3>
                    <p>{t.freeD}</p>
                    <a className="pb-link" href={appUrl}>{t.freeCta} <Ic n="chev" s={15} /></a>
                    <div className="pb-cells" aria-hidden="true">
                        {["#33503F", "#33503F", "#F3A06F", "#33503F", "#FAFAF8", "#86CFA0", "#FAFAF8", "#86CFA0", "#BFE6CB"].map((c, i) => <i key={i} style={{ background: c }} />)}
                    </div>
                </div>
                <div className="pb-year">
                    <span className="pb-eye">:: −2 mies.</span>
                    <h3>{t.yearT}</h3>
                    <p>{t.yearD1}<mark>{t.yearHl}</mark>{t.yearD2}</p>
                    <button type="button" className="pb-link pb-btn" onClick={() => setYearly(true)}>{t.yearCta} <Ic n="chev" s={15} /></button>
                </div>
            </div>
            <div className="pb-trust">
                {t.trust.map(([ic, h, p], i) => (
                    <div key={h}><small>0{i + 1}</small><h4><Ic n={ic} s={16} />{h}</h4><p>{p}</p></div>
                ))}
            </div>
        </div>
    )
}

PricingBlock.displayName = "Pricing Block"
PricingBlock.defaultProps = { appUrl: "https://rhytm-delta.vercel.app/", compareUrl: "/cennik" }
addPropertyControls(PricingBlock, {
    appUrl: { type: ControlType.String, title: "Link do aplikacji" },
    compareUrl: { type: ControlType.String, title: "Link do porównania" },
})
