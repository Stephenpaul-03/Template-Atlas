# Template Atlas

A searchable showcase for website templates, built with React, Vite, and the `react-shadcn` starter. Each template can open as a full-site preview.

The showcase and live previews follow your device's appearance until you use a light/dark toggle. They share your choice across pages and future visits.

## Run locally

```sh
npm ci
npm run dev
```

Open the URL printed by Vite to go straight to the searchable showcase. Existing links to `/templates/` also open the showcase.

## Add a template

Add `index.html` and `listing.json` to `templates/<id>/`. Give the listing an `id` that matches the folder, a `name`, a `description`, and a `collection` with its own `id` and `name`. Add the card screenshot at `public/previews/<id>.webp`. Atlas discovers the cards and preview routes automatically.

### Planned in-browser editor

After selecting a template, choose **Make mine** in the main app header. Double-click text to edit it and click an image to replace it. **Done** will export a self-contained code pack with the edited content JSON and replacement images. The export screen will offer an AI-assisted setup and deployment path, manual hosting instructions, and a way to contact the project owner for help.

## Build and publish

```sh
npm run lint
npm test
npm run build
npm run preview
```

Publish `dist/` to a static host. The build uses relative URLs so it can be served at the root or under a repository path. After adding a GitHub remote, run `npm run deploy` and configure GitHub Pages to publish from the `gh-pages` branch.

## License

[MIT](LICENSE)
