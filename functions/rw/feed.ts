import { fetchArticles, buildRss } from '../_lib/feeds';

export const onRequestGet = async () => {
  const articles = await fetchArticles('rw');
  return new Response(buildRss(articles, 'rw'), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
