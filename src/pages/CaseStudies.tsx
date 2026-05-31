import React, { useEffect, useState } from 'react';
import { getAllCaseStudies, MarkdownContent } from '../utils/markdownToHtml';
import { ProjectCard } from '../components/ProjectCard';
import { BackButton } from '../components/BackButton';
import { Page } from '../utils/types';
import styles from './CaseStudies.module.css';

interface CaseStudiesProps {
  onSelectCase?: (id: string) => void;
  onBack: (page: Page) => void;
}

export const CaseStudies: React.FC<CaseStudiesProps> = ({ onSelectCase, onBack }) => {
  const [studies, setStudies] = useState<MarkdownContent[]>([]);

  useEffect(() => {
    getAllCaseStudies().then(setStudies);
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
           <h2 className={styles.title}>
              Selected<br/>Work
           </h2>
      </div>
      <BackButton onClick={() => onBack(Page.HOME)} />

      <div className={styles.content}>
        {studies.map((study, idx) => (
          <ProjectCard 
              key={idx} 
              data={study} 
              index={idx} 
              onClick={() => onSelectCase && study.frontmatter.id && onSelectCase(study.frontmatter.id)}
          />
        ))}
      </div>
    </div>
  );
};
