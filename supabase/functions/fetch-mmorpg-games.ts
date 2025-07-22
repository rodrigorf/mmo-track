import { serve } from 'std/server'
import { createClient } from '@supabase/supabase-js'
import { DOMParser } from "https://deno.land/x/deno_dom/deno-dom-wasm.ts"

serve(async (_req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Busca a página
  const res = await fetch('https://mmorpg.blog/games/all-games/')
  const html = await res.text()

  // Parse do HTML com deno_dom
  const doc = new DOMParser().parseFromString(html, "text/html")
  if (!doc) {
    return new Response(JSON.stringify({ error: "Failed to parse HTML" }), { status: 500 })
  }

  const games: any[] = []
  const posts = doc.querySelectorAll('.blog_list_post_style')
  for (const post of posts) {
    const thumbnail = post.querySelector('.image-post-thumb img')?.getAttribute('src') ?? ''
    const name = post.querySelector('h3.image-post-title a')?.textContent.trim() ?? ''
    const summary = post.querySelector('.large_post_content p')?.textContent.trim() ?? ''

    if (name) {
      games.push({ name, thumbnail, summary })
    }
  }

  // Upsert no Supabase
  for (const game of games) {
    await supabase.from('games').upsert(game, { onConflict: 'name' })
  }

  return new Response(
    JSON.stringify({ imported: games.length }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})