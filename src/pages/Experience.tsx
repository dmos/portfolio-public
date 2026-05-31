import React, { useEffect, useState } from 'react';
import { ExperienceCard } from '../components/ExperienceCard';
import { BackButton } from '../components/BackButton';
import { Page, ExperienceEntry } from '../utils/types';
import { getAllExperience } from '../utils/markdownToHtml';
import styles from './Experience.module.css';

interface ExperienceProps {
  onBack: (page: Page) => void;
  onSelectExperience?: (id: string) => void;
}

export const Experience: React.FC<ExperienceProps> = ({ onBack, onSelectExperience }) => {
  const [experienceData, setExperienceData] = useState<ExperienceEntry[]>([]);

  useEffect(() => {
    getAllExperience().then(experiences => {
      const entries: ExperienceEntry[] = experiences.map(exp => ({
        id: exp.frontmatter.id,
        title: exp.frontmatter.title,
        company: exp.frontmatter.company,
        location: exp.frontmatter.location,
        period: exp.frontmatter.period,
        summary: exp.frontmatter.summary,
        highlights: exp.frontmatter.highlights || [],
      }));
      setExperienceData(entries);
    });
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
           <h2 className={styles.title}>
              Experience
           </h2>
      </div>
      <BackButton onClick={() => onBack(Page.HOME)} />

      <div className={styles.content}>
        {experienceData.map((entry, idx) => (
          <ExperienceCard 
              key={entry.id} 
              data={entry} 
              index={idx}
              onClick={onSelectExperience ? () => onSelectExperience(entry.id) : undefined}
          />
        ))}
      </div>
    </div>
  );
};
