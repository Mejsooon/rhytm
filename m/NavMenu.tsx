import * as React from "react"
import { addPropertyControls, ControlType, useLocaleInfo } from "framer"

/**
 * NavMenu — proste linki nagłówka (Funkcje · Dla kogo · Cennik · FAQ).
 *
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */

const CSS = `
.nm{display:flex;align-items:center;gap:2px;font-family:Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.nm-t{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;height:34px;padding:0 12px;border-radius:4px;font:500 14px/1 Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:-.005em;color:#3F3F46;text-decoration:none;font-feature-settings:"cv11","cv03","cv04";transition:background .2s,color .2s}
.nm-t:hover{color:#18181B;background:rgba(24,24,27,.05)}
.nm-t.cur{color:#18181B}
.nm-t:focus-visible{outline:2px solid #3F7350;outline-offset:2px}
`

const LINKS: { t: [string, string]; href: string }[] = [
    { t: ["Funkcje", "Features"], href: "/#funkcje" },
    { t: ["Dla kogo", "Who it’s for"], href: "/#dla-kogo" },
    { t: ["Cennik", "Pricing"], href: "/cennik" },
    { t: ["FAQ", "FAQ"], href: "/#faq" },
]

export default function NavMenu({ style }: { appUrl?: string; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const loc = info?.activeLocale
    const en = !!loc && /^en/i.test(String(loc.code || loc.id || ""))
    const L = en ? 1 : 0
    const pre = loc?.slug ? "/" + loc.slug : ""
    const [path, setPath] = React.useState("")
    React.useEffect(() => {
        setPath(typeof location !== "undefined" ? location.pathname.replace(/\/$/, "") : "")
    }, [])
    return (
        <div className="nm" style={style}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            {LINKS.map((l) => (
                <a key={l.href} className={"nm-t" + (l.href === "/cennik" && /\/cennik$/.test(path) ? " cur" : "")} href={pre + l.href}>
                    {l.t[L]}
                </a>
            ))}
        </div>
    )
}

NavMenu.displayName = "Nav Menu"
NavMenu.defaultProps = { appUrl: "https://rhytm-delta.vercel.app/" }
addPropertyControls(NavMenu, {
    appUrl: { type: ControlType.String, title: "Link do aplikacji" },
})
