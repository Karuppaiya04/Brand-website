import { useCallback, useEffect, useId, useMemo, useState, type CSSProperties, type MouseEvent } from 'react'
import { ArrowUp, ArrowUpRight, Plus } from 'lucide-react'
import whiteLogo from '../../assets/brand/ics-white.webp'
import { footerConfig, safeFooterUrl, sanitizeFooter, type FooterConfig, type FooterGroup } from '../../config/sections/footer.config'
import { footerLink, type FooterLink } from '../../data/footer'
import { useStudioMotion } from '../../hooks/useStudioMotion'
import { footerMotion } from './footerMotion'
import './footer.css'

function styles(config: FooterConfig) {
  const vars: Record<string, string | number> = {}
  for (const [key, value] of Object.entries(config.colors)) vars['--ft-' + key] = value
  for (const [prefix, layout] of [['d', config.desktop], ['m', config.mobile]] as const) {
    for (const [key, value] of Object.entries(layout)) {
      if (typeof value === 'number') vars['--ft-' + prefix + key] = value + (key === 'artworkWidth' ? '%' : 'px')
      else if (typeof value === 'string') vars['--ft-' + prefix + key] = value
    }
  }
  config.mobile.order.split(',').forEach((block,i) => { vars['--ft-order-' + block] = i })
  const a = config.animation
  vars['--ft-speed'] = a.speed + 's'
  vars['--ft-float'] = a.float + 'px'
  vars['--ft-tilt'] = a.rotation + 'deg'
  return vars as CSSProperties
}

function Logo({ src, mobile, alt }: { src: string; mobile: string; alt: string }) {
  return <picture>
    {mobile && <source media="(max-width: 767px)" srcSet={mobile} />}
    <img alt={alt} src={src || whiteLogo} width="1260" height="660" loading="lazy"
      onError={e => {
        const image = e.currentTarget
        if (image.dataset.fallback) return
        image.dataset.fallback = 'true'
        image.parentElement?.querySelector('source')?.removeAttribute('srcset')
        image.src = whiteLogo
      }} />
  </picture>
}

const sections = [
  'home',
  'work',
  'services',
  'process',
  'about',
  'about-us',
  'testimonials',
  'faq',
  'contact',
  'showreel',
  'results-impact',
]
function available(href: string) {
  return href && (!href.startsWith('#') || sections.includes(href.slice(1)) || document.getElementById(href.slice(1)))
}
function valid(link: FooterLink) { return link.enabled && link.label && available(link.href) }
const external = (newTab: boolean) => newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}

function follow(event: MouseEvent<HTMLAnchorElement>, service?: string) {
  const hash = event.currentTarget.hash
  if (!event.currentTarget.getAttribute('href')?.startsWith('#') || event.currentTarget.target ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const section = document.getElementById(hash.slice(1))
  if (!section) return
  event.preventDefault()
  event.stopPropagation()
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  if (location.hash !== hash) history.pushState(null, '', hash)
  if (hash === '#home') {
    window.scrollTo({ top: 0, behavior })
    document.querySelector<HTMLElement>('header .ics-logo')?.focus({ preventScroll: true })
    return
  }
  section.scrollIntoView({ behavior, block: 'start' })
  if (hash === '#services' && service) {
    const match = Array.from(section.querySelectorAll<HTMLElement>('.svc-card')).find(card =>
      card.querySelector('.svc-title')?.textContent?.toLowerCase() === service.toLowerCase().replace('designing', 'design'))
    if (match) {
      match.scrollIntoView({ block: 'center', inline: 'center', behavior })
      match.querySelector('button')?.focus({ preventScroll: true })
      return
    }
  }
  if (!section.hasAttribute('tabindex')) section.tabIndex = -1
  section.focus({ preventScroll: true })
}

function Link({ item }: { item: FooterLink }) {
  return <a className="ft-link" href={item.href} {...external(item.newTab)} onClick={e => follow(e, item.label)}>
    <span>{item.label}</span>
  </a>
}

function Group({ group, collapse }: { group: FooterGroup; collapse: boolean }) {
  const [open, setOpen] = useState(group.open)
  const id = useId()
  return <nav aria-label={group.title} className="ft-column ft-group" data-wide={group.fullMobile}
    data-fold={collapse && group.accordion} data-open={open}
    style={{ '--weight': group.width } as CSSProperties}>
    <h3><span>{group.title}</span>
      <button aria-controls={id} aria-expanded={open} onClick={() => setOpen(!open)}>
        {group.title}<Plus aria-hidden="true" size={19} />
      </button>
    </h3>
    <div className="ft-fold" id={id}><div>{group.links.filter(valid).map(item => <Link key={item.id} item={item} />)}</div></div>
  </nav>
}

function Contact({ config }: { config: FooterConfig }) {
  const { content, visible, animation } = config
  const info = content.contact
  const number = info.phone.replace(/[ ()-]/g, '')
  const links = [
    footerLink('email', info.email, safeFooterUrl('mailto:' + info.email)),
    footerLink('phone', info.phone, safeFooterUrl('tel:' + number)),
    footerLink('whatsapp', 'WhatsApp', /^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(info.whatsapp) ? safeFooterUrl(info.whatsapp) : ''),
    ...info.links,
  ].filter(valid)
  const socials = content.socials.filter(s => valid(s) && /^https?:/.test(s.href))
  const showInfo = visible.contact && (links.length || info.address || info.hours)
  if (!showInfo && !(visible.socials && socials.length)) return null
  return <div className="ft-column ft-contact">
    {info.title && <h3>{info.title}</h3>}
    {showInfo && <>
      {links.map(item => <Link key={item.id} item={item} />)}
      {info.address && <address>{info.address}</address>}
      {info.hours && <p>{info.hours}</p>}
    </>}
    {visible.socials && socials.length > 0 && <div className="ft-social">
      {socials.map(s => <a key={s.id} href={s.href} aria-label={s.label} title={s.label}
        data-magnet={animation.magneticSocial || undefined} {...external(s.newTab)}>
        {s.icon ? <img src={s.icon} alt="" /> : (s.platform || s.label).slice(0, 2)}
      </a>)}
    </div>}
  </div>
}

function Artwork({ config }: { config: FooterConfig }) {
  const { content: c, animation: a } = config
  return <div className="ft-art" data-gradient={a.gradient} data-float={a.geometric}
    data-desktop={config.desktop.shapes} data-mobile={config.mobile.shapes}>
    {config.shapes.filter(s => s.enabled).map(s =>
      <div key={s.id} className="ft-shape" aria-hidden="true" data-shape={s.id}
        style={{ left: s.x + '%', top: s.y + '%', width: s.size + '%', rotate: s.angle + 'deg', color: s.color }}>
        <i />
      </div>)}
    {config.visible.logo && <div className="ft-mark">
      {c.wordmark ? <svg viewBox="0 0 600 240" role="img" aria-label={c.wordmark}>
        <text x="300" y="120" dominantBaseline="central" textAnchor="middle" fill="currentColor"
          fontSize={Math.min(218, 820 / c.wordmark.length)}>{c.wordmark}</text>
      </svg> : <Logo src={c.artworkLogo || c.logo} mobile={c.mobileArtworkLogo || c.mobileLogo} alt={c.logoAlt || c.agency} />}
    </div>}
  </div>
}

export function CreativeFooter({ config = footerConfig }: { config?: FooterConfig }) {
  const settings = useMemo(() => sanitizeFooter(config), [config])
  const { content: c, visible: v, animation: a } = settings
  const ref = useStudioMotion(useCallback((root: HTMLElement, compact: boolean) =>
    footerMotion(root, compact, a), [a]))
  const [year] = useState(() => new Date().getFullYear())
  useEffect(() => {
    const main = document.getElementById('main')
    const header = document.querySelector('.ics-header')
    if (!v.footer || !main || !header) return
    // Give the final CTA room once the main sections leave the viewport.
    const observer = new IntersectionObserver(([entry]) => {
      header.toggleAttribute('data-at-footer', !entry.isIntersecting)
    }, { rootMargin: '-48px 0px 0px' })
    observer.observe(main)
    return () => {
      observer.disconnect()
      header.removeAttribute('data-at-footer')
    }
  }, [v.footer])
  if (!v.footer) return null
  const groups = v.navigation ? c.groups.filter(g => g.enabled && g.title && g.links.some(valid)) : []

  const legal = c.legal.filter(valid)
  const cols = Math.min(settings.desktop.columns, groups.length + Number(v.introduction) + Number(v.contact || v.socials))
  return <footer id="footer" className="ics-footer" ref={ref} style={styles(settings)} data-hover={a.hover}
    data-mobile-motion={a.mobile} data-single={settings.mobile.columns === 1}>
    <div className="ft-wrap">
      {v.cta && <div className="ft-cta">
        <h2>
          {v.heading && <span className="ft-intro-line">{c.heading}</span>}
          {v.highlight && <span className="ft-intro-line highlight">{c.highlight}</span>}
        </h2>
        {v.button && available(c.destination) && (
          <a
            href={c.destination}
            className="ft-talk"
            aria-label={c.ctaLabel || c.heading}
            data-magnet={a.magneticCTA || undefined}
            onClick={e => follow(e)}
          >
            {c.ctaLabel && <span className="ft-talk-label">{c.ctaLabel}</span>}
            <span className="ft-talk-arrow" aria-hidden="true">
              <ArrowUpRight />
            </span>
          </a>
        )}
      </div>}
      <div className="ft-grid" style={{ '--cols': Math.max(cols, 1) } as CSSProperties}>
        {v.introduction && <div className="ft-column ft-intro">
          <Logo src={c.logo} mobile={c.mobileLogo} alt={c.logoAlt || c.agency} />
          {c.description && <p>{c.description}</p>}
        </div>}
        {groups.map(g => <Group key={g.id + String(g.open)} group={g} collapse={settings.mobile.accordion} />)}
        <Contact config={settings} />
      </div>
      {v.artwork && <Artwork config={settings} />}
      {v.legal && <div className="ft-legal">
        <small>{c.copyright.replaceAll('{year}', String(year)).replaceAll('{agency}', c.agency)}</small>
        {legal.length > 0 && <nav aria-label="Legal">{legal.map(item => <Link key={item.id} item={item} />)}</nav>}
        {v.back && <a className="ft-back" data-motion={a.back} href="#home" onClick={e => follow(e)}>
          {c.backLabel}<ArrowUp size={18} aria-hidden="true" />
        </a>}
      </div>}
    </div>
  </footer>
}


