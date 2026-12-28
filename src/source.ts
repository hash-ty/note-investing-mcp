import { readFileSync } from 'node:fs';

export interface ArticleSummary { slug: string; title: string; url: string }
export interface Article extends ArticleSummary { text: string }
export interface StateDetails {
  name: string;
  foreclosureProcess: string;
  timeline: string;
  typicalCost: string;
  securityInstrument: string;
  taxSaleType: string;
  redemption: string;
  deficiencyJudgment: string;
  sourceUrl: string;
  asOf: string;
}

/** The only piece a site owner needs to implement against their own CMS or database. */
export interface ContentSource {
  searchArticles(query: string, limit: number): Promise<ArticleSummary[]>;
  getArticle(slug: string): Promise<Article | undefined>;
  getState(code: string): Promise<StateDetails | undefined>;
}

/** Demo source backed by the placeholder JSON in /data. */
export function sampleSource(): ContentSource {
  const load = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
  const articles: Article[] = load('articles.json');
  const states = new Map<string, StateDetails>(Object.entries(load('states.json')));
  return {
    async searchArticles(query, limit) {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      return articles
        .map(a => ({ a, score: terms.filter(t => `${a.title} ${a.text}`.toLowerCase().includes(t)).length }))
        .filter(h => h.score > 0)
        .sort((x, y) => y.score - x.score)
        .slice(0, limit)
        .map(({ a }) => ({ slug: a.slug, title: a.title, url: a.url }));
    },
    async getArticle(slug) { return articles.find(a => a.slug === slug); },
    async getState(code) { return states.get(code.toUpperCase()); },
  };
}
