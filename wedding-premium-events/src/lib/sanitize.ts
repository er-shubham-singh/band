import sanitizeHtml from 'sanitize-html'

const ALLOWED_TAGS = [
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
]

const ALLOWED_ATTR = [
  'href',
  'name',
  'target',
  'rel',
  'title',
  'src',
  'alt',
  'width',
  'height',
  'loading',
  'id',
  'colspan',
  'rowspan',
  'scope',
  'class',
]

export function sanitizeBlogHtml(rawHtml: string): string {
  if (!rawHtml) return ''
  return sanitizeHtml(rawHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      '*': ALLOWED_ATTR,
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesAppliedToAttributes: ['href', 'src'],
    allowProtocolRelative: false,
  })
}
