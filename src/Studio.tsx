import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ChevronDown, Download, Eye, Pencil, Settings2, X } from 'lucide-react'
import { personalize, readContent, renderSite, type Changes, type Design } from './designs'
import { attachEditor, fieldsOf, type Field } from './inline-editor'
import { downloadSite } from './download'
import { DockHandle } from './DockHandle'
import { revealOnEntry } from './reveal'
import './Studio.css'

const nice = (path:string) => path.split('.').map(part => /^\d+$/.test(part) ? Number(part)+1 : part.replace(/([a-z])([A-Z])/g,'$1 $2')).join(' › ')

export function Studio({design,root,editing}:{design:Design;root:string;editing:boolean}) {
  const folder = root+'portfolios/'+design.id+'/'
  const storage = 'atlas-draft-v1-'+design.id
  const [html,setHtml] = useState('')
  const [retry,setRetry] = useState(0)
  const [error,setError] = useState('')
  const [changes,setChanges] = useState<Changes>(() => {
    try { return JSON.parse(localStorage.getItem(storage) || '{}') || {} } catch { return {} }
  })
  const [status,setStatus] = useState('')
  const [busy,setBusy] = useState(false)
  const [collapsed,setCollapsed] = useState(false)
  const [fieldPath,setFieldPath] = useState('')
  const [draft,setDraft] = useState('')
  const [doc,setDoc] = useState<Document|null>(null)
  const [preview,setPreview] = useState('')
  const frame = useRef<HTMLIFrameElement>(null)
  const finish = useRef<((save:boolean)=>void)|null>(null)
  const changesRef = useRef(changes)

  useEffect(()=>{
    const controller = new AbortController()
    fetch(folder+'index.html',{signal:controller.signal}).then(async response=>{
      if (!response.ok) throw Error()
      const source = await response.text()
      readContent(source)
      setHtml(source)
      setError('')
    }).catch(()=>{if (!controller.signal.aborted) setError('The template could not load.')})
    return ()=>controller.abort()
  },[folder,retry])

  const defaults = useMemo(()=>html ? readContent(html) : null,[html])
  const content = useMemo(()=>defaults ? personalize(defaults,changes) : null,[defaults,changes])
  const fields = useMemo(()=>content ? fieldsOf(content) : [],[content])
  const field = fields.find(f=>f.path===fieldPath)

  useEffect(()=>{
    if (!defaults) return
    const initial = personalize(defaults,changesRef.current)
    const url = URL.createObjectURL(new Blob([renderSite(html,initial)],{type:'text/html;charset=utf-8'}))
    setPreview(url)
    return ()=>URL.revokeObjectURL(url)
  },[html,defaults])

  useEffect(()=>{
    doc?.dispatchEvent(new CustomEvent('atlas:content-change',{detail:changes}))
  },[doc,changes])

  const change = useCallback((path:string,value:string)=>{
    const next = {...changesRef.current,[path]:value}
    changesRef.current = next
    setChanges(next)
    try {
      localStorage.setItem(storage,JSON.stringify(next))
      setStatus('Draft saved on this device.')
    } catch { setStatus('Device storage is full. Download your ZIP before leaving.') }
  },[storage])

  function openField(item:Field) {
    setFieldPath(item.path)
    setDraft(item.value)
  }

  useEffect(()=>{
    if (!editing || !doc) return
    const detach = attachEditor(doc,fields,({field,element,rect})=>{
      finish.current?.(true)
      if (field.kind !== 'text') { openField(field); return }
      setFieldPath('')
      const win = doc.defaultView!
      const style = win.getComputedStyle(element)
      const input = doc.createElement('textarea')
      input.setAttribute('aria-label','Edit '+nice(field.path))
      input.value = field.value
      const width = Math.min(win.innerWidth-16,Math.max(110,rect.width+14))
      Object.assign(input.style,{
        position:'fixed',zIndex:'2147483647',boxSizing:'border-box',margin:'0',padding:'2px 5px',
        left:Math.max(8,Math.min(rect.left-5,win.innerWidth-width-8))+'px',
        top:Math.max(4,Math.min(rect.top-3,win.innerHeight-52))+'px',
        width:width+'px',minHeight:'36px',maxHeight:'60vh',resize:'none',borderRadius:'3px',
        fontFamily:style.fontFamily,fontWeight:style.fontWeight,fontSize:style.fontSize,
        fontStyle:style.fontStyle,lineHeight:style.lineHeight,letterSpacing:style.letterSpacing,
        background:'#fffef8',color:'#172e27',border:'2px solid #347d63',outline:'none',
      })
      doc.body.append(input)
      const resize = ()=>{ input.style.height='auto';input.style.height=(input.scrollHeight+6)+'px' }
      resize()
      input.addEventListener('input',resize)
      const close = (save:boolean)=>{
        if (!input.isConnected) return
        const value=input.value
        input.removeEventListener('blur',commit)
        finish.current=null
        input.remove()
        if (save && value!==field.value) change(field.path,value)
      }
      const commit = ()=>close(true)
      input.addEventListener('blur',commit)
      input.addEventListener('keydown',event=>{
        event.stopPropagation()
        if (event.isComposing) return
        if (event.key==='Escape' || (event.key==='Enter' && !event.shiftKey)) {
          event.preventDefault()
          close(event.key!=='Escape')
        }
      })
      finish.current=close
      input.focus({preventScroll:true})
      input.select()
    })
    return ()=>{detach();finish.current?.(true)}
  },[doc,editing,fields,change])

  async function download() {
    if (!defaults) return
    finish.current?.(true)
    setBusy(true)
    try {
      await downloadSite(design,html,personalize(defaults,changesRef.current),folder)
      setStatus('ZIP downloaded with your website, React project, and publishing guides.')
    } catch { setStatus('Download failed. Please try again.') }
    finally { setBusy(false) }
  }

  async function upload(file:File,item:Field) {
    const valid = item.kind==='pdf' ? file.type==='application/pdf' : ['image/png','image/jpeg','image/webp'].includes(file.type)
    if (!valid || file.size>8*1024*1024) {setStatus('Choose a supported file smaller than 8 MB.');return}
    const reader = new FileReader()
    reader.onload=()=>{change(item.path,String(reader.result));setFieldPath('')}
    reader.onerror=()=>setStatus('Could not read that file. Please try again.')
    reader.readAsDataURL(file)
  }

  return <main className="portfolio-window">
    {preview && <iframe ref={frame} title={design.title+' live preview'} src={preview} onLoad={()=>{
      const next = frame.current?.contentDocument
      setDoc(next || null)
    }}/>}
    {!preview && <div className="window-loading" role="status">{error || 'Opening '+design.title+'…'} {error && <button onClick={()=>setRetry(n=>n+1)}>Try again</button>}</div>}
    <div className="window-tools">
      {editing && field && !collapsed && <section ref={revealOnEntry} className="field-card" aria-label="Edit site detail">
        <header><strong>Site details</strong><button aria-label="Close site details" onClick={()=>setFieldPath('')}><X size={16}/></button></header>
        <label>Choose a detail<select value={field.path} onChange={e=>openField(fields.find(f=>f.path===e.target.value)!)}>{fields.map(f=><option key={f.path} value={f.path}>{nice(f.path)}</option>)}</select></label>
        {field.kind==='text'?<><textarea aria-label="Detail value" rows={3} value={draft} onChange={e=>setDraft(e.target.value)}/><button className="tool-primary" onClick={()=>{change(field.path,draft);setFieldPath('')}}>Apply change</button></>:
          <><label>{field.kind==='pdf'?'Upload résumé (PDF)':'Choose a picture'}<input type="file" accept={field.kind==='pdf'?'application/pdf':'image/jpeg,image/png,image/webp'} onChange={e=>{if(e.target.files?.[0])void upload(e.target.files[0],field)}}/></label>{field.value && <button onClick={()=>{change(field.path,'');setFieldPath('')}}>Remove file</button>}</>}
      </section>}
      {editing && !collapsed && <p ref={revealOnEntry} className="edit-hint">Double-click text to edit. On a touch screen, tap once.</p>}
      {!!status && !collapsed && <p ref={revealOnEntry} className="tool-status" role="status">{status}</p>}
      <nav ref={revealOnEntry} className="tool-dock" aria-label="Portfolio controls">
        <DockHandle/>
        {collapsed?<button onClick={()=>setCollapsed(false)} aria-label="Show portfolio controls"><Settings2 size={17}/></button>:<>
          <a href={root+'templates/'} aria-label="Back to collection" title="Back to collection"><ArrowLeft size={17}/></a>
          <b>{design.title}</b>
          {editing?<><a href={'#preview/'+design.id} aria-label="Preview"><Eye size={16}/>Preview</a>
            <button title="Edit site details, links and files" aria-label="Site details" onClick={()=>fieldPath?setFieldPath(''):openField(fields[0])} disabled={!fields.length}><Settings2 size={17}/></button>
            <button className="tool-primary" onClick={download} disabled={!content || busy}><Download size={15}/>{busy?'Packing…':'Download ZIP'}</button></>:
            <a className="tool-primary" href={'#edit/'+design.id}><Pencil size={15}/>Make it mine</a>}
          <button title="Hide controls" aria-label="Hide controls" onClick={()=>setCollapsed(true)}><ChevronDown size={16}/></button>
        </>}
      </nav>
    </div>
  </main>
}

