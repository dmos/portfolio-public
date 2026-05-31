import React from 'react';
import {
  CaseStudyHeroMeta as HeroMetaType,
  CaseStudyLiveLink as LiveLinkType,
  CaseStudyPrinciples as PrinciplesType,
  CaseStudyMetaStrip as MetaStripType,
  CaseStudyStats as StatsType,
  CaseStudyProcess as ProcessType,
  CaseStudyMediaHighlight,
  resolveCaseStudyImage,
} from '../../utils/caseStudySchema';
import styles from './CaseStudyModules.module.css';

interface ImageClickHandler {
  onImageClick?: (src: string, alt: string) => void;
}

export const CaseStudyHeroMeta: React.FC<{ data: HeroMetaType }> = ({ data }) => {
  const parts: string[] = [];
  if (data.index != null) parts.push(`Nº${data.index}`);
  if (data.tags?.length) parts.push(...data.tags);
  if (data.year != null) parts.push(String(data.year));
  if (parts.length === 0) return null;

  return (
    <div className={styles.heroMeta} aria-label="Project metadata">
      {parts.map((part, i) => (
        <span key={i}>{part}</span>
      ))}
    </div>
  );
};

export const CaseStudyLiveLink: React.FC<{ data: LiveLinkType }> = ({ data }) => (
  <p className={styles.liveLinkWrap}>
    <a className={styles.liveLink} href={data.url} target="_blank" rel="noopener noreferrer">
      {data.label}
    </a>
  </p>
);

export const CaseStudyPrinciples: React.FC<{ data: PrinciplesType }> = ({ data }) => {
  if (!data.items?.length) return null;
  return (
    <section className={styles.principles} aria-labelledby="case-principles-heading">
      <h2 id="case-principles-heading" className={styles.moduleHeading}>
        {data.heading || 'Experience Principles'}
      </h2>
      <ul className={styles.principlesGrid}>
        {data.items.map((item, i) => (
          <li key={i} className={styles.principleCard}>
            <h3 className={styles.principleTitle}>{item.title}</h3>
            <p className={styles.principleBody}>{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const CaseStudyMetaStrip: React.FC<{ data: MetaStripType; role?: string }> = ({ data, role }) => {
  const items: { label: string; value: string }[] = [];
  if (data.industry) items.push({ label: 'Industry', value: data.industry });
  if (role) items.push({ label: 'Role', value: role });
  if (data.year != null) items.push({ label: 'Year', value: String(data.year) });
  if (data.teamSize) items.push({ label: 'Team', value: data.teamSize });
  if (items.length === 0) return null;

  return (
    <div className={styles.metaStrip} aria-label="Project facts">
      {items.map((item, i) => (
        <div key={i} className={styles.metaStripItem}>
          <span className={styles.metaStripLabel}>{item.label}</span>
          <span className={styles.metaStripValue}>{item.value}</span>
        </div>
      ))}
    </div>
  );
};

export const CaseStudyStatsBand: React.FC<{ data: StatsType }> = ({ data }) => {
  if (!data.items?.length) return null;
  return (
    <section className={styles.statsBand} aria-label="Impact metrics">
      {data.intro && <p className={styles.statsIntro}>{data.intro}</p>}
      <ul className={styles.statsGrid}>
        {data.items.map((item, i) => (
          <li key={i} className={styles.statItem}>
            <span className={styles.statValue}>{item.value}</span>
            <span className={styles.statLabel}>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const CaseStudyProcess: React.FC<{ data: ProcessType }> = ({ data }) => {
  if (!data.steps?.length) return null;
  return (
    <section className={styles.process} aria-labelledby="case-process-heading">
      <h2 id="case-process-heading" className={styles.moduleHeading}>
        {data.heading || 'Process'}
      </h2>
      <ol className={styles.processList}>
        {data.steps.map((step, i) => (
          <li key={i} className={styles.processStep}>
            <span className={styles.processIndex}>{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3 className={styles.processTitle}>{step.title}</h3>
              <p className={styles.processBody}>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export const CaseStudyMediaHighlights: React.FC<
  { items: CaseStudyMediaHighlight[] } & ImageClickHandler
> = ({ items, onImageClick }) => {
  if (!items?.length) return null;
  return (
    <section className={styles.mediaHighlights} aria-label="Feature highlights">
      {items.map((item, i) => {
        const src = resolveCaseStudyImage(item.image);
        return (
          <figure key={i} className={styles.mediaHighlight}>
            <img
              src={src}
              alt={item.caption}
              loading="lazy"
              onClick={() => onImageClick?.(src, item.caption)}
              className={onImageClick ? styles.clickableImage : undefined}
            />
            <figcaption>{item.caption}</figcaption>
          </figure>
        );
      })}
    </section>
  );
};

export const CaseStudyCredits: React.FC<{ text: string }> = ({ text }) => (
  <p className={styles.credits}>{text}</p>
);

export const CaseStudyNext: React.FC<{
  id: string;
  title: string;
  onSelect?: (id: string) => void;
}> = ({ id, title, onSelect }) => (
  <nav className={styles.nextCase} aria-label="Next case study">
    {onSelect ? (
      <button type="button" className={styles.nextCaseLink} onClick={() => onSelect(id)}>
        <span className={styles.nextCaseLabel}>Next</span>
        <span className={styles.nextCaseTitle}>{title}</span>
      </button>
    ) : (
      <span className={styles.nextCaseTitle}>{title}</span>
    )}
  </nav>
);

/** Sidebar rows derived from metaStrip + stats/metrics */
export interface SidebarMetaRow {
  label: string;
  value: string;
}

export function buildSidebarMeta(
  frontmatter: Record<string, unknown>
): { rows: SidebarMetaRow[]; impactItems: string[] } {
  const rows: SidebarMetaRow[] = [];
  const metaStrip = frontmatter.metaStrip as MetaStripType | undefined;

  if (metaStrip?.industry) rows.push({ label: 'Industry', value: metaStrip.industry });
  if (frontmatter.role) rows.push({ label: 'Role', value: String(frontmatter.role) });
  if (metaStrip?.year != null) rows.push({ label: 'Year', value: String(metaStrip.year) });
  if (metaStrip?.teamSize) rows.push({ label: 'Team', value: metaStrip.teamSize });
  else if (frontmatter.team) rows.push({ label: 'Team', value: String(frontmatter.team) });

  const stats = frontmatter.stats as StatsType | undefined;
  let impactItems: string[] = [];
  if (stats?.items?.length) {
    impactItems = stats.items.map((s) => `${s.value} — ${s.label}`);
  } else if (Array.isArray(frontmatter.metrics)) {
    impactItems = frontmatter.metrics as string[];
  }

  return { rows, impactItems };
}
