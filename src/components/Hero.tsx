import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Page } from '../utils/types';
import { summary } from '../utils/data';
import styles from './Hero.module.css';

interface HeroProps {
  setActivePage: (page: Page) => void;
}

export const Hero: React.FC<HeroProps> = ({ setActivePage }) => {
  return (
    <header className={styles.hero}>
      <div className={styles.container}>
        <div className={styles.grid}>
            <div className={styles.contentCol}>
                <h1 className={styles.title}>
                  <span className={styles.titleLine}>Alexander</span>
                  <span className={styles.titleLine}>
                    Zeh<span className={styles.titleDot}>.</span>
                  </span>
                </h1>
                <p className={styles.lede}>{summary.body}</p>
                <div className={styles.actions}>
                    <button 
                        onClick={() => setActivePage(Page.CASE_STUDIES)}
                        className={`${styles.ctaButton} ${styles.ctaPrimary}`}
                    >
                        <span>Work</span>
                        <ArrowRight className={styles.icon} />
                    </button>
                    <button 
                        onClick={() => setActivePage(Page.EXPERIENCE)}
                        className={`${styles.ctaButton} ${styles.ctaSecondary}`}
                    >
                        <span>Experience</span>
                        <ArrowRight className={styles.icon} />
                    </button>
                </div>
            </div>
        </div>
      </div>
    </header>
  );
};
