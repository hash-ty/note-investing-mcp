import * as z from 'zod/v4';

// The contract between the MCP tools and your content. You shouldn't need to edit this file.

export const ArticleSummary = z.object({
  slug: z.string(),
  title: z.string(),
  url: z.string(),
});

// Keep describe() before nullable(): it makes Zod emit anyOf instead of a type array, which some clients reject.
const field = z.string().describe('As published on the source page').nullable();

export const StateDetails = z.object({
  name: z.string(),
  foreclosureProcess: field,
  timeline: field,
  typicalCost: field,
  securityInstrument: field,
  taxSaleType: field,
  redemption: field,
  deficiencyJudgment: field,
  sourceUrl: z.string(),
  asOf: z.string().describe('Date the details were last reviewed, YYYY-MM-DD'),
});

export type ArticleSummary = z.infer<typeof ArticleSummary>;
export type StateDetails = z.infer<typeof StateDetails>;
export type Article = ArticleSummary & { markdown: string };

export interface ContentSource {
  /** Best matches first, at most `limit`. Return [] when nothing matches. */
  searchArticles(query: string, limit: number): Promise<ArticleSummary[]>;
  /** Return undefined when the slug doesn't exist or isn't public. */
  getArticle(slug: string): Promise<Article | undefined>;
  /** `code` is always two uppercase letters, e.g. "MI". */
  getState(code: string): Promise<StateDetails | undefined>;
}
