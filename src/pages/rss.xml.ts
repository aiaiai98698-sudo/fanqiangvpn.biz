import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from '../config/site';

export async function GET(context: APIContext) {
  const guides = await getCollection('guides', ({ data }) => !data.draft);
  const reviews = await getCollection('reviews', ({ data }) => !data.draft);
  const wiki = await getCollection('wiki', ({ data }) => !data.draft);
  const diagnostics = await getCollection('diagnostics', ({ data }) => !data.draft);

  const items = [
    ...guides.map((g) => ({
      title: g.data.title,
      description: g.data.description,
      pubDate: new Date(g.data.publishedAt),
      link: `/${g.data.category}/${g.id.replace(/^(vpn|airports)\//, '')}/`,
    })),
    ...reviews.map((r) => ({
      title: r.data.title,
      description: r.data.description,
      pubDate: new Date(r.data.publishedAt),
      link: `/reviews/${r.id}/`,
    })),
    ...wiki.map((w) => ({
      title: w.data.title,
      description: w.data.description,
      pubDate: new Date(w.data.publishedAt),
      link: `/wiki/${w.id}/`,
    })),
    ...diagnostics.map((d) => ({
      title: d.data.title,
      description: d.data.description,
      pubDate: new Date(d.data.publishedAt),
      link: `/diagnostics/${d.id}/`,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${SITE.nameZh} (${SITE.nameEn})`,
    description: SITE.description,
    site: context.site ?? SITE.domain,
    items,
    customData: `<language>zh-cn</language>`,
  });
}
