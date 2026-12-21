export type TemplateListing = {
  id: string
  name: string
  collection: { id: string; name: string }
  description: string
}

const listings = Object.values(import.meta.glob<TemplateListing>("../templates/*/listing.json", {
  eager: true,
  import: "default",
}))

const collectionsById = new Map<string, { id: string; name: string; templates: TemplateListing[] }>()

for (const listing of listings) {
  const { id, name } = listing.collection
  let collection = collectionsById.get(id)
  if (!collection) {
    collection = { id, name, templates: [] }
    collectionsById.set(id, collection)
  }
  collection.templates.push(listing)
}

export const collections = [...collectionsById.values()]
