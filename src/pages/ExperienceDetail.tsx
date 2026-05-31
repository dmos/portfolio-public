import React, { useEffect, useState, useRef } from 'react';
import { BackButton } from '../components/BackButton';
import { ImageModal } from '../components/ImageModal';
import { getPageContent, MarkdownContent } from '../utils/markdownToHtml';
import styles from './ExperienceDetail.module.css';

interface ExperienceDetailProps {
  id: string;
  onBack: () => void;
}

export const ExperienceDetail: React.FC<ExperienceDetailProps> = ({ id, onBack }) => {
  const [data, setData] = useState<MarkdownContent | null>(null);
  const [modalImage, setModalImage] = useState<{ src: string; alt: string } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getPageContent(`experience-docs/${id}`).then(setData);
  }, [id]);

  useEffect(() => {
    if (!contentRef.current) return;

    const handleImageClick = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
        const img = target as HTMLImageElement;
        setModalImage({ src: img.src, alt: img.alt || 'Experience image' });
      }
    };

    contentRef.current.addEventListener('click', handleImageClick);

    return () => {
      contentRef.current?.removeEventListener('click', handleImageClick);
    };
  }, [data]);

  if (!data) return null;

  const { frontmatter, html } = data;

  return (
    <>
      <div className={styles.container}>
          <header className={styles.header}>
              <span className={styles.experienceLabel}>{frontmatter.title}</span>
              <h1 className={styles.title}>
                  {frontmatter.company}
              </h1>
              {frontmatter.summary && (
                <p className={styles.deck}>{frontmatter.summary}</p>
              )}
          </header>

          <BackButton onClick={onBack} label="Back to Experience" />

          <div className={styles.grid}>
              {/* Main Content Column */}
              <div className={styles.contentCol} ref={contentRef}>
                  {frontmatter.highlights && frontmatter.highlights.length > 0 && (
                      <div className={styles.contextBox}>
                          <h4 className={styles.sectionTitle}>Key Highlights</h4>
                          <ul className={styles.highlightsList}>
                              {frontmatter.highlights.map((highlight: string, i: number) => (
                                  <li key={i} className={styles.highlightItem}>{highlight}</li>
                              ))}
                          </ul>
                      </div>
                  )}

                  <div 
                      className={styles.prose}
                      dangerouslySetInnerHTML={{ __html: html }} 
                  />
              </div>

            {/* Sidebar Column (Metadata) */}
            <div className={styles.sidebarCol}>
                <div className={styles.metaBox}>
                    <div>
                        <span className={styles.metaLabel}>Role</span>
                        <span className={styles.metaValue}>{frontmatter.title}</span>
                    </div>
                    
                    <div>
                        <span className={styles.metaLabel}>Location</span>
                        <span className={styles.metaValue}>{frontmatter.location}</span>
                    </div>

                    <div>
                        <span className={styles.metaLabel}>Period</span>
                        <span className={styles.metaValue}>{frontmatter.period}</span>
                    </div>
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
