import crypto from 'crypto'
import type { NextRequest } from 'next/server'
import { createClient as createServerCookieClient } from '../server'
import {
  getOptionalServiceClient,
  getPublicSupabaseClient,
  handleSupabaseDbError,
  requireAdminContext,
} from '../dataClient'
import { HttpError } from '../../contentProcessor'

export async function handleAuthStatus() {
  const client = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const { data, error } = await client.rpc('needs_admin_setup')
  if (error) {
    if (error.code === 'PGRST202' || error.code === 'PGRST205') {
      throw new HttpError(
        503,
        'Supabase tables are not initialized yet. Please run supabase/schema.sql in your Supabase SQL Editor.'
      )
    }
    handleSupabaseDbError(error)
  }

  return {
    status: 200,
    body: {
      success: true,
      data: {
        needsSetup: Boolean(data),
        requiresBootstrapSecret: Boolean(process.env.ADMIN_BOOTSTRAP_SECRET),
      },
      message: 'Auth status retrieved',
    },
  }
}

export async function handleAuthBootstrap(request: NextRequest) {
  const payload = await request.json().catch(() => ({}))
  const name = String(payload?.name || '').trim()
  const email = String(payload?.email || '').trim().toLowerCase()
  const password = String(payload?.password || '')
  const bootstrapSecret = String(
    request.headers.get('x-bootstrap-secret') || payload?.bootstrapSecret || ''
  )

  if (name.length < 2) throw new HttpError(400, 'Name must be at least 2 characters')
  if (!email.includes('@')) throw new HttpError(400, 'Valid email is required')
  if (password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters')
  }

  const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET
  if (expectedSecret) {
    const a = Buffer.from(bootstrapSecret)
    const b = Buffer.from(expectedSecret)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new HttpError(403, 'Invalid bootstrap secret')
    }
  }

  const statusClient = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const { data: needsSetup, error: setupErr } = await statusClient.rpc('needs_admin_setup')
  if (setupErr) handleSupabaseDbError(setupErr)
  if (!needsSetup) {
    throw new HttpError(
      403,
      'Admin account already exists. Please sign in with your credentials.'
    )
  }

  const serviceClient = getOptionalServiceClient()
  const cookieClient = await createServerCookieClient()

  let userId: string | null = null
  let accessToken: string | null = null

  if (serviceClient) {
    const { data: created, error: createErr } =
      await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { role: 'admin' },
        user_metadata: { name },
      })
    if (createErr || !created?.user) {
      throw new HttpError(400, createErr?.message || 'Failed to create admin auth user')
    }
    userId = created.user.id

    const { error: insertErr } = await serviceClient.from('admin_users').insert({
      id: userId,
      name,
      email,
      role: 'admin',
      last_login_at: new Date().toISOString(),
    })
    if (insertErr) handleSupabaseDbError(insertErr)

    const { data: signInData } = await cookieClient.auth.signInWithPassword({
      email,
      password,
    })
    accessToken = signInData?.session?.access_token || null
  } else {
    const { data: signUpData, error: signUpErr } = await cookieClient.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })

    let authUser = signUpData?.user || null
    let authSession = signUpData?.session || null

    if (signUpErr) {
      const alreadyExists = /already\s*(registered|exists|been\s*registered)/i.test(
        signUpErr.message
      )
      if (!alreadyExists) {
        throw new HttpError(400, signUpErr.message || 'Failed to create admin user')
      }

      const { data: signInData, error: signInErr } =
        await cookieClient.auth.signInWithPassword({ email, password })
      if (signInErr || !signInData?.user || !signInData?.session) {
        throw new HttpError(
          400,
          signInErr?.message ||
            'This email is already in Supabase Auth. Confirm the email in Supabase Dashboard and sign in with the same password.'
        )
      }
      authUser = signInData.user
      authSession = signInData.session
    }

    if (!authUser) {
      throw new HttpError(400, 'Failed to create admin user')
    }
    if (!authSession) {
      throw new HttpError(
        400,
        'Account created in Supabase Auth, but email confirmation is enabled on your Supabase project. Confirm the email (or disable Confirm Email in Supabase Auth settings) and try again.'
      )
    }

    userId = authUser.id
    accessToken = authSession.access_token

    const { error: insertErr } = await cookieClient.from('admin_users').insert({
      id: userId,
      name,
      email,
      role: 'admin',
      last_login_at: new Date().toISOString(),
    })
    if (insertErr) handleSupabaseDbError(insertErr)
  }

  return {
    status: 201,
    body: {
      success: true,
      data: {
        user: {
          _id: userId,
          name,
          email,
          role: 'admin',
          title: 'Editorial Team',
          avatarUrl: '/image.png',
        },
        accessToken,
      },
      message: 'Initial admin account created',
    },
  }
}

export async function handleAuthLogin(request: NextRequest) {
  const payload = await request.json().catch(() => ({}))
  const email = String(payload?.email || '').trim().toLowerCase()
  const password = String(payload?.password || '')

  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required')
  }

  const supabase = await createServerCookieClient()
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (authError || !authData?.user || !authData?.session) {
    throw new HttpError(401, authError?.message || 'Invalid email or password')
  }

  const dbClient = getOptionalServiceClient() || supabase
  const { data: initialAdminRow, error: adminErr } = await dbClient
    .from('admin_users')
    .select('*')
    .eq('id', authData.user.id)
    .maybeSingle()
  let adminRow = initialAdminRow

  if (adminErr) handleSupabaseDbError(adminErr)

  // If the Supabase project has 0 rows in admin_users and the user was created directly in Supabase Auth Dashboard,
  // auto-enroll them as the initial admin on first verified sign-in.
  if (!adminRow) {
    const { data: needsSetup } = await dbClient.rpc('needs_admin_setup')
    if (needsSetup) {
      const fallbackName =
        String(authData.user.user_metadata?.name || '').trim() ||
        email.split('@')[0] ||
        'Admin'
      const { data: enrolled, error: enrollErr } = await dbClient
        .from('admin_users')
        .insert({
          id: authData.user.id,
          name: fallbackName,
          email,
          role: 'admin',
          last_login_at: new Date().toISOString(),
        })
        .select('*')
        .single()
      if (!enrollErr && enrolled) {
        adminRow = enrolled
      }
    }
  }

  if (!adminRow || !adminRow.is_active) {
    await supabase.auth.signOut()
    throw new HttpError(
      403,
      'This Supabase user is not registered in admin_users or is inactive.'
    )
  }

  await dbClient
    .from('admin_users')
    .update({ last_login_at: new Date().toISOString() })
    .eq('id', adminRow.id)

  return {
    status: 200,
    body: {
      success: true,
      data: {
        user: {
          _id: adminRow.id,
          name: adminRow.name,
          email: adminRow.email,
          role: adminRow.role,
          title: adminRow.title,
          bio: adminRow.bio,
          avatarUrl: adminRow.avatar_url,
        },
        accessToken: authData.session.access_token,
      },
      message: 'Logged in successfully',
    },
  }
}

export async function handleAuthLogout() {
  const supabase = await createServerCookieClient()
  await supabase.auth.signOut()
  return {
    status: 200,
    body: {
      success: true,
      data: {},
      message: 'Logged out successfully',
    },
  }
}

export async function handleAuthMe(request: NextRequest) {
  const { admin } = await requireAdminContext(request)
  return {
    status: 200,
    body: {
      success: true,
      data: { user: admin },
      message: 'Authenticated admin',
    },
  }
}
