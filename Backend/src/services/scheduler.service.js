import { BlogPost } from '../models/blogPost.model.js'

let schedulerTimer = null

export async function publishDueScheduledPosts() {
  const now = new Date()
  const duePosts = await BlogPost.find({
    status: 'scheduled',
    scheduledFor: { $lte: now },
  }).select('_id scheduledFor')

  if (!duePosts.length) return 0

  let updatedCount = 0
  for (const post of duePosts) {
    await BlogPost.updateOne(
      { _id: post._id, status: 'scheduled' },
      {
        $set: {
          status: 'published',
          publishedAt: post.scheduledFor || now,
        },
      }
    )
    updatedCount += 1
  }

  return updatedCount
}

export function startPublishScheduler(intervalMs = 60_000) {
  if (schedulerTimer) return schedulerTimer

  publishDueScheduledPosts().catch((err) => {
    console.error('Initial scheduled publish check failed:', err.message)
  })

  schedulerTimer = setInterval(() => {
    publishDueScheduledPosts().catch((err) => {
      console.error('Scheduled publish error:', err.message)
    })
  }, intervalMs)

  if (typeof schedulerTimer.unref === 'function') {
    schedulerTimer.unref()
  }

  return schedulerTimer
}
