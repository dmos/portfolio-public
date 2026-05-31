import React from 'react';
import styles from './Section.module.css';

interface SectionProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  borderTop?: boolean;
}

export const Section: React.FC<SectionProps> = ({ title, subtitle, children, className = "", borderTop = true }) => {
  return (
    <section className={`${styles.section} ${!borderTop ? styles.noBorder : ''} ${className}`}>
      <div className={styles.container}>
        {title && (
          <div className={styles.headerGrid}>
             {subtitle && (
               <div className={styles.subtitleCol}>
                 <span className={styles.subtitle}>{subtitle}</span>
               </div>
             )}
             <div className={styles.titleCol}>
                 <h2 className={styles.title}>{title}</h2>
             </div>
          </div>
        )}
        <div className={styles.content}>
          {children}
        </div>
      </div>
    </section>
  );
};
