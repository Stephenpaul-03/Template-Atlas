import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, House, FolderOpen, Search, SearchX } from 'lucide-react'
import '@fontsource-variable/dm-sans'
import { ThemeProvider } from './components/theme-provider'
import { ModeToggle } from './components/mode-toggle'
import { designs } from './designs'
import lineups from './portfolio-lineups.json'
import { Studio } from './Studio'
import { revealOnEntry } from './reveal'
import { GuideArt } from './GuideArt'
import './App.css'
import './Landing.css'
import './Showcase.css'
import mapLight from './assets/map-fold-light.svg'
import mapDark from './assets/map-fold-dark.svg'
import coast from './assets/footer-coast.jpg'
import nightCoast from './assets/footer-coast-night.jpg'

function MapFold({size}:{size:number}) {
  return <span className="map-fold" style={{width:size,height:size}} aria-hidden="true">
    <img src={mapLight} alt="" width={size} height={size}/>
    <img src={mapDark} alt="" width={size} height={size}/>
  </span>
}

function PortfolioImage({root,id,alt,lazy=false}:{root:string;id:string;alt:string;lazy?:boolean}){
  return <span className="portfolio-image">
    {['light','dark'].map(theme=>{
      const suffix=theme==='dark'?'-dark':''
      const base=root+'previews/'+id
      return <picture key={theme} className={theme==='dark'?'night-preview':undefined}>
        <source media="(max-width: 700px)" srcSet={base+'-mobile'+suffix+'.jpg'} width={390} height={664}/>
        <img loading={lazy?'lazy':'eager'} src={base+suffix+'.jpg'} alt={theme==='dark'?'':alt} width={1320} height={790}/>
      </picture>
    })}
  </span>
}

function resolveLineup(ids:string[]) {
  return [...new Set(ids)].flatMap(id=>designs.find(design=>design.id===id) ?? [])
}
const heroDesigns=resolveLineup(lineups.hero)
const homepageDesigns=resolveLineup(lineups.homepage).slice(0,4)

function PortfolioShowcase({root}:{root:string}) {
  const count=heroDesigns.length
  const [stack,setStack]=useState({front:0,back:count>1 ? 1 : null,direction:0})
  const design=heroDesigns[stack.front]
  const sheets=stack.back===null ? [stack.front] : [stack.back,stack.front]
  function move(direction:number) {
    setStack(current=>({
      front:(current.front+direction+count)%count,
      back:current.front,
      direction,
    }))
  }

  return <section className="showcase" aria-labelledby="showcase-title">
    <div className="showcase-copy">
      <h1 ref={revealOnEntry} id="showcase-title">A portfolio <br/>that feels <br/><em>like you.</em></h1>
      <p ref={revealOnEntry}>Choose a design, add your story, and take your finished website with you.</p>
      <a ref={revealOnEntry} className="showcase-browse" href={root+'templates/'}>Browse the collection <ArrowRight size={17}/></a>
    </div>
    {design ? <div className="feature" role="region" aria-roledescription="carousel" aria-label="Portfolio showcase">
      <a ref={revealOnEntry} className="feature-stage" href={'#preview/'+design.id} aria-label={'Preview '+design.title}>
        <span className="feature-stack" data-turn={stack.direction}>
          {sheets.map(index=>{
            const sheet=heroDesigns[index]
            const front=index===stack.front
            return <span key={sheet.id} className={'feature-sheet '+(front?'sheet-front':'sheet-back')} aria-hidden={!front}>
              <PortfolioImage root={root} id={sheet.id} alt={front ? sheet.title+' homepage' : ''}/>
            </span>
          })}
        </span>
        <span className="feature-open">Open preview <ArrowUpRight size={15}/></span>
      </a>
      <div className="feature-footer">
        <div ref={revealOnEntry} className="feature-name" aria-live="polite" aria-atomic="true"><span>{design.mood}</span><h2>{design.title}</h2></div>
        {count>1 && <div ref={revealOnEntry} className="feature-controls">
          <span aria-label={'Portfolio '+(stack.front+1)+' of '+count}>{String(stack.front+1).padStart(2,'0')} / {String(count).padStart(2,'0')}</span>
          <button type="button" aria-label="Previous portfolio" onClick={()=>move(-1)}><ArrowLeft size={18}/></button>
          <button type="button" aria-label="Next portfolio" onClick={()=>move(1)}><ArrowRight size={18}/></button>
        </div>}
      </div>
    </div> : <div ref={revealOnEntry} className="empty-collection">
      <span className="empty-symbol"><FolderOpen size={30}/></span>
      <h2>{designs.length?'Explore the collection':'No portfolios yet'}</h2>
      <p>{designs.length?'Find a design in the full collection.':'Portfolio previews will appear here as designs are added.'}</p>
    </div>}
  </section>
}

function App({isLibrary}:{isLibrary:boolean}){
  const root=isLibrary?'../':'./'
  const collectionURL=root+'templates/'
  const guideURL=isLibrary?root+'#guide':'#guide'
  const [route,setRoute]=useState(location.hash)
  const [query,setQuery]=useState('')
  const searchInput=useRef<HTMLInputElement>(null)
  function navigate(event:MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    if (event.currentTarget.pathname!==location.pathname) return
    event.preventDefault()
    const hash=event.currentTarget.hash
    if (location.hash!==hash) {
      history.pushState(null,'',hash)
      setRoute(hash)
    }
    document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'})
  }
  useEffect(()=>{const onHash=()=>setRoute(location.hash);window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[])
  const [view,id]=route.slice(1).split('/')
  const selected=['preview','edit'].includes(view)?designs.find(d=>d.id===id):undefined
  useEffect(()=>{
    document.title=selected?selected.title+' · Template Atlas':isLibrary?'Portfolio collection · Template Atlas':'Template Atlas'
    if(['collection','guide','maker'].includes(view))document.getElementById(view)?.scrollIntoView()
    else window.scrollTo(0,0)
  },[view,selected,isLibrary])
  const visible=isLibrary ? designs.filter(d=>(d.title+' '+d.mood+' '+d.description+' Portfolio').toLowerCase().includes(query.trim().toLowerCase())) : homepageDesigns
  return <ThemeProvider>{!selected && <header className="mast"><div className="wrap mast-inner">
    <a ref={revealOnEntry} className="brand" href={root}><MapFold size={32}/><b>Template <span className="brand-accent">Atlas</span></b></a>
    <nav aria-label="Main navigation">
      <a ref={revealOnEntry} href={root} aria-current={!isLibrary && view!=='guide'?'page':undefined} title="Home"><House size={16}/><span>Home</span></a>
      <a ref={revealOnEntry} href={collectionURL} aria-current={isLibrary?'page':undefined}><FolderOpen size={16}/><span>Collection</span></a>
      <a ref={revealOnEntry} href={guideURL} onClick={navigate} aria-current={!isLibrary && view==='guide'?'location':undefined}><BookOpen size={16}/><span>How it works</span></a>
      <span ref={revealOnEntry} className="mode-control"><ModeToggle/></span>
    </nav>
  </div></header>}
  {selected?<Studio key={selected.id} design={selected} root={root} editing={view==='edit'}/>:<><main className="wrap landing">
    {!isLibrary && <PortfolioShowcase root={root}/>}
    {(isLibrary || homepageDesigns.length>0) && <section id="collection" className="collection">
      <div className="collection-bar">
        {isLibrary ? <h1 ref={revealOnEntry}>Portfolio collection<span>.</span></h1> : <h2 ref={revealOnEntry}>Featured portfolios<span>.</span></h2>}
        {isLibrary ? designs.length>0 && <label ref={revealOnEntry} className="search"><Search size={17}/><input ref={searchInput} type="search" aria-label="Search templates" placeholder="Search templates" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          : <a ref={revealOnEntry} className="view-collection" href={collectionURL}>View all portfolios <ArrowRight size={16}/></a>}
      </div>
      <div className="shelf-folders">
        {visible.map(design=>(
          <a ref={revealOnEntry} key={design.id} className={'sample-folder folder-'+design.id} href={'#preview/'+design.id} aria-label={'Preview '+design.title}>
            <div className="folder-tab"><MapFold size={16}/>{design.title}</div>
            <div className="folder-face">
              <div className="folder-print"><PortfolioImage lazy root={root} id={design.id} alt={design.title+' homepage'}/></div>
              <div className="folder-caption"><span>{design.mood}</span><span>Open preview <ArrowUpRight size={17}/></span></div>
            </div>
          </a>
        ))}
      </div>
    {!visible.length && <div ref={revealOnEntry} className="empty-collection"><span className="empty-symbol"><SearchX size={30}/></span><h3 role="status">{query.trim()?'No matching templates':'The collection is empty'}</h3>
      <p>{query.trim()?'Try a different name or style.':'New portfolios will appear here when they are added.'}</p>{query.trim() && <button onClick={()=>{setQuery('');searchInput.current?.focus()}}>Clear search <ArrowRight size={15}/></button>}</div>}</section>}
    {!isLibrary && <section id="guide" className="guide"><h2 ref={revealOnEntry}>How it works</h2><ol><li ref={revealOnEntry}><GuideArt step="choose"/><strong>Find your fit</strong>Open a template and explore the full portfolio.</li><li ref={revealOnEntry}><GuideArt step="edit"/><strong>Make it yours</strong>Choose “Make it mine” and double-click the text you want to change.</li><li ref={revealOnEntry}><GuideArt step="publish"/><strong>Take it online</strong>Download your ZIP. Follow the publishing guide yourself or use the included AI prompt.</li></ol><a ref={revealOnEntry} href={collectionURL}>Browse templates <ArrowRight size={16}/></a></section>}
  </main>
  <footer className="atlas-footer">
    <div className="coast-artwork" aria-hidden="true">
    <div className="coast-scene coast-day"><img className="footer-coast" src={coast} alt="" width={2172} height={724} loading="lazy"/></div>
    <div className="coast-scene coast-night"><img className="footer-coast" src={nightCoast} alt="" width={2172} height={724} loading="lazy"/></div>
    </div>
    <div className="wrap footer-inner">
      <section id="maker" className="footer-maker" aria-labelledby="maker-heading">
        <h2 ref={revealOnEntry} id="maker-heading">Who am I?</h2>
        <p ref={revealOnEntry} className="maker-name">I&rsquo;m Stephen Paul.</p>
        <p ref={revealOnEntry} className="maker-story">I built Template Atlas for friends who wanted a place to show their work. Choose a design, make it yours, and take the whole site with you.</p>
      </section>
      <nav aria-label="Footer" className="footer-columns">
        <div ref={revealOnEntry}><h2>Template Atlas</h2><a href={collectionURL}>All portfolios</a><a href={guideURL} onClick={navigate}>How it works</a></div>
        <div ref={revealOnEntry}><h2>On GitHub</h2><a href="https://github.com/Stephenpaul-03">My profile <ArrowUpRight size={13}/></a><a href="https://github.com/Stephenpaul-03/Template-Atlas">Project source <ArrowUpRight size={13}/></a></div>
        <div ref={revealOnEntry}><h2>Legal</h2>
          <a href="https://stephenpaul-03.github.io/Zero/pages/template-atlas/privacy-policy/">Privacy Policy</a>
          <a href="https://stephenpaul-03.github.io/Zero/pages/template-atlas/terms-and-conditions/">Terms and Conditions</a>
          <a href="https://stephenpaul-03.github.io/Zero/pages/template-atlas/data-handling/">Data Handling</a>
        </div>
      </nav>
    </div>
    <div className="wrap footer-baseline"><small ref={revealOnEntry}>&copy; {new Date().getFullYear()} Stephen Paul</small><a ref={revealOnEntry} href="#">Back to top &uarr;</a></div>
  </footer></>}</ThemeProvider>
}
export default App





