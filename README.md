# Template Atlas

Template Atlas helps you turn a portfolio design into a personal website. Browse the collection, try a design at full size, and edit your details right on the page. When you're ready to share it, download a website you can publish yourself. You can do all of this in your browser, without an account or a code editor.

## Make a portfolio

1. Open **Collection**, search for a template, and select it to explore the full-window preview.
2. Choose **Make it mine**. Double-click editable text to change it, or tap it once on a touch screen. Open **Site details** in the toolbar to update links, replace images, or upload a PDF résumé where the template supports one.
3. Choose **Preview** to check your changes. Return to the editor and select **Download ZIP** when you're happy with the result.

Atlas saves each template's draft in the browser you used to edit it. Download a copy before clearing your browser data or moving to another device.

### What's in the download?

| File | What it's for |
| --- | --- |
| `website/index.html` | Your finished portfolio. Open it locally to check it before publishing. |
| `website/LICENSE.txt` | The license information distributed with the template. |
| `react-project/` | The editable React and TypeScript project with your content, assets, and build configuration. Follow its README to run it locally or build a new version. |
| `content.json` | A backup of your personalized content. |
| `1 - Publish it yourself.txt` | Step-by-step instructions for publishing the `website` folder with Netlify Drop. |
| `2 - Publish with AI.txt` | A ready-to-use prompt for an AI assistant to guide you through publishing. |

Only the `website` folder needs to go online. The exported portfolio is ready to host without a build step.

## Run Atlas locally

Atlas is a React and TypeScript app built with Vite. Use Node.js 24 and npm to match the deployment workflow. From the repository root, run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The gallery picks up the templates included in your checkout. If there are no templates, the homepage and collection show their empty states.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm run build` | Compile installed portfolios, type-check the app, and create the production site in `dist/`. |
| `npm run preview` | Serve the production build locally for a final check. |

## Manage the collection

Atlas discovers templates from `portfolio/*/listing.json`. Each listing supplies the template's ID, title, mood, description, and build settings. Starting the dev server or building the gallery also compiles each installed portfolio into `public/portfolios/<id>/`. Restart the dev server after editing a portfolio's source to regenerate its preview page. The [portfolio build script](scripts/build-portfolios.mjs) defines the expected source layout.

Store gallery thumbnails in `public/previews/`. For each template ID, provide these four JPEGs in desktop and mobile sizes — `<id>.jpg`, `<id>-dark.jpg`, `<id>-mobile.jpg`, and `<id>-mobile-dark.jpg`.

Edit [portfolio-lineups.json](src/portfolio-lineups.json) to curate the homepage. The `hero` array sets the showcase order. The `homepage` array selects up to four installed templates for the featured grid. The searchable **Collection** page includes every installed template, including those outside both lineups.

## Contribute a template

1. Start from the latest `main` and create a branch named after your template. For example, for a template called Fieldnotes, run `git switch -c fieldnotes`.
2. Build the template in `portfolio/<id>/`. Include its listing, editable content, source files, and license. Add the four gallery previews described above.
3. Run `npm run build` and open the result with `npm run preview`. Try the template from the collection, edit a detail, and check the exported website.
4. Commit your template and previews, push the branch, and open a pull request against `main`. Keep each pull request focused on one template. The maintainer reviews the pull request and squash-merges it into `main`.

## Deploy the gallery

To publish Atlas itself, set the repository's **Settings → Pages → Source** to **GitHub Actions**. Open **Actions → Redeploy Template Atlas → Run workflow**, select `main`, and confirm. The workflow builds the selected revision and publishes `dist/` to GitHub Pages. Deployment is triggered manually. [Open the deployment workflow](https://github.com/Stephenpaul-03/Template-Atlas/actions/workflows/redeploy.yml)

## License

Template Atlas is available under the [MIT License](LICENSE). Each downloaded portfolio includes its own license information in `website/LICENSE.txt`.
