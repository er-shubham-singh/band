import type { GalleryItem } from '../components/site/GallerySlider'

const galleryItems: GalleryItem[] = [
  {
    title: 'Romantic reception lounge',
    category: 'Reception',
    imageKey: 'gallery.featured.reception-lounge',
    image: 'https://cdn.corenexis.com/files/c/1666331720.jpg',
    description:
      'A reception lounge styled with marble, velvet, and subtle green accents.',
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

const bandGalleryItems: GalleryItem[] = bandNames.map((imageName, index) => ({
  title: `Band celebration ${index + 1}`,
  category: 'Band',
  imageKey: `gallery.band.${index + 1}`,
  image: `/band/${imageName}.jpg`,
  caption: `Band celebration ${index + 1}`,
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
