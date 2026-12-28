import type { Article, ContentSource, StateDetails } from './source';

// EDIT THIS FILE. Replace the placeholder data with calls to your CMS or database.
// Return only content that is already public on your site.

const articles: Article[] = [
  {
    slug: 'sample-due-diligence',
    title: 'Sample: due diligence checklist',
    url: 'https://example.com/articles/due-diligence',
    markdown: 'Placeholder article about due diligence. Not real content.',
  },
  {
    slug: 'sample-foreclosure',
    title: 'Sample: foreclosure overview',
    url: 'https://example.com/articles/foreclosure',
    markdown: 'Placeholder article about foreclosure. Not real content.',
  },
];

const states: Record<string, StateDetails> = {
  MI: {
    name: 'Michigan',
    foreclosureProcess: 'PLACEHOLDER',
    timeline: 'PLACEHOLDER',
    typicalCost: 'PLACEHOLDER',
    securityInstrument: 'PLACEHOLDER',
    taxSaleType: 'PLACEHOLDER',
    redemption: 'PLACEHOLDER',
    deficiencyJudgment: null, // use null for anything you don't have
    sourceUrl: 'https://example.com/states/michigan',
    asOf: '2026-01-01',
  },
};

export const content: ContentSource = {
  async searchArticles(query, limit) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return articles
      .map(a => ({ a, score: terms.filter(t => `${a.title} ${a.markdown}`.toLowerCase().includes(t)).length }))
      .filter(hit => hit.score > 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, limit)
      .map(({ a }) => ({ slug: a.slug, title: a.title, url: a.url }));
  },

  async getArticle(slug) {
    return articles.find(a => a.slug === slug);
  },

  async getState(code) {
    return Object.hasOwn(states, code) ? states[code] : undefined;
  },
};
