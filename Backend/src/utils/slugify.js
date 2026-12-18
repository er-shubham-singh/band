export function toSlug(input = '') {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140)
}

export async function generateUniqueSlug(Model, rawTitleOrSlug, excludeId = null) {
  const base = toSlug(rawTitleOrSlug) || `item-${Date.now()}`
  let candidate = base
  let counter = 1

  while (true) {
    const query = { slug: candidate }
    if (excludeId) {
      query._id = { $ne: excludeId }
    }
    const existing = await Model.findOne(query).select('_id').lean()
    if (!existing) return candidate
    counter += 1
    candidate = `${base}-${counter}`
  }
}
