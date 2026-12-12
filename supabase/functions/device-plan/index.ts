// device-plan: today's and tomorrow's Home for the Android app's Today
// widget, in Home's sections, with 7-day links to their photos and the
// Wardrobe's place (WID-002, ADR-0064). The phone proves itself
// with its device's secret, checked by the database (core.device_plan).
// Deployed by Claude through the Supabase MCP without JWT checks
// (runbook.md#notifications).
import { plan, type Rpc, type Sign } from './run.ts'

const url = Deno.env.get('SUPABASE_URL')!
// The project's secret key: the new kind if it has one, else the service role.
const key =
  Object.values(
    JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>,
  )[0] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const rpc: Rpc = async (fn, args) => {
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      apikey: key,
      ...(key.startsWith('sb_') ? {} : { Authorization: `Bearer ${key}` }),
      'Content-Type': 'application/json',
      'Content-Profile': 'core',
      'Accept-Profile': 'core',
    },
    body: JSON.stringify(args),
  })
  if (!res.ok) {
    const error = Object.assign(new Error(`${fn}: ${res.status}`), { status: res.status })
    throw error
  }
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

// Links to photos in the private bucket, for a week (ADR-0052).
const sign: Sign = async (paths) => {
  const res = await fetch(`${url}/storage/v1/object/sign/photos`, {
    method: 'POST',
    headers: {
      apikey: key,
      ...(key.startsWith('sb_') ? {} : { Authorization: `Bearer ${key}` }),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ expiresIn: 7 * 24 * 60 * 60, paths }),
  })
  if (!res.ok) return {}
  const signed = (await res.json()) as { path: string | null; signedURL: string | null }[]
  return Object.fromEntries(
    signed.flatMap((s) =>
      s.path && s.signedURL ? [[s.path, `${url}/storage/v1${s.signedURL}`]] : [],
    ),
  )
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Not found', { status: 404 })
  try {
    const answer = await plan(rpc, await req.json().catch(() => ({})), sign)
    return answer ? Response.json(answer) : new Response('Forbidden', { status: 403 })
  } catch (e) {
    const status = (e as { status?: number }).status
    // The database refuses a wrong secret (42501), which PostgREST answers 401 or 403.
    if (status === 401 || status === 403) return new Response('Forbidden', { status: 403 })
    console.error('device-plan', String(e))
    return new Response('Failed', { status: 500 })
  }
})
