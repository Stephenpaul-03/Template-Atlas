import { globSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { strToU8, zipSync } from 'fflate'

export async function packageProject({ id, root, settings, out, projectHtml }) {
  const folder = 'portfolio/' + id
  const source = path.posix.join(folder, settings.source)
  const contentPath = path.posix.join(source, 'data', settings.content)
  const files = {}
  const inputs = globSync('**/*', {
    cwd: root, withFileTypes: true, exclude: ['node_modules', 'dist', '.git'],
  })
  for (const entry of inputs) {
    if (!entry.isFile()) continue
    const absolute = path.join(entry.parentPath, entry.name)
    const name = path.relative(root, absolute).split(path.sep).join('/')
    if (!/\.(?:[cm]?[jt]sx?|json|css|html|svg|png|jpe?g|webp|avif|ico|woff2?|pdf)$/i.test(name)) continue
    files[folder + '/' + name] = await readFile(absolute)
  }
  files[folder + '/index.html'] = strToU8(projectHtml)
  for (const file of ['portfolio/mount-portfolio.ts', 'src/components/theme-provider.tsx', 'src/components/theme-transition.css', 'LICENSE']) {
    files[file] = await readFile(file)
  }
  files[folder + '/LICENSE'] = await readFile(path.join(root, 'LICENSE'))
  files[folder + '/public/LICENSE.txt'] = await readFile(path.join(out, 'LICENSE.txt'))

  const lock = JSON.parse(await readFile('package-lock.json', 'utf8'))
  lock.name = lock.packages[''].name = id + '-portfolio'
  const json = value => strToU8(JSON.stringify(value, null, 2) + '\n')
  files['package-lock.json'] = json(lock)
  files['package.json'] = json({
    ...lock.packages[''], private: true, type: 'module',
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
  })
  files['tsconfig.json'] = json({
    compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx',
      resolveJsonModule: true, allowImportingTsExtensions: true, noEmit: true, skipLibCheck: true,
      paths: { '@/*': ['./' + source + '/*'] }, types: ['vite/client'] },
    include: ['portfolio', 'src'],
  })
  files['vite.config.js'] = strToU8(`import { realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const here = relative => resolve(realpathSync.native(process.cwd()), relative)

export default defineConfig({
  root: here(${JSON.stringify('./' + folder)}),
  base: './',
  plugins: [react(), tailwind()],
  resolve: { alias: { '@': here(${JSON.stringify('./' + source)}) } },
  build: { outDir: here('./dist'), emptyOutDir: true },
})
`)
  files['README.md'] = strToU8(`# Your portfolio

Use Node.js 24 and npm. Open a terminal in this folder and run:

\`\`\`sh
npm ci
npm run dev
\`\`\`

Open the local address printed by Vite. Your edited text, links and uploads are in \`${contentPath}\`. The React components and styles are in \`${folder}/\`.

Run \`npm run build\` to create a publishable copy in \`dist/\`. Check it with \`npm run preview\`, then upload the contents of \`dist/\` to your static host.
`)
  await writeFile(path.join(out, 'project.zip'), zipSync(files))
}
