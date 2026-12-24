// chat-check: Chat's example messages, asked of the real model with a
// made-up life, never anyone's data (ADR-0073's consequences). Deployed only
// while a change to Chat's instructions or model is checked, then replaced
// by one that answers 410 (runbook: the AI service). What imports it sets CHECK_TOKEN.
import { chat, type ChatDeps } from '../ai/chat.ts'
import type { GeminiPart } from '../ai/run.ts'
import type { ChatMessage } from '../../../packages/chat/src/index.ts'
import { EXAMPLES, LIFE, LISTS, NOW, TABLES } from './examples.ts'

type Json = Record<string, unknown>

Deno.serve(async (req) => {
  if (req.headers.get('x-check') !== (globalThis as { CHECK_TOKEN?: string }).CHECK_TOKEN)
    return new Response('Not found', { status: 404 })
  const { from = 0, to = 4 } = (await req.json().catch(() => ({}))) as {
    from?: number
    to?: number
  }
  const out = await Promise.all(
    EXAMPLES.slice(from, to).map(async (e) => {
      const started = Date.now()
      const wrote: Json[] = []
      const calls: Json[] = []
      const said: ChatMessage[] = [...(e.history ?? [])]
      const deps: ChatDeps = {
        person: 'p',
        now: NOW,
        gemini: {
          key: Deno.env.get('GEMINI_API_KEY') ?? '',
          models: [
            Deno.env.get('AI_MODEL') || 'gemini-flash-lite-latest',
            Deno.env.get('AI_FALLBACK_MODEL') || 'gemini-flash-latest',
          ],
        },
        searchKey: Deno.env.get('TAVILY_API_KEY') ?? '',
        take: () => Promise.resolve(1),
        vocabulary: () => Promise.resolve(LISTS),
        fetch: async (url, init) => {
          const res = await fetch(url, init)
          if (!url.includes('generativelanguage')) {
            calls.push({ fetched: new URL(url).hostname, status: res.status })
            return res
          }
          const body = (await res
            .clone()
            .json()
            .catch(() => ({}))) as {
            candidates?: { content?: { parts?: GeminiPart[] } }[]
          }
          for (const p of body.candidates?.[0]?.content?.parts ?? [])
            if (p.functionCall)
              calls.push({
                name: p.functionCall.name,
                args: JSON.stringify(p.functionCall.args).slice(0, 600),
              })
          if (!res.ok) calls.push({ gemini: res.status })
          return res
        },
        read: (query) => {
          const [table = '', q = ''] = query.split('?')
          const p = new URLSearchParams(q)
          if (table === 'chat_messages') {
            const one = p.get('id')?.replace('eq.', '')
            return Promise.resolve([...said].reverse().filter((m) => !one || m.id === one) as never)
          }
          let rows = (table === 'items' ? LIFE : (TABLES[table] ?? [])) as Json[]
          for (const [k, v] of p) {
            const one = /^eq\.(.*)$/.exec(v)?.[1]
            const some = /^in\.\((.*)\)$/.exec(v)?.[1]?.split(',')
            if (one !== undefined) rows = rows.filter((r) => String(r[k]) === one)
            if (some) rows = rows.filter((r) => some.includes(String(r[k])))
          }
          return Promise.resolve(rows)
        },
        rpc: (fn, args) => {
          if (fn === 'plan_items')
            return Promise.resolve(
              (LIFE as Json[])
                .filter((i) => {
                  const d = String(i.do_on ?? i.starts_at ?? '').slice(0, 10)
                  return d >= String(args.p_from) && d <= String(args.p_to)
                })
                .map((item) => ({ item })),
            )
          if (fn === 'search_items') {
            const words = String(args.p_query).toLowerCase().split(/\W+/).filter(Boolean)
            return Promise.resolve(
              (LIFE as Json[]).filter((i) =>
                words.every((w) => `${i.title} ${i.body ?? ''}`.toLowerCase().includes(w)),
              ),
            )
          }
          if (fn !== 'say_in_chat') wrote.push({ fn, args: JSON.stringify(args).slice(0, 900) })
          return Promise.resolve(null)
        },
      }
      const photo = e.photo && {
        mime: 'image/jpeg',
        data: btoa(
          new Uint8Array(
            await (await fetch(new URL(`./photos/${e.photo}`, import.meta.url))).arrayBuffer(),
          ).reduce((s, b) => s + String.fromCharCode(b), ''),
        ),
      }
      const answer = await chat(deps, {
        id: crypto.randomUUID(),
        text: e.say,
        open: e.open,
        ...(photo ? { photo } : {}),
      }).catch((x) => ({
        ok: false as const,
        reason: String((x as { reason?: string }).reason ?? x),
      }))
      const m = answer.ok ? answer.message : null
      return {
        say: e.say,
        want: e.want,
        ms: Date.now() - started,
        text: m?.text ?? answer,
        cards: m?.cards.map((c) =>
          c.kind === 'recipe'
            ? `recipe: ${c.recipe.name} ${c.recipe.lines.length} lines ${c.recipe.steps.length} steps`
            : c.kind === 'web' ||
                c.kind === 'routine' ||
                c.kind === 'routines' ||
                c.kind === 'photo'
              ? c
              : `${c.kind}: ${(c.kind === 'confirm' ? c.choices : c.items).map((i) => `${i.type} "${i.title}" ${i.when} ${'why' in i ? (i.why ?? '') : ''}`).join(' | ')}`,
        ),
        calls,
        wrote: wrote.map((w) => (w.fn === 'write_variation' ? w : w.fn)),
      }
    }),
  )
  return Response.json(out)
})
