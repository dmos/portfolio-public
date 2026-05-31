import React from 'react';
import { Layout } from 'lucide-react';
import { MarkdownContent } from '../utils/markdownToHtml';
import styles from './ProjectCard.module.css';

// Format category slug to display label
const formatCategory = (category: string): string => {
  const categoryLabels: Record<string, string> = {
    'strategic-vision': 'Strategic Vision',
    'research-insights': 'Research & Insights',
    'scaling-orgs': 'Scaling Organizations',
    'platform-evolution': 'Platform Evolution',
    'product-led-growth': 'Product-Led Growth',
  };
  return categoryLabels[category] || category;
};

// Format company name
const formatCompany = (company: string): string => {
  const companyLabels: Record<string, string> = {
    'manychat': 'Manychat',
    'mendix': 'Mendix',
  };
  return companyLabels[company] || company;
};

interface ProjectCardProps {
  data: MarkdownContent;
  index: number;
  onClick?: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ data, index, onClick }) => {
  const { frontmatter, html } = data;

  return (
    <div className={styles.card} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className={styles.grid}>
          {/* Left Column: Title & Role */}
          <div className={styles.leftCol}>
              <div>
                  <span className={styles.caseLabel}>{frontmatter.category ? formatCategory(frontmatter.category) : `Case 0${index + 1}`}</span>
                  <h3 className={styles.title}>{frontmatter.title}</h3>
                  
                  <div className={styles.metaGrid}>
                      <div className={styles.metaGroup}>
                          <span className={styles.metaLabel}>ROLE</span>
                          <span className={styles.role}>{frontmatter.role}</span>
                      </div>

                      <div className={styles.metaGroup}>
                          <span className={styles.metaLabel}>TEAM</span>
                          <span className={styles.role}>{frontmatter.team || "Design R&D"}</span>
                      </div>

                      <div className={styles.metaGroup}>
                          <span className={styles.metaLabel}>COMPANY</span>
                          <span className={styles.role}>{frontmatter.company ? formatCompany(frontmatter.company) : (frontmatter.organization || "Mendix")}</span>
                      </div>
                  </div>
              </div>
          </div>

          {/* Right Column: Details */}
          <div className={styles.rightCol}>
              <div>
                  <div className={styles.summaryBox}>
                      <p className={styles.summary}>{frontmatter.summary || frontmatter.tldr}</p>
                  </div>

                  {frontmatter.context && (
                    <div className={styles.context}>
                        <p className={styles.text}>{frontmatter.context}</p>
                    </div>
                  )}
              </div>

              {frontmatter.metrics && (
                  <div className={styles.metricsWrapper}>
                       <div className={styles.metricsGrid}>
                          {frontmatter.metrics.map((m: string, i: number) => (
                              <div key={i}>
                                  <span className={styles.metricValue}>{m}</span>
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
