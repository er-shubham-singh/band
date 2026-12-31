import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { HttpError } from '@/lib/contentProcessor'
import { requireAdminContext } from '@/lib/supabase/dataClient'

export async function POST(request: NextRequest) {
  try {
    await requireAdminContext(request)

    revalidateTag('website-images')
    revalidatePath('/', 'layout')
    revalidatePath('/')
    revalidatePath('/about')
    revalidatePath('/services')
    revalidatePath('/gallery')
    revalidatePath('/packages')
    revalidatePath('/contact')

    return NextResponse.json({ success: true, revalidated: true })
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      )
    }
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Revalidation error',
      },
      { status: 500 }
    )
  }
}
