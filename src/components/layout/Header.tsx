import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { assets } from '../../assets'
import { site } from '../../config/site'
import { destinations, socialProfiles } from '../../config/navigation'
import { gsap } from '../../animation/studio'
import { useStudioMotion } from '../../hooks/useStudioMotion'
import type { GlobalThemeSettings, NavigationMenu } from '../../types/cms'
import { ButtonLink } from '../ui/Button'
import { Container } from './Layout'
import './Header.css'

interface NavLinkItem {
  id: string
  label: string
  href: string
  targetType: 'anchor' | 'route' | 'external' | 'modal'
  openInNewTab?: boolean
}

type Navigate = (event: MouseEvent<HTMLAnchorElement>, item: NavLinkItem) => void

export interface HeaderProps {
  menu?: NavigationMenu
  theme?: GlobalThemeSettings
}

function animateHeader(root: HTMLElement, compact: boolean) {
  gsap.from(root.querySelectorAll('[data-enter]'), {
    opacity: 0,
    y: compact ? -4 : -8,
    duration: compact ? 0.3 : 0.45,
    stagger: compact ? 0.015 : 0.04,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  })
}

function buildDefaultNavItems(): NavLinkItem[] {
  return destinations.map((name) => ({
    id: `nav-${name.toLowerCase()}`,
    label: name,
    href: `#${name.toLowerCase() === 'approach' ? 'process' : name.toLowerCase()}`,
    targetType: 'anchor',
    openInNewTab: false,
  }))
}

function Brand({
  studioName,
  logoUrl,
  navigate,
}: {
  studioName: string
  logoUrl: string
  navigate: Navigate
}) {
  return (
    <a
      className="ics-logo"
      href="#home"
      aria-label={`${studioName} home`}
      onClick={(e) =>
        navigate(e, {
          id: 'home',
          label: 'Home',
          href: '#home',
          targetType: 'anchor',
        })
      }
    >
      <img src={logoUrl} width="420" height="219" alt={studioName} />
    </a>
  )
}

function CreateLink({
  ctaLabel,
  ctaHref,
  navigate,
}: {
  ctaLabel: string
  ctaHref: string
  navigate: Navigate
}) {
  return (
    <ButtonLink
      className="ics-create"
      href={ctaHref}
      onClick={(e) =>
        navigate(e, {
          id: 'cta',
          label: 'Contact',
          href: ctaHref,
          targetType: ctaHref.startsWith('#') ? 'anchor' : 'external',
        })
      }
    >
      {ctaLabel}{' '}
      <span>
        <ArrowUpRight size={20} aria-hidden="true" />
      </span>
    </ButtonLink>
  )
}

function Links({
  items,
  active,
  navigate,
  mobile = false,
}: {
  items: NavLinkItem[]
  active: string
  navigate: Navigate
  mobile?: boolean
}) {
  return (
    <nav className={mobile ? 'ics-list' : 'ics-links'} aria-label="Main">
      {items.map((item, index) => (
        <a
          key={item.id}
          aria-label={item.label}
          href={item.href}
          target={item.openInNewTab ? '_blank' : undefined}
          rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
          data-enter={mobile ? undefined : ''}
          aria-current={active === item.label ? 'location' : undefined}
          onClick={(e) => navigate(e, item)}
        >
          {mobile && <small aria-hidden="true">0{index + 1}</small>}
          <span>
            <b>{item.label}</b>
          </span>
        </a>
      ))}
    </nav>
  )
}

export function Header({ menu, theme }: HeaderProps) {
  const header = useStudioMotion(animateHeader)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('Home')
  const [notice, setNotice] = useState('')
  const timer = useRef<number | undefined>(undefined)

  const navItems: NavLinkItem[] = menu
    ? menu.items
        .filter((i) => i.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((i) => ({
          id: i.id,
          label: i.label,
          href: i.href,
          targetType: i.targetType,
          openInNewTab: i.openInNewTab,
        }))
    : buildDefaultNavItems()

  const studioName = theme?.studioName || site.name
  const logoUrl = theme?.logoLight?.url || assets.brand.logo
  const contactEmail = theme?.contactEmail ?? site.contactEmail
  const ctaLabel = menu?.ctaLabel || 'Let’s Create'
  const ctaHref =
    menu?.ctaTarget?.href ||
    (contactEmail ? `mailto:${contactEmail}` : '#contact')
  const activeSocials = theme
    ? theme.socialProfiles.filter((s) => s.enabled && s.href)
    : socialProfiles

  useEffect(() => {
    const bar = header.current!
    const desktop = matchMedia('(min-width: 56rem)')
    const anchorItems = navItems.filter((item) => item.href.startsWith('#') && item.href !== '#home')
    const pageOrder = [...anchorItems].sort((a, b) => {
      const first = document.getElementById(a.href.slice(1))
      const second = document.getElementById(b.href.slice(1))
      if (!first || !second) return 0
      return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    })

    function update() {
      bar.toggleAttribute('data-scrolled', window.scrollY > 12)
      const threshold = bar.offsetHeight + 12
      let current = navItems[0]?.label || 'Home'
      for (const item of pageOrder) {
        const section = document.getElementById(item.href.slice(1))
        if (section && section.getBoundingClientRect().top <= threshold) current = item.label
      }
      if (
        window.scrollY > 0 &&
        window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2 &&
        document.getElementById('contact')
      ) {
        current = 'Contact'
      }
      setActive(current)
    }

    function resize() {
      if (desktop.matches && dialog.current?.open) dialog.current.close()
      update()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', resize)
      window.clearTimeout(timer.current)
    }
  }, [header, navItems])

  async function closeMenu() {
    const panel = dialog.current
    if (!panel?.open || closing.current) return
    closing.current = true
    setOpen(false)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const exit = panel.animate(
        [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 0 100% 0)' }],
        { duration: 320, easing: 'cubic-bezier(.65,0,.35,1)' },
      )
      await exit.finished.catch(() => {})
    }
    panel.close()
    closing.current = false
  }

  const navigate: Navigate = async (event, item) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (
      event.currentTarget.protocol === 'mailto:' ||
      item.openInNewTab ||
      (item.href && !item.href.startsWith('#'))
    ) {
      void closeMenu()
      return
    }
    event.preventDefault()
    event.stopPropagation()
    if (closing.current) return
    window.clearTimeout(timer.current)
    setNotice('')
    await closeMenu()
    const id = item.href.startsWith('#') ? item.href.slice(1) : item.label.toLowerCase()
    const target = document.getElementById(id)
    if (!target) {
      setNotice(`${item.label} is coming soon.`)
      timer.current = window.setTimeout(() => setNotice(''), 2800)
      return
    }
    if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`)
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth'
    if (id === 'home') window.scrollTo({ top: 0, behavior })
    else target.scrollIntoView({ behavior })
    if (id === 'home') {
      header.current?.querySelector<HTMLAnchorElement>('.ics-logo')?.focus({ preventScroll: true })
      return
    }
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1
    target.focus({ preventScroll: true })
  }

  return (
    <>
      <header ref={header} className="ics-header">
        <Container className="ics-bar">
          <div data-enter="">
            <Brand studioName={studioName} logoUrl={logoUrl} navigate={navigate} />
          </div>
          <Links items={navItems} active={active} navigate={navigate} />
          <div data-enter="" className="ics-magnet">
            <CreateLink ctaLabel={ctaLabel} ctaHref={ctaHref} navigate={navigate} />
          </div>
          <button
            data-enter=""
            className="ics-toggle"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="ics-menu"
            aria-haspopup="dialog"
            onClick={() => {
              setNotice('')
              dialog.current?.showModal()
              closeButton.current?.focus({ preventScroll: true })
              dialog.current?.scrollTo(0, 0)
              setOpen(true)
            }}
          >
            <span />
          </button>
        </Container>
      </header>
      <dialog
        ref={dialog}
        id="ics-menu"
        className="ics-menu"
        data-lenis-prevent=""
        aria-label="Site navigation"
        data-visible={open}
        onCancel={(e) => {
          e.preventDefault()
          void closeMenu()
        }}
        onClose={() => setOpen(false)}
      >
        <Container className="ics-sheet">
          <div className="ics-bar">
            <Brand studioName={studioName} logoUrl={logoUrl} navigate={navigate} />
            <button
              className="ics-toggle"
              aria-label="Close menu"
              ref={closeButton}
              onClick={() => void closeMenu()}
            >
              <span />
            </button>
          </div>
          <Links items={navItems} mobile active={active} navigate={navigate} />
          <div className="ics-actions">
            <CreateLink ctaLabel={ctaLabel} ctaHref={ctaHref} navigate={navigate} />
            {activeSocials.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void closeMenu()}
              >
                {label}
              </a>
            ))}
          </div>
        </Container>
      </dialog>
      <div className="ics-notice" role="status">
        {notice}
      </div>
    </>
  )
}
