import { sanitizeBlogHtml } from './sanitize'
import type { HeadingItem } from './api'

export class HttpError extends Error {
  statusCode: number
  constructor(statusCode: number, message: string) {
    super(message)
    this.statusCode = statusCode
  }
}

export function toSlug(input = ''): string {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140)
}

export function cleanPlainText(value = '', maxLen = 250): string {
  return String(value)
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLen)
}

function stripTags(html = ''): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

export function processArticleHtml(rawHtml = ''): {
  contentHtml: string
  headings: HeadingItem[]
  wordCount: number
  readingTimeMinutes: number
} {
  const sanitized = sanitizeBlogHtml(rawHtml || '')
  const headings: HeadingItem[] = []
  const usedIds = new Map<string, number>()

  const htmlWithHeadingIds = sanitized.replace(
    /<(h[1-4])(?:\s+[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (match, tag: string, innerHtml: string) => {
      const level = Number(tag.charAt(1)) as 1 | 2 | 3 | 4
      const text = stripTags(innerHtml)
      if (!text) return match

      const baseId = toSlug(text) || `section-${headings.length + 1}`
      const count = usedIds.get(baseId) || 0
      usedIds.set(baseId, count + 1)
      const id = count > 0 ? `${baseId}-${count + 1}` : baseId

      headings.push({ id, text, level })
      return `<${tag.toLowerCase()} id="${id}">${innerHtml}</${tag.toLowerCase()}>`
    }
  )

  const plainText = stripTags(htmlWithHeadingIds)
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : []
  const wordCount = words.length
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200))

  return {
    contentHtml: htmlWithHeadingIds,
    headings,
    wordCount,
    readingTimeMinutes,
  }
}
