import type { ServiceItem } from '../components/site/ServiceCard'

const services: ServiceItem[] = [
  {
    id: 'wedding-band-in-dehradun',
    slug: 'wedding-band-in-dehradun',
    detailHref: '/wedding-band-in-dehradun',
    title: 'Wedding Band in Dehradun',
    category: 'Entertainment',
    imageKey: 'services.wedding-band-teams',
    image: '/band/nineteen.jpg',
    imagePosition: '50% 62%',
    alt: 'Wedding band team performing in a Dehradun baraat',
    bookAriaLabel: 'Book wedding band in Dehradun',
    description:
      'Professional band performers delivering energetic and traditional wedding music for every baraat and reception.',
    features: ['Live ceremony music', 'Dynamic procession sets', 'Royal stage energy'],
  },
  {
    id: 'punjabi-dhol-nagada',
    slug: 'punjabi-dhol-nagada',
    titleHref: '/services/punjabi-dhol-nagada',
    title: 'Punjabi Dhol & Nagada',
    category: 'Procession',
    imageKey: 'services.punjabi-dhol',
    image: '/band/one.jpg',
    alt: 'Punjabi Dhol players performing at a wedding procession',
    bookAriaLabel: 'Book Punjabi Dhol and Nagada',
    description:
      'High-energy dhol artists that keep your baraat dancing from start to finish.',
    features: [
      'Rhythmic procession beats',
      'Cultural celebration energy',
      'Custom procession choreography',
    ],
  },
  {
    id: 'dj-on-wheels-in-dehradun',
    slug: 'dj-on-wheels-in-dehradun',
    titleHref: '/services/dj-on-wheels-in-dehradun',
    title: 'DJ on Wheels in Dehradun',
    category: 'Music',
    imageKey: 'services.dj-on-wheels',
    image: '/band/nine.jpg',
    imagePosition: '50% 42%',
    alt: 'DJ on Wheels vehicle with sound and lights for a wedding baraat',
    bookAriaLabel: 'Book DJ on Wheels in Dehradun',
    description:
      'Mobile DJ setups with premium sound, lighting and special effects to power the celebration.',
    features: ['Live DJ mixes', 'Sound & light production', 'Route-ready mobile setup'],
  },
  {
    id: 'vintage-cars',
    slug: 'vintage-cars',
    titleHref: '/services/vintage-cars',
    title: 'Vintage Cars',
    category: 'Procession',
    imageKey: 'services.vintage-cars',
    image: '/band/seven.jpg',
    imagePosition: '50% 60%',
    alt: 'Decorated vintage car for a groom wedding entry',
    bookAriaLabel: 'Book vintage car for groom entry',
    description:
      'Beautifully decorated vintage and luxury cars for groom entries and memorable wedding arrivals.',
    features: ['Classic car styling', 'Floral decor accents', 'VIP entry experience'],
  },
  {
    id: 'royal-baggi-ghodi',
    slug: 'royal-baggi-ghodi',
    titleHref: '/services/royal-baggi-ghodi',
    title: 'Royal Baggi & Ghodi',
    category: 'Procession',
    imageKey: 'services.royal-baggi-horses',
    image: '/band/twenty.jpg',
    alt: 'Royal baggi and decorated horse for a wedding procession',
    bookAriaLabel: 'Book royal baggi and ghodi',
    description:
      'Traditional royal chariots and horse arrangements for grand wedding processions.',
    features: ['Royal arrival theme', 'Horse-led procession', 'Decorated baggi seating'],
  },
  {
    id: 'decorative-umbrella-lights',
    slug: 'decorative-umbrella-lights',
    titleHref: '/services/decorative-umbrella-lights',
    title: 'Decorative Umbrella Lights',
    category: 'Lighting',
    imageKey: 'services.umbrella-lights',
    image: '/band/four.jpg',
    imagePosition: '50% 45%',
    alt: 'Decorative umbrella lights in an evening wedding procession',
    bookAriaLabel: 'Book decorative umbrella lights',
    description:
      'Double-layer decorative umbrella lighting that makes the baraat shine through every step of the procession.',
    features: ['Dramatic lighting design', 'Evening procession glow', 'Premium visual impact'],
  },
  {
    id: 'special-effects',
    slug: 'special-effects',
    titleHref: '/services/special-effects',
    title: 'Special Effects',
    category: 'Spectacle',
    imageKey: 'services.special-effects',
    image: '/band/eighteen.jpg',
    alt: 'Confetti and cold pyro special effects at a wedding entry',
    bookAriaLabel: 'Book wedding special effects',
    description:
      'CO2 guns, confetti shots, cold pyros, flame effects, flower showers and more for a spectacular celebration.',
    features: ['Pyro effects', 'Confetti and flower showers', 'VIP moment highlights'],
  },
  {
    id: 'relationship-managers',
    slug: 'relationship-managers',
    titleHref: '/services/relationship-managers',
    title: 'Relationship Managers',
    category: 'Service',
    imageKey: 'services.relationship-managers',
    image: '/band/eight.jpg',
    alt: 'Event coordinator managing a wedding baraat',
    bookAriaLabel: 'Book wedding event coordinator',
    description:
      'Dedicated event coordinators ensuring a smooth and hassle-free experience from planning to execution.',
    features: [
      'Dedicated point of contact',
      'Timeline planning support',
      'On-site coordination',
    ],
  },
]

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return services.find((s) => s.slug === slug || s.id === slug)
}

export default services
