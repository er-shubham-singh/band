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

const DEAD_EXTERNAL_HOSTS = new Set(['ueppcb.uk.gov.in'])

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
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || ''
        try {
          const parsed = new URL(href)
          if (DEAD_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase())) {
            return { tagName: 'span', attribs: {} }
          }
        } catch {
          // Non-absolute URL; leave intact
        }
        return { tagName, attribs }
      },
    },
  })
}
