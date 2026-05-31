import React, { useEffect, useState } from 'react';
import { Section } from '../components/Section';
import { ProfilePortrait } from '../components/ProfilePortrait';
import { getPageContent, MarkdownContent } from '../utils/markdownToHtml';
import { BackButton } from '../components/BackButton';
import { Page } from '../utils/types';
import styles from './Narrative.module.css';

interface NarrativeProps {
  onBack: (page: Page) => void;
}

function profileImageSrc(filename: string): string {
  return `/images/profile/${encodeURIComponent(filename)}`;
}

export const Narrative: React.FC<NarrativeProps> = ({ onBack }) => {
  const [data, setData] = useState<MarkdownContent | null>(null);
  const [aboutData, setAboutData] = useState<MarkdownContent | null>(null);

  useEffect(() => {
    Promise.all([getPageContent('narrative'), getPageContent('about')]).then(([narrative, about]) => {
      setData(narrative);
      setAboutData(about);
    });
  }, []);

  if (!data) return null;

  const photo = aboutData?.frontmatter.photo as string | undefined;
  const photoAlt = (aboutData?.frontmatter.photoAlt as string | undefined) || 'Alex Zeh';
  const caption =
    (aboutData?.frontmatter.photoCaption as string | undefined) || 'Alexander Zeh';

  return (
      <Section title={data.frontmatter.title} subtitle={data.frontmatter.subtitle}>
         <BackButton onClick={() => onBack(Page.HOME)} />
         <div className={styles.grid}>
           <div className={styles.contentCol}>
             <div 
                className={styles.prose}
                dangerouslySetInnerHTML={{ __html: data.html }}
             />
             
             <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Base</span>
                    <span className={styles.metaValue}>{data.frontmatter.base}</span>
                </div>
                <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Focus</span>
                    <span className={styles.metaValue}>{data.frontmatter.focus}</span>
                </div>
             </div>
           </div>

           <div className={styles.sidebarCol}>
              {photo && (
                <ProfilePortrait
                  src={profileImageSrc(photo)}
                  alt={photoAlt}
                  caption={caption}
                />
              )}
           </div>
         </div>
      </Section>
  );
};
