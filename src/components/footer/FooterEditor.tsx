import { useEffect, useRef, useState } from 'react'
import { footerConfig, footerLimits, footerOptions, sanitizeFooter, type FooterConfig } from '../../config/sections/footer.config'
import { footerGroup, footerLink } from '../../data/footer'
import { CreativeFooter } from './CreativeFooter'
import { readDraft, storageKey } from './draft'
import './editor.css'

const labels: Record<string,string> = {
  visible:'Visibility', colors:'Colours', content:'Content & links', href:'Destination', cta:'Call to action',
  ctaLabel:'Arrow label', logo:'Logo', order:'Section order', artworkLogo:'Banner logo URL',
  wordmark:'Banner text override', linkGap:'Link spacing', newTab:'Open in new tab', open:'Expanded by default',
}
const title = (key:string) => labels[key] ?? key.replace(/([A-Z])/g,' $1').replace(/^./, c=>c.toUpperCase())

type Row = { id:string; title?:string; label?:string }
function createRow(key:string) {
  const id = crypto.randomUUID()
  if (key === 'groups') return footerGroup(id,'New group',[])
  const link = footerLink(id,'New link','')
  return key === 'socials' ? {...link, platform:'', icon:'', newTab:true} : link
}

type Props = { name:string; value:unknown; change:(next:unknown)=>void }
function Field({name,value,change}:Props) {
  const label = title(name)
  if (Array.isArray(value)) {
    const rows:Row[] = value
    return <details><summary>{label} ({rows.length})</summary>
      {rows.map((item,i)=>{
        const update = (next:unknown) => change(rows.map((r,j)=>i===j ? next : r))
        const move = (index:number) => {
          const next = rows.slice()
          next.splice(index,0,...next.splice(i,1))
          change(next)
        }
        return <details key={item.id}><summary>{item.title || item.label || title(item.id)}</summary>
          <Fields data={item} change={update}/>
          <div className="fe-tools">
            <button disabled={!i} onClick={()=>move(i-1)}>Up</button>
            <button disabled={i===rows.length-1} onClick={()=>move(i+1)}>Down</button>
            {name!=='shapes' && <>
              <button disabled={rows.length>=80} onClick={()=>change([...rows,{...item,id:crypto.randomUUID()}])}>Duplicate</button>
              <button onClick={()=>change(rows.filter(r=>r.id!==item.id))}>Remove</button>
            </>}
          </div>
        </details>
      })}
      {name!=='shapes' && <button disabled={rows.length>=80} onClick={()=>change([...rows,createRow(name)])}>+ Add {name==='groups'?'group':'link'}</button>}
    </details>
  }
  if (value && typeof value==='object') return <details><summary>{label}</summary><Fields data={value} change={change}/></details>
  const range=footerLimits[name]
  const options=footerOptions[name]
  return <label>{label}
    {typeof value==='boolean' ? <input type="checkbox" checked={value} onChange={e=>change(e.target.checked)}/> :
      typeof value==='number' ? <input type="number" min={range[0]} max={range[1]} step="any" value={Number.isNaN(value)?'':value}
        onChange={e=>change(e.target.valueAsNumber)}/> :
      options ? <select value={String(value)} onChange={e=>change(e.target.value)}>{options.map(s=><option key={s}>{s}</option>)}</select> :
      <input type={/^#[a-f0-9]{6}$/i.test(String(value))?'color':'text'} value={String(value)} maxLength={500}
        onChange={e=>change(e.target.value)}/>}
  </label>
}

function Fields({data,change}:{data:object;change:Props['change']}) {
  return Object.entries(data).filter(([key])=>key!=='id').map(([key,v])=>
    <Field key={key} name={key} value={v} change={next=>change({...data,[key]:next})}/>)
}

function Preview() {
  const [draft,setDraft]=useState<FooterConfig>()
  useEffect(()=>{
    const receive=(e:MessageEvent)=>{
      if(e.origin===location.origin && e.source===parent && e.data?.type==='ics-preview') setDraft(sanitizeFooter(e.data.config))
    }
    window.addEventListener('message',receive)
    parent.postMessage({type:'ics-ready'},location.origin)
    return ()=>window.removeEventListener('message',receive)
  },[])
  if(!draft) return null
  if(!draft.visible.footer) return <p className="fe-hidden">Footer hidden</p>
  return <div onClickCapture={e=>{if((e.target as HTMLElement).closest('a')) e.preventDefault()}}>
    <CreativeFooter config={draft}/>
  </div>
}

function Workspace() {
  const [draft,setDraft] = useState(readDraft)
  const [status,setStatus] = useState('Only in this browser')
  const [mobile,setMobile] = useState(()=>innerWidth<800)
  const [view,setView] = useState(false)
  const [width,setWidth] = useState(0)
  const frame = useRef<HTMLIFrameElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width))
    observer.observe(stage.current!)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    const send=()=>frame.current?.contentWindow?.postMessage({type:'ics-preview',config:draft},location.origin)
    const ready=(event:MessageEvent)=>{
      if(event.origin===location.origin && event.source===frame.current?.contentWindow && event.data?.type==='ics-ready') send()
    }
    window.addEventListener('message',ready)
    send()
    return ()=>window.removeEventListener('message',ready)
  },[draft])
  function save(){
    try {
      const config=sanitizeFooter(draft)
      localStorage.setItem(storageKey,JSON.stringify(config))
      setDraft(config)
      setStatus('Saved locally')
    } catch { setStatus('Save failed. Check browser storage.') }
  }
  const size=mobile?390:1280
  const scale=Math.min(1,width/size)
  return <div className="fe" data-view={view}>
    <div className="fe-head">
      <h1>Footer editor</h1>
      <span role="status">{status}</span>
      <button className="fe-toggle" onClick={()=>setView(!view)}>{view?'Edit':'Preview'}</button>
      <button className="fe-save" onClick={save}>Save locally</button>
    </div>
    <aside>
      <p>Use section IDs like #contact or full URLs. Empty or invalid links stay hidden. Leave logo URLs blank to use ICS artwork.</p>
      <Fields data={draft} change={next=>{setDraft(next as FooterConfig);setStatus('Unsaved changes')}}/>
      <button onClick={()=>{setDraft(footerConfig);setStatus('Defaults loaded · unsaved')}}>Restore defaults</button>
      <button onClick={()=>{setDraft(readDraft());setStatus('Draft reloaded')}}>Discard changes</button>
    </aside>
    <div className="fe-preview">
      <div className="fe-tools">
        <button aria-pressed={!mobile} onClick={()=>setMobile(false)}>Desktop</button>
        <button aria-pressed={mobile} onClick={()=>setMobile(true)}>Mobile</button>
        <a href="/#footer" target="_blank" rel="noopener">View saved ↗</a>
      </div>
      <div className="fe-stage" ref={stage}>
        <iframe ref={frame} title="Footer preview" src="/?footer-editor=preview"
          style={{width:size, height:scale?100/scale+'%':'100%',transform:'scale('+scale+')'}}/>
      </div>
    </div>
  </div>
}

export default function FooterEditor(){
  return new URLSearchParams(location.search).get('footer-editor')==='preview' ? <Preview/> : <Workspace/>
}
