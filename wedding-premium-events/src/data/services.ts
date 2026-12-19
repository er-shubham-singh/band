import type { ServiceItem } from '../components/site/ServiceCard'

const services: ServiceItem[] = [
  {
    id: 'wedding-band-in-dehradun',
    title: 'Wedding Band in Dehradun',
    category: 'Entertainment',
    imageKey: 'services.wedding-band-teams',
    image: '/band/eight.jpg',
    alt: 'Wedding band team performing in a Dehradun baraat',
    description:
      'Professional band teams playing energetic and traditional wedding music for every baraat and reception.',
    features: ['Live ceremony music', 'Dynamic procession sets', 'Royal stage energy'],
  },
  {
    id: 'punjabi-dhol-nagada',
    title: 'Punjabi Dhol & Nagada',
    category: 'Procession',
    imageKey: 'services.punjabi-dhol',
    image: '/band/one.jpg',
    alt: 'Punjabi Dhol and Nagada players at a wedding',
    description:
      'High-energy dhol artists who keep your baraat dancing from start to finish.',
    features: [
      'Rhythmic procession beats',
      'Cultural celebration energy',
      'Custom dance choreography',
    ],
  },
  {
    id: 'dj-on-wheels-in-dehradun',
    title: 'DJ on Wheels in Dehradun',
    category: 'Music',
    imageKey: 'services.dj-on-wheels',
    image: '/band/nine.jpg',
    alt: 'DJ on Wheels vehicle with sound and lights for a wedding baraat',
    description:
      'Mobile DJ setups with premium sound, lighting and special effects to power the celebration.',
    features: ['Live DJ mixes', 'Sound & light production', 'Route-ready mobile setup'],
  },
  {
    id: 'vintage-cars',
    title: 'Vintage Cars',
    category: 'Procession',
    imageKey: 'services.vintage-cars',
    image: '/band/seven.jpg',
    alt: 'Decorated vintage car for groom entry',
    description:
      'Beautifully decorated vintage and luxury cars for groom entries and memorable wedding arrivals.',
    features: ['Classic car styling', 'Floral decor accents', 'VIP entry experience'],
  },
  {
    id: 'royal-baggi-ghodi',
    title: 'Royal Baggi & Ghodi',
    category: 'Procession',
    imageKey: 'services.royal-baggi-horses',
    image: '/band/five.jpg',
    alt: 'Royal baggi and decorated ghodi for a wedding procession',
    description:
      'Traditional royal baggis and decorated ghodi arrangements for grand wedding processions.',
    features: ['Royal arrival theme', 'Ghodi-led procession', 'Decorated baggi seating'],
  },
  {
    id: 'decorative-umbrella-lights',
    title: 'Decorative Umbrella Lights',
    category: 'Lighting',
    imageKey: 'services.umbrella-lights',
    image: '/band/four.jpg',
    alt: 'Decorative umbrella lights in an evening wedding procession',
    description:
      'Double-layer umbrella lighting that makes the baraat shine through every step of the procession.',
    features: ['Dramatic lighting design', 'Evening procession glow', 'Premium visual impact'],
  },
  {
    id: 'special-effects',
    title: 'Special Effects',
    category: 'Spectacle',
    imageKey: 'services.special-effects',
    image: '/band/six.jpg',
    alt: 'Cold pyros, smoke effects, and baraat celebration spectacles',
    description:
      'CO2 guns, confetti shots, cold pyros, flame effects, flower showers, and more for a spectacular celebration.',
    features: ['Pyro effects', 'Confetti and flower showers', 'VIP moment highlights'],
  },
  {
    id: 'relationship-managers',
    title: 'Relationship Managers',
    category: 'Service',
    imageKey: 'services.relationship-managers',
    image: '/band/ten.jpg',
    alt: 'Dedicated wedding procession coordinators with guests',
    description:
      'Dedicated event coordinators ensuring a smooth and hassle-free experience from planning to execution.',
    features: [
      'Dedicated point of contact',
      'Timeline planning support',
      'On-site coordination',
    ],
  },
]

export default services
