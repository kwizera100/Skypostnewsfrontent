import { fetchArticles, buildRss } from '../_lib/feeds';

export const onRequestGet = async () => {
  const articles = await fetchArticles('fr');
  return new Response(buildRss(articles, 'fr'), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
