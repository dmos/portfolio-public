import React from 'react';
import { Page } from '../utils/types';
import { navItems } from '../utils/constants';
import styles from './Footer.module.css';

interface FooterProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActivePage }) => {
  return (
      <footer className={styles.footer}>
        <div className={styles.grid}>
            <div className={styles.col}>
                <h4 className={styles.sectionTitle}>Sitemap</h4>
                {navItems.map(item =>
                    item.href ? (
                      <a key={item.id} href={item.href} className={styles.link}>{item.label}</a>
                    ) : (
                      <button key={item.id} onClick={() => setActivePage(item.id as Page)} className={styles.linkButton}>{item.label}</button>
                    )
                )}
            </div>
            <div className={styles.col}>
                 <h4 className={styles.sectionTitle}>Connect</h4>
                 <a href="https://www.linkedin.com/in/alexanderzeh/" target="_blank" rel="noopener noreferrer" className={styles.link}>LinkedIn</a>
                 <a href="https://github.com/dmos/portfolio-public" target="_blank" rel="noopener noreferrer" className={styles.link}>View source</a>
            </div>
        </div>
        <div className={styles.bottomBar}>
            <h2 className={styles.brand}>
                <span className={styles.brandLine}>Alexander</span>
                <span className={styles.brandLine}>
                  Zeh<span className={styles.brandDot}>.</span>
                </span>
            </h2>
            <div className={styles.meta}>
                <span>© 2026</span>
                <span>V2.0.1</span>
            </div>
        </div>
      </footer>
  );
};
