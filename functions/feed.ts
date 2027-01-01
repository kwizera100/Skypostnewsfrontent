import { fetchArticles, buildRss } from './_lib/feeds';

export const onRequestGet = async () => {
  const articles = await fetchArticles('en');
  return new Response(buildRss(articles, 'en'), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
