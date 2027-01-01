import { LANGS, fetchArticles, fetchCategories, buildSitemap } from './_lib/feeds';

export const onRequestGet = async () => {
  const [categories, ...articlesByLang] = await Promise.all([
    fetchCategories(),
    ...LANGS.map(l => fetchArticles(l.code)),
  ]);
  return new Response(buildSitemap(categories, articlesByLang), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
    },
  });
};
