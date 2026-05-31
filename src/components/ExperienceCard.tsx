import React from 'react';
import { ExperienceEntry } from '../utils/types';
import styles from './ExperienceCard.module.css';

interface ExperienceCardProps {
  data: ExperienceEntry;
  index: number;
  onClick?: () => void;
}

export const ExperienceCard: React.FC<ExperienceCardProps> = ({ data, index, onClick }) => {
  return (
    <div className={styles.card} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className={styles.grid}>
          {/* Left Column: Title & Role */}
          <div className={styles.leftCol}>
              <div>
                  <span className={styles.periodLabel}>{data.period}</span>
                  <h3 className={styles.title}>{data.title}</h3>
                  
                  <div className={styles.metaGrid}>
                      <div className={styles.metaGroup}>
                          <span className={styles.metaLabel}>COMPANY</span>
                          <span className={styles.metaValue}>{data.company}</span>
                      </div>

                      <div className={styles.metaGroup}>
                          <span className={styles.metaLabel}>LOCATION</span>
                          <span className={styles.metaValue}>{data.location}</span>
                      </div>
                  </div>
              </div>
          </div>

          {/* Right Column: Details */}
          <div className={styles.rightCol}>
              <div>
                  <div className={styles.summaryBox}>
                      <p className={styles.summary}>{data.summary}</p>
                  </div>
              </div>

              {data.highlights && data.highlights.length > 0 && (
                  <div className={styles.highlightsWrapper}>
                       <div className={styles.highlightsGrid}>
                          {data.highlights.map((highlight: string, i: number) => (
                              <div key={i}>
                                  <span className={styles.highlightValue}>{highlight}</span>
                              </div>
                          ))}
                       </div>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};
