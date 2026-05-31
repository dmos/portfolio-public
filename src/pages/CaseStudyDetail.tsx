import React, { useEffect, useState, useRef } from 'react';
import { getPageContent, MarkdownContent } from '../utils/markdownToHtml';
import { CaseStudyFrontmatter } from '../utils/caseStudySchema';
import {
  CaseStudyHeroMeta,
  CaseStudyLiveLink,
  CaseStudyPrinciples,
  CaseStudyMetaStrip,
  CaseStudyStatsBand,
  CaseStudyProcess,
  CaseStudyMediaHighlights,
  CaseStudyCredits,
  CaseStudyNext,
  buildSidebarMeta,
} from '../components/case-study';
import { BackButton } from '../components/BackButton';
import { ImageModal } from '../components/ImageModal';
import styles from './CaseStudyDetail.module.css';

const formatCategory = (category: string): string => {
  const categoryLabels: Record<string, string> = {
    'strategic-vision': 'Strategic Vision',
    'research-insights': 'Research & Insights',
    'scaling-orgs': 'Scaling Organizations',
    'platform-evolution': 'Platform Evolution',
    'platform-strategy': 'Platform Strategy',
    'product-led-growth': 'Product-Led Growth',
  };
  return categoryLabels[category] || category;
};

interface CaseStudyDetailProps {
  id: string;
  onBack: () => void;
  onSelectCase?: (id: string) => void;
}

export const CaseStudyDetail: React.FC<CaseStudyDetailProps> = ({ id, onBack, onSelectCase }) => {
  const [data, setData] = useState<MarkdownContent | null>(null);
  const [modalImage, setModalImage] = useState<{ src: string; alt: string } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getPageContent(`case-studies/${id}`).then(setData);
  }, [id]);

  useEffect(() => {
    if (!contentRef.current) return;

    const handleImageClick = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
        const img = target as HTMLImageElement;
        setModalImage({ src: img.src, alt: img.alt || 'Case study image' });
      }
    };

    contentRef.current.addEventListener('click', handleImageClick);

    return () => {
      contentRef.current?.removeEventListener('click', handleImageClick);
    };
  }, [data]);

  if (!data) return null;

  const frontmatter = data.frontmatter as CaseStudyFrontmatter;
  const { html } = data;
  const { rows: sidebarRows, impactItems } = buildSidebarMeta(data.frontmatter);

  const handleImageClick = (src: string, alt: string) => {
    setModalImage({ src, alt });
  };

  const showRoleInSidebar = !sidebarRows.some((r) => r.label === 'Role');

  return (
    <>
      <div className={styles.container}>
        <header className={styles.header}>
          {frontmatter.heroMeta && <CaseStudyHeroMeta data={frontmatter.heroMeta} />}
          <span className={styles.caseLabel}>
            {frontmatter.category ? formatCategory(frontmatter.category) : 'Case Study'}
          </span>
          <h1 className={styles.title}>{frontmatter.title}</h1>
          {frontmatter.tldr && <p className={styles.deck}>{frontmatter.tldr}</p>}
          {frontmatter.liveLink && <CaseStudyLiveLink data={frontmatter.liveLink} />}
        </header>

        <BackButton onClick={onBack} label="Back to Index" />

        <div className={styles.grid}>
          <div className={styles.contentCol} ref={contentRef}>
            {frontmatter.principles && <CaseStudyPrinciples data={frontmatter.principles} />}

            {frontmatter.metaStrip && (
              <CaseStudyMetaStrip data={frontmatter.metaStrip} role={frontmatter.role} />
            )}

            {frontmatter.context && (
              <div className={styles.contextBox}>
                <h4 className={styles.sectionTitle}>Context</h4>
                <p className={styles.contextText}>{frontmatter.context}</p>
              </div>
            )}

            {frontmatter.stats && <CaseStudyStatsBand data={frontmatter.stats} />}

            <div className={styles.prose} dangerouslySetInnerHTML={{ __html: html }} />

            {frontmatter.mediaHighlights && (
              <CaseStudyMediaHighlights
                items={frontmatter.mediaHighlights}
                onImageClick={handleImageClick}
              />
            )}

            {frontmatter.process && <CaseStudyProcess data={frontmatter.process} />}

            {frontmatter.credits && <CaseStudyCredits text={frontmatter.credits} />}

            {frontmatter.nextCase && (
              <CaseStudyNext
                id={frontmatter.nextCase.id}
                title={frontmatter.nextCase.title}
                onSelect={onSelectCase}
              />
            )}
          </div>

          <div className={styles.sidebarCol}>
            <div className={styles.metaBox}>
              {sidebarRows.length > 0 ? (
                sidebarRows.map((row) => (
                  <div key={row.label}>
                    <span className={styles.metaLabel}>{row.label}</span>
                    <span className={styles.metaValue}>{row.value}</span>
                  </div>
                ))
              ) : (
                showRoleInSidebar && (
                  <div>
                    <span className={styles.metaLabel}>Role</span>
                    <span className={styles.metaValue}>{frontmatter.role}</span>
                  </div>
                )
              )}

              {impactItems.length > 0 && (
                <div>
                  <span className={styles.metaLabel}>Impact</span>
                  <div className={styles.impactList}>
                    {impactItems.map((m, i) => (
                      <span key={i} className={styles.impactItem}>
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {modalImage && (
        <ImageModal
          src={modalImage.src}
          alt={modalImage.alt}
          onClose={() => setModalImage(null)}
        />
      )}
    </>
  );
};
