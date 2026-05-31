import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  return rss({
    title: 'Alex Zeh · Blog',
    description: 'Thought leadership on design, intent, and systems judgment.',
    site: context.site!,
    xmlns: {
      dc: 'http://purl.org/dc/elements/1.1/',
    },
    customData: `<language>en-us</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? post.data.title,
      pubDate: post.data.pubDate,
      link: `/blog/${post.data.slug}/`,
      categories: [
        ...(post.data.category ? [post.data.category] : []),
        ...(post.data.tags ?? []),
        ...(post.data.series ? [post.data.series] : []),
      ],
      author: `dc:creator@alexzeh.com (Alex Zeh)`,
    })),
  });
}
