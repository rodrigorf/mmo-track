// @ts-ignore
const fetch = require('node-fetch');
const { createClient } = require('@supabase/supabase-js');
const cheerio = require('cheerio');

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
  const res = await fetch('https://mmorpg.blog/games/all-games/');
  const html = await res.text();

  const $ = cheerio.load(html);
  const games: any[] = [];

  $('.blog_list_post_style').each((_: any, el: any) => {
    const thumbnail = $(el).find('.image-post-thumb img').attr('src') || '';
    const name = $(el).find('h3.image-post-title a').text().trim();
    const summary = $(el).find('.large_post_content p').text().trim();

    if (name) {
      const game = { name, thumbnail, summary };
      games.push(game);
      // Loga os detalhes de cada game
      console.log(game);
    }
  });

  for (const game of games) {
    const { error } = await supabase.from('games').upsert(game, { onConflict: 'name' });
    if (error) {
      console.error('Erro ao inserir:', game, error);
    }
  }

  console.log(`Imported ${games.length} games`);
}

main();