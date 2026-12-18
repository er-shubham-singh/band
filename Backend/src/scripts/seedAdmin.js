import bcrypt from 'bcrypt'
import dotenv from 'dotenv'
import { pathToFileURL } from 'url'
import { connectDb, disconnectDb } from '../config/connectDb.js'
import { AdminUser } from '../models/adminUser.model.js'
import { Category } from '../models/category.model.js'
import { SiteSettings } from '../models/siteSettings.model.js'
import { ensureWebsiteImagesSeed } from './seedWebsiteImages.js'

dotenv.config()

const DEFAULT_CATEGORIES = [
  {
    name: 'Royal Baraat Guides',
    slug: 'royal-baraat-guides',
    description:
      'Complete planning guides for grand Indian wedding baraat processions, timelines, and entertainment.',
    seoTitle: 'Royal Baraat Planning Guides | Great Popular Band',
    seoDescription:
      'Expert baraat planning tips, timeline checklists, and procession ideas for Indian weddings.',
    sortOrder: 1,
  },
  {
    name: 'Punjabi Dhol & Live Band',
    slug: 'punjabi-dhol-live-band',
    description:
      'Traditions, playlists, and performance insights for energetic Punjabi Dhol artists and brass wedding bands.',
    seoTitle: 'Punjabi Dhol & Wedding Band Guides | Great Popular Band',
    seoDescription:
      'Explore Punjabi Dhol rhythms, live wedding band selections, and baraat music traditions.',
    sortOrder: 2,
  },
  {
    name: 'DJ On Wheels & Effects',
    slug: 'dj-on-wheels-effects',
    description:
      'Mobile DJ setups, cold pyros, CO2 confetti cannons, and modern lighting spectacles for evening processions.',
    seoTitle: 'DJ On Wheels & Special Effects | Great Popular Band',
    seoDescription:
      'Plan a high-energy baraat with DJ on Wheels, umbrella lights, cold pyros, and CO2 effects.',
    sortOrder: 3,
  },
  {
    name: 'Vintage Cars & Baggi Arrivals',
    slug: 'vintage-cars-baggi-arrivals',
    description:
      'Royal groom entry inspiration featuring decorated vintage cars, heritage baggis, and horses.',
    seoTitle: 'Vintage Car & Royal Baggi Entries | Great Popular Band',
    seoDescription:
      'Ideas for regal groom entries with decorated vintage cars, royal baggis, and ceremonial horses.',
    sortOrder: 4,
  },
]

export async function ensureDefaultSeed() {
  const adminName = process.env.ADMIN_NAME || 'Great Popular Band Admin'
  const adminEmail = (
    process.env.ADMIN_EMAIL || 'admin@greatpopularband.com'
  ).toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD

  if (adminPassword && adminPassword.length >= 8) {
    const existing = await AdminUser.findOne({ email: adminEmail })
    if (!existing) {
      const passwordHash = await bcrypt.hash(adminPassword, 12)
      await AdminUser.create({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'admin',
        title: 'Chief Editorial & Celebration Director',
      })
      console.log(`Created admin user: ${adminEmail}`)
    }
  }

  for (const cat of DEFAULT_CATEGORIES) {
    await Category.updateOne({ slug: cat.slug }, { $setOnInsert: cat }, { upsert: true })
  }

  await SiteSettings.updateOne(
    { key: 'global' },
    { $setOnInsert: { key: 'global' } },
    { upsert: true }
  )

  await ensureWebsiteImagesSeed()
}

async function runCliSeed() {
  await connectDb()
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 8) {
    console.error(
      'ADMIN_PASSWORD must be set in Backend/.env and be at least 8 characters long.'
    )
    await disconnectDb()
    process.exit(1)
  }
  await ensureDefaultSeed()
  console.log('Seed completed successfully.')
  await disconnectDb()
  process.exit(0)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCliSeed().catch(async (err) => {
    console.error('Seed failed:', err)
    await disconnectDb().catch(() => {})
    process.exit(1)
  })
}
