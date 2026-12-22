import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Menu, Plus, X } from 'lucide-react'
import { email, questions, sections, services } from './content'
import { useStudioMotion } from './motion'
import './App.css'

function Header({ start }: { start: () => void }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  return <header className="wrap flex items-center justify-between" onKeyDown={e => {
    if (open && e.key === 'Escape') { setOpen(false); toggle.current?.focus() }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
    <a href="#home" aria-label="ICS home" onClick={() => setOpen(false)}><img className="logo" src="/ics.png" alt="ICS"/></a>
    <button className="toggle md:hidden" aria-label="Toggle navigation" aria-controls="nav" aria-expanded={open} ref={toggle} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    <nav id="nav" className={open ? 'open' : ''}>{sections.map(item =>
      <a key={item} href={'#'+item.toLowerCase()} onClick={() => setOpen(false)}>{item}</a>)}</nav>
    <button className="pill talk" onClick={() => { setOpen(false); start() }}>Let’s talk <ArrowUpRight size={19}/></button>
  </header>
}

function Art({ index }: { index: number }) {
  return <span aria-hidden="true" className={'art art'+index}/>
}

function Hero({ start }: { start: () => void }) {
  return <>
    <section className="hero">
      <div className="scene" aria-hidden="true">
        {services.map(([name],i) => <div className="float" key={name}><Art index={i}/></div>)}
        <svg className="draw loop" viewBox="0 0 140 80">
          <path pathLength="1" d="M5 7C8 56 80 82 76 41C72 4 8 64 123 61M106 47L126 61L109 75"/>
        </svg>
        <svg className="draw sparks" viewBox="0 0 70 65">
          <path pathLength="1" d="M6 33L14 6M24 40L53 15M35 56L64 51"/>
        </svg>
      </div>
      <div className="relative">
        <div className="intro eyebrow">Creative Media Studio</div>
        <h1><span className="intro block">We build brands</span>
          <span className="intro block">people <em>remember.</em></span></h1>
        <p className="intro">From content production and video editing to graphic design and social media, we bring your brand’s story to life.</p>
        <div className="intro actions flex items-center justify-center">
          <button className="pill primary" onClick={start}>Start a project <span><ArrowUpRight size={22}/></span></button>
          <a href="#services" className="pill secondary">Our services <ArrowDown size={18}/></a>
        </div>
      </div>
    </section>
    <div className="ticker" aria-hidden="true">{[0,1,2,3].map(n =>
      <div key={n}>{services.map(([name]) => <span key={name}>{name}</span>)}</div>)}</div>
  </>
}

function Details({items, heading, id}: {items: string[][], heading: string, id: string}) {
  const [active,setActive] = useState(id === 'services' ? 0 : -1)
  return <section className="wrap section" id={id}>
    <h2 className="reveal">{heading}</h2>
    <div>{items.map(([name,copy,tags],i) => {
      const expanded = active === i
      return <div className="row reveal" key={name}>
        <h3><button aria-expanded={expanded} aria-controls={id+i} onClick={()=>setActive(expanded ? -1 : i)}>
          {tags && <small>0{i+1}</small>}{name}<Plus/>
        </button></h3>
        <div className="answer" id={id+i} aria-hidden={!expanded}><div>
          <p>{copy}</p>{tags && <strong>{tags}</strong>}
        </div></div>
      </div>
    })}</div>
  </section>
}

function App() {
  useStudioMotion()
  const dialog = useRef<HTMLDialogElement>(null)
  const start = () => dialog.current?.showModal()
  return <div id="home">
    <Header start={start}/>
    <main>
      <Hero start={start}/>
      <Details id="services" items={services} heading="Our services"/>
      <section id="about">
        <div className="wrap reveal">
          <span>About ICS</span>
          <h2>One studio, from the first idea to the final post.</h2>
          <p>We’re a team of producers, editors, designers and social media managers. We work from one brief so your launch film, feed and day-to-day posts all feel like you.</p>
        </div>
      </section>
      <Details id="faq" heading="FAQs" items={questions}/>
    </main>
    <footer><div className="wrap">
      <button onClick={start}>Start a project <ArrowUpRight/></button>
      <div className="flex justify-between items-center"><a href={'mailto:'+email}>{email}</a><a href="#home" aria-label="Back to top"><ArrowUp/></a></div>
    </div></footer>
    <dialog ref={dialog} aria-labelledby="title" data-lenis-prevent onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <form onSubmit={e=>{
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const body = data.get('brief')+'\n\n'+data.get('name')+'\n'+data.get('email')
        window.location.href = 'mailto:'+email+'?subject='+encodeURIComponent('Project enquiry — '+data.get('service'))+'&body='+encodeURIComponent(body)
      }}>
        <button type="button" className="close" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button>
        <h2 id="title">Start a project</h2>
        <label>Name<input name="name" autoComplete="name" required/></label>
        <label>Email<input name="email" type="email" autoComplete="email" required/></label>
        <label>What do you need?<select name="service">{services.map(([name])=><option key={name}>{name}</option>)}<option>Multiple services</option></select></label>
        <label>Project brief<textarea name="brief" maxLength={800} required/></label>
        <button className="pill talk">Open email draft <ArrowUpRight size={18}/></button>
        <p>Send from your email app or write to <a href={'mailto:'+email}>{email}</a></p>
      </form>
    </dialog>
  </div>
}

export default App
