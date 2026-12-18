import sanitizeHtml from 'sanitize-html'
import { toSlug } from './slugify.js'

const SANITIZE_OPTIONS = {
  allowedTags: [
    'h1',
    'h2',
    'h3',
    'h4',
    'p',
    'br',
    'hr',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'blockquote',
    'a',
    'img',
    'figure',
    'figcaption',
    'table',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'th',
    'td',
    'code',
    'pre',
    'span',
    'div',
  ],
  allowedAttributes: {
    a: ['href', 'name', 'target', 'rel', 'title'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    h1: ['id'],
    h2: ['id'],
    h3: ['id'],
    h4: ['id'],
    th: ['colspan', 'rowspan', 'scope'],
    td: ['colspan', 'rowspan'],
    figure: ['class'],
    figcaption: ['class'],
    div: ['class'],
    span: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesAppliedToAttributes: ['href', 'src'],
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href || ''
      const isExternal = /^https?:\/\//i.test(href) && !href.includes('greatpopularband.com')
      return {
        tagName: 'a',
        attribs: {
          ...attribs,
          ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
        },
      }
    },
  },
}

function stripTags(html = '') {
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

export function processArticleHtml(rawHtml = '') {
  const sanitized = sanitizeHtml(rawHtml || '', SANITIZE_OPTIONS)
  const headings = []
  const usedIds = new Map()

  const htmlWithHeadingIds = sanitized.replace(
    /<(h[1-4])(?:\s+[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (match, tag, innerHtml) => {
      const level = Number(tag.charAt(1))
      const text = stripTags(innerHtml)
      if (!text) return match

      let baseId = toSlug(text) || `section-${headings.length + 1}`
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
