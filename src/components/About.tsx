import React, { useEffect, useState } from 'react';
import { Section } from './Section';
import { ProfilePortrait } from './ProfilePortrait';
import { getPageContent, MarkdownContent } from '../utils/markdownToHtml';
import styles from './About.module.css';

function profileImageSrc(filename: string): string {
  return `/images/profile/${encodeURIComponent(filename)}`;
}

export const About: React.FC = () => {
  const [data, setData] = useState<MarkdownContent | null>(null);

  useEffect(() => {
    getPageContent('about').then(setData);
  }, []);

  if (!data) return null;

  const photo = data.frontmatter.photo as string | undefined;
  const photoAlt = (data.frontmatter.photoAlt as string | undefined) || 'Alex Zeh';
  const photoCaption = (data.frontmatter.photoCaption as string | undefined) || 'Alexander Zeh';

  return (
    <Section
      title={data.frontmatter.title}
      subtitle={data.frontmatter.subtitle}
      borderTop={false}
      className={styles.section}
    >
      <div className={styles.grid}>
        <div className={styles.contentCol}>
          <div className={styles.prose} dangerouslySetInnerHTML={{ __html: data.html }} />
        </div>
        {photo && (
          <div className={styles.photoCol}>
            <ProfilePortrait
              src={profileImageSrc(photo)}
              alt={photoAlt}
              caption={photoCaption}
            />
          </div>
        )}
      </div>
    </Section>
  );
};
