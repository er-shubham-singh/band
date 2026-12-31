export interface ImageDimensions {
  width: number
  height: number
}

export const BAND_IMAGE_DIMENSIONS: Record<string, ImageDimensions> = {
  '/image.png': { width: 1254, height: 1036 },
  '/logo.jpeg': { width: 1254, height: 874 },
  '/band/eight.jpg': { width: 829, height: 1600 },
  '/band/eighteen.jpg': { width: 1075, height: 2089 },
  '/band/eleven.jpg': { width: 1080, height: 2095 },
  '/band/fifteen.jpg': { width: 1080, height: 2048 },
  '/band/five.jpg': { width: 1080, height: 1831 },
  '/band/forty.jpg': { width: 840, height: 1600 },
  '/band/forty-one.jpg': { width: 899, height: 1599 },
  '/band/forty-three.jpg': { width: 830, height: 1600 },
  '/band/forty-two.jpg': { width: 845, height: 1600 },
  '/band/four.jpg': { width: 899, height: 1599 },
  '/band/fourteen.jpg': { width: 1078, height: 2102 },
  '/band/nine.jpg': { width: 720, height: 1280 },
  '/band/nineteen.jpg': { width: 720, height: 1280 },
  '/band/one.jpg': { width: 899, height: 1599 },
  '/band/seven.jpg': { width: 1080, height: 1365 },
  '/band/seventeen.jpg': { width: 899, height: 1599 },
  '/band/six.jpg': { width: 899, height: 1599 },
  '/band/sixteen.jpg': { width: 1080, height: 1781 },
  '/band/ten.jpg': { width: 899, height: 1599 },
  '/band/thirteen.jpg': { width: 1069, height: 1671 },
  '/band/thirty.jpg': { width: 835, height: 1600 },
  '/band/thirty-eight.jpg': { width: 899, height: 1599 },
  '/band/thirty-five.jpg': { width: 836, height: 1600 },
  '/band/thirty-four.jpg': { width: 831, height: 1599 },
  '/band/thirty-nine.jpg': { width: 831, height: 1600 },
  '/band/thirty-one.jpg': { width: 826, height: 1600 },
  '/band/thirty-seven.jpg': { width: 829, height: 1600 },
  '/band/thirty-six.jpg': { width: 827, height: 1600 },
  '/band/thirty-three.jpg': { width: 824, height: 1600 },
  '/band/thirty-two.jpg': { width: 720, height: 1600 },
  '/band/three.jpg': { width: 899, height: 1599 },
  '/band/twelve.jpg': { width: 1080, height: 2090 },
  '/band/twenty.jpg': { width: 848, height: 1599 },
  '/band/twenty-eight.jpg': { width: 899, height: 1599 },
  '/band/twenty-five.jpg': { width: 720, height: 1280 },
  '/band/twenty-four.jpg': { width: 1076, height: 2042 },
  '/band/twenty-nine.jpg': { width: 899, height: 1599 },
  '/band/twenty-one.jpg': { width: 720, height: 1280 },
  '/band/twenty-seven.jpg': { width: 899, height: 1599 },
  '/band/twenty-six.jpg': { width: 899, height: 1599 },
  '/band/twenty-three.jpg': { width: 720, height: 1280 },
  '/band/twenty-two.jpg': { width: 899, height: 1599 },
  '/band/two.jpg': { width: 720, height: 1280 },
}

export function resolveFallbackDimensions(
  src: string,
  explicitWidth?: number,
  explicitHeight?: number
): ImageDimensions {
  if (explicitWidth && explicitHeight) {
    return { width: explicitWidth, height: explicitHeight }
  }
  const clean = src.split('?')[0]
  const known = BAND_IMAGE_DIMENSIONS[clean]
  if (known) return known
  return {
    width: explicitWidth || 800,
    height: explicitHeight || 600,
  }
}

const OPTIMIZABLE_HOSTNAMES = new Set([
  'cdn.corenexis.com',
  'res.cloudinary.com',
  'www.greatpopularband.com',
  'greatpopularband.com',
  'lh3.googleusercontent.com',
  'localhost',
])

export function isOptimizableImageSrc(src: string | undefined | null): boolean {
  if (!src) return false
  if (src.startsWith('/')) return true
  try {
    const parsed = new URL(src)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
    if (OPTIMIZABLE_HOSTNAMES.has(parsed.hostname)) return true
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname.endsWith('.supabase.co') ||
        parsed.hostname.endsWith('.googleusercontent.com'))
    ) {
      return true
    }
  } catch {
    return false
  }
  return false
}
