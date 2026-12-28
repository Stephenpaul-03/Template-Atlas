import { globSync } from 'node:fs'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { packageProject } from './package-project.mjs'

// Standalone portfolios also need their icons when opened offline.
const icons = await Promise.all(['light','dark'].map(async theme => {
  const svg = await readFile('src/assets/map-fold-'+theme+'.svg')
  return '<link rel="icon" type="image/svg+xml" media="(prefers-color-scheme: '+theme+')" href="data:image/svg+xml;base64,'+svg.toString('base64')+'">'
}))

for (const manifest of globSync('portfolio/*/listing.json')) {
  const {id, build: settings} = JSON.parse(await readFile(manifest, 'utf8'))
  const root = path.resolve(path.dirname(manifest))
  const source = path.resolve(root, settings.source)
  const dataPath = settings.content
  const entry = path.join(source, 'main.tsx')
  const result = await build({configFile:false, root, base:'./', publicDir:false,
    define:{'process.env.NODE_ENV':JSON.stringify('production')},
    resolve:{alias:{'@':source}},
    plugins:[{name:'editable-portfolio-content', enforce:'pre',
      resolveId(name){ if(name.endsWith('/' + dataPath)) return '\0atlas-content' },
      load(name){ if(name === '\0atlas-content') return 'export default JSON.parse(document.getElementById("portfolio-data").textContent)' }
    },react(),tailwind()],
    build:{write:false, lib:{entry, name:'Portfolio', formats:['iife']}}
  })
  const output = result[0].output
  const js = output.find(file => file.type === 'chunk').code
  const css = output.find(file => file.fileName.endsWith('.css')).source
  const data = JSON.parse(await readFile(path.join(source,'data',dataPath),'utf8'))
  async function embedImages(obj) {
    for (const [key,value] of Object.entries(obj)) {
      if (typeof value === 'string' && value.startsWith('/images/')) {
        obj[key] = 'data:image/svg+xml;base64,' + (await readFile(path.join(root,'public',value))).toString('base64')
      } else if (value && typeof value === 'object') await embedImages(value)
    }
  }
  await embedImages(data)
  if (data.contact?.resume) data.contact.resume.href = ''
  if (data.site?.resume) data.site.resume = ''
  const document = await readFile(path.join(root, 'index.html'),'utf8')
  const license = await readFile(path.join(root,'LICENSE'),'utf8')
  const themeScript = await readFile('src/theme-first-paint.js','utf8')
  const projectHtml = document.replace('<head>', () => '<head><script>'+themeScript+'</script>').replace(/<link\b[^>]*>|<noscript>\s*<\/noscript>/gs,'')
    .replace('</head>', () => icons.join('')+'</head>')
  const html = projectHtml.replace('</head>', () => '<style>'+css+'</style></head>')
    .replace(/<script type="module"[^>]*><\/script>/, () =>
      '<script type="application/json" id="portfolio-data">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>\n<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
  const out = path.resolve('public/portfolios',id)
  await mkdir(out,{recursive:true})
  await writeFile(path.join(out,'index.html'),html)
  await writeFile(path.join(out,'LICENSE.txt'),license)
  for (const font of settings.fonts ?? []) {
    await writeFile(path.join(out,'LICENSE.txt'), '\n'+await readFile('node_modules/@fontsource-variable/'+font+'/LICENSE','utf8'), {flag:'a'})
  }
  await packageProject({ id, root, settings, out, projectHtml })
}
