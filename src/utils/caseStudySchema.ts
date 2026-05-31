/** Optional typed modules for case study frontmatter. */

export interface CaseStudyHeroMeta {
  index?: number;
  tags?: string[];
  year?: number | string;
}

export interface CaseStudyLiveLink {
  label: string;
  url: string;
}

export interface CaseStudyPrincipleItem {
  title: string;
  body: string;
}

export interface CaseStudyPrinciples {
  heading?: string;
  items: CaseStudyPrincipleItem[];
}

export interface CaseStudyMetaStrip {
  industry?: string;
  year?: number | string;
  teamSize?: string;
}

export interface CaseStudyStatItem {
  value: string;
  label: string;
}

export interface CaseStudyStats {
  intro?: string;
  items: CaseStudyStatItem[];
}

export interface CaseStudyProcessStep {
  title: string;
  body: string;
}

export interface CaseStudyProcess {
  heading?: string;
  steps: CaseStudyProcessStep[];
}

export interface CaseStudyMediaHighlight {
  caption: string;
  image: string;
}

export interface CaseStudyNextCase {
  id: string;
  title: string;
}

export interface CaseStudyFrontmatter {
  id: string;
  title: string;
  role: string;
  category: string;
  tldr: string;
  context: string;
  metrics?: string[];
  summary?: string;
  team?: string;
  company?: string;
  organization?: string;
  heroMeta?: CaseStudyHeroMeta;
  liveLink?: CaseStudyLiveLink;
  principles?: CaseStudyPrinciples;
  metaStrip?: CaseStudyMetaStrip;
  stats?: CaseStudyStats;
  process?: CaseStudyProcess;
  mediaHighlights?: CaseStudyMediaHighlight[];
  credits?: string;
  nextCase?: CaseStudyNextCase;
}

export function resolveCaseStudyImage(image: string): string {
  const encoded = image.split(' ').map(encodeURIComponent).join('%20');
  return `/images/case-studies/${encoded}`;
}

export function isCaseStudyFrontmatter(fm: Record<string, unknown>): boolean {
  return typeof fm.id === 'string' && typeof fm.title === 'string';
}
