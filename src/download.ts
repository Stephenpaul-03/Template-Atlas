import { strToU8, zipSync } from 'fflate'
import { renderSite, type Content, type Design } from './designs'

const manual = `PUBLISH YOUR WEBSITE

1. Extract the ZIP (on Windows, right-click and choose Extract All).
2. Open the website folder and double-click index.html. Check your text, picture and contact link.
3. Sign in to Netlify and open https://app.netlify.com/drop in your browser.
4. Drag the whole website folder onto the drop area. It contains everything your site needs.
5. Open the address Netlify gives you. Check it in a private browser window before sharing it with a friend.
6. To update your site, edit your template in Atlas and download it again. Extract the new ZIP and drag the new website folder onto the existing project's Deploys page.

Keep content.json as a backup of your entries. Only the website folder needs to go online.
Netlify help: https://docs.netlify.com/deploy/create-deploys/#drag-and-drop`

const ai = `PUBLISH WITH AN AI ASSISTANT

Extract the ZIP. Open the extracted folder in an AI coding assistant that can read local files. Paste this request:

"Help me publish the website folder as a static site. My finished page is website/index.html. Keep my design, text and files as they are. No build command is needed. First check the page and any image paths. Walk me through signing in to a static host in my browser. Ask before publishing or choosing anything that costs money. Publish only the website folder, or guide me through uploading it if you cannot deploy directly. Then help me open the public URL and check that my text, picture and contact link work."

If your assistant only supports chat, paste the request and tell it which hosting service you want to use. Follow its instructions one step at a time. Sign in on the hosting service's own website.`


export async function downloadSite(design:Design, html:string, content:Content, folder:string) {
  const license = await fetch(folder + 'LICENSE.txt')
  if (!license.ok) throw new Error('Could not load the template license. Please try again.')
  const files = {
    'website/index.html':strToU8(renderSite(html,content)),
    'website/LICENSE.txt':new Uint8Array(await license.arrayBuffer()),
    'content.json':strToU8(JSON.stringify(content,null,2)),
    '1 - Publish it yourself.txt':strToU8(manual),
    '2 - Publish with AI.txt':strToU8(ai),
  }
  const url = URL.createObjectURL(new Blob([new Uint8Array(zipSync(files))], {type:'application/zip'}))
  const link = document.createElement('a')
  link.href = url
  link.download = design.id + '-website.zip'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
