import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/[*_~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog'))
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  const gallery = await getCollection('gallery');

  const blogItems = posts.map((post) => {
    const bodyText = stripMarkdown(post.body || '');
    const snippet =
      post.data.subtitle ||
      (bodyText.length > 140 ? bodyText.slice(0, 140).trimEnd() + '…' : bodyText);

    return {
      type: 'blog' as const,
      title: post.data.title,
      subtitle: post.data.subtitle || '',
      series: post.data.series || '',
      tags: post.data.tags,
      date: fmtDate(post.data.date),
      snippet,
      bodyText,
      href: `/blog/${post.id}/`,
    };
  });

  const galleryItems = gallery.map((entry) => ({
    type: 'gallery' as const,
    id: entry.id,
    title: entry.data.title || entry.data.caption || 'Ảnh',
    caption: entry.data.caption || '',
    date: entry.data.date || '',
    location: entry.data.location || '',
    camera: entry.data.camera || '',
    credit: entry.data.credit_name || '',
    thumb: entry.data.src,
    href: `/gallery/#${encodeURIComponent(entry.id)}`,
  }));

  return new Response(JSON.stringify([...blogItems, ...galleryItems]), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
