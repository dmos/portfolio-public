import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { Page } from '../utils/types';
import styles from './Header.module.css';

interface HeaderProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  setMobileMenuOpen: (open: boolean) => void;
}

// Custom event names for communication with BackButton
const BACK_BUTTON_STICKY_EVENT = 'backButtonSticky';
const BACK_BUTTON_UNSTICKY_EVENT = 'backButtonUnsticky';

export const Header: React.FC<HeaderProps> = ({ activePage, setActivePage, setMobileMenuOpen }) => {
  const [isMenuButtonVisible, setIsMenuButtonVisible] = useState(true);
  const [isBackButtonSticky, setIsBackButtonSticky] = useState(false);

  useEffect(() => {
    const handleSticky = () => {
      setIsMenuButtonVisible(false);
      setIsBackButtonSticky(true);
    };

    const handleUnsticky = () => {
      setIsMenuButtonVisible(true);
      setIsBackButtonSticky(false);
    };

    window.addEventListener(BACK_BUTTON_STICKY_EVENT, handleSticky);
    window.addEventListener(BACK_BUTTON_UNSTICKY_EVENT, handleUnsticky);

    return () => {
      window.removeEventListener(BACK_BUTTON_STICKY_EVENT, handleSticky);
      window.removeEventListener(BACK_BUTTON_UNSTICKY_EVENT, handleUnsticky);
    };
  }, []);

  return (
      <nav className={styles.header}>
         <div className="header-menu-wrapper">
             <button 
                onClick={() => setMobileMenuOpen(true)}
                className={`header-menu-button ${!isMenuButtonVisible ? 'header-menu-button--hidden' : ''}`}
             >
                <div className="header-menu-icon-box">
                    <Menu size={20} strokeWidth={3} />
                </div>
                <span className="header-menu-text">Menu</span>
             </button>
         </div>

         <div 
            className={styles.logo}
            onClick={() => setActivePage(Page.HOME)}
         >
            <span className={styles.logoText}>
              {isBackButtonSticky && activePage === Page.EXPERIENCE 
                ? 'Experience' 
                : isBackButtonSticky && activePage === Page.CASE_STUDIES
                ? 'Selected Work'
                : 'Portfolio'}
            </span>
         </div>

         <div className={styles.actions}>
            <a
                href="/blog/"
                className={styles.askAiButton}
            >
                Blog
            </a>
            <a 
                href="https://www.linkedin.com/in/alexanderzeh/" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.askAiButton}
            >
                LinkedIn
            </a>
            <a
                href="mailto:hi@alexzeh.com?subject=Contact%20Alexander%20Zeh"
                className={styles.contactButton}
            >
                Contact
            </a>
         </div>
      </nav>
  );
};
