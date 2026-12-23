import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../consts';

export async function GET(context) {
  const posts = (await getCollection('blog')).filter((p) => !p.data.draft);
  return rss({
    title: SITE.title,
    description: SITE.description || SITE.title,
    site: context.site,
    items: posts
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
      .map((post) => ({
        title: post.data.title,
        description: post.data.subtitle || '',
        pubDate: post.data.date,
        link: `/blog/${post.id}/`,
      })),
    customData: `<language>vi</language>`,
  });
}
