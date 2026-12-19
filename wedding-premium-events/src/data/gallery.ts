import type { GalleryItem } from '../components/site/GallerySlider'

const galleryItems: GalleryItem[] = [
  {
    title: 'Romantic wedding reception setup by Great Popular Band',
    category: 'Reception',
    imageKey: 'gallery.featured.reception-lounge',
    image: '/band/five.jpg',
    alt: 'Romantic wedding reception setup by Great Popular Band',
    description:
      'A royal wedding and reception celebration styled by Great Popular Band.',
  },
]

const bandNames = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
  'twenty-one',
  'twenty-two',
  'twenty-three',
  'twenty-four',
  'twenty-five',
  'twenty-six',
  'twenty-seven',
  'twenty-eight',
  'twenty-nine',
  'thirty',
  'thirty-one',
  'thirty-two',
  'thirty-three',
  'thirty-four',
  'thirty-five',
  'thirty-six',
  'thirty-seven',
  'thirty-eight',
  'thirty-nine',
  'forty',
  'forty-one',
  'forty-two',
  'forty-three',
]

const homepageBandAlts: Record<number, { caption: string; alt: string }> = {
  0: {
    caption: 'Dhol player performing in a Dehradun baraat',
    alt: 'Dhol player performing in a Dehradun baraat',
  },
  1: {
    caption: 'Decorative umbrella lights in a wedding procession',
    alt: 'Decorative umbrella lights in a wedding procession',
  },
  2: {
    caption: 'Vintage car groom entry in a wedding baraat',
    alt: 'Groom entry in a decorated vintage car at a Dehradun wedding baraat',
  },
  3: {
    caption: 'Double-layer decorative umbrella lights',
    alt: 'Double-layer decorative umbrella lights during an evening wedding baraat',
  },
  4: {
    caption: 'Royal baraat lighting and cold pyro entry',
    alt: 'Groom entry with cold pyros and decorative umbrella lights in Dehradun',
  },
}

const bandGalleryItems: GalleryItem[] = bandNames.map((imageName, index) => ({
  title: homepageBandAlts[index]?.caption || `Band celebration ${index + 1}`,
  category: 'Band',
  imageKey: `gallery.band.${index + 1}`,
  image: `/band/${imageName}.jpg`,
  alt:
    homepageBandAlts[index]?.alt ||
    `Great Popular Band wedding baraat celebration photo ${index + 1}`,
  caption: homepageBandAlts[index]?.caption || `Band celebration ${index + 1}`,
  description: 'Live band moments from premium wedding celebrations.',
}))

export const videoItems = [
  {
    id: 'baraat-highlights',
    title: 'Grand Baraat Highlights',
    description: 'A vibrant baraat procession with music, dance, and royal entry.',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4',
    posterKey: 'gallery.video.baraat-highlights.poster',
    poster: '/band/one.jpg',
  },
  {
    id: 'celebration-dance',
    title: 'Celebration Dance Reel',
    description: 'Dynamic wedding performances captured in motion.',
    src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    posterKey: 'gallery.video.celebration-dance.poster',
    poster: '/band/two.jpg',
  },
  {
    id: 'evening-festivities',
    title: 'Evening Festivities',
    description: 'Nighttime wedding celebrations with lighting and live entertainment.',
    src: 'https://www.w3schools.com/html/movie.mp4',
    posterKey: 'gallery.video.evening-festivities.poster',
    poster: '/band/three.jpg',
  },
]

const combinedGallery: GalleryItem[] = [...galleryItems, ...bandGalleryItems]
export default combinedGallery
