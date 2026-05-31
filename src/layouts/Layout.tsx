import React, { useState, useEffect } from 'react';
import { Page } from '../utils/types';
import { Header } from '../components/Header';
import { MobileMenu } from '../components/MobileMenu';
import { Footer } from '../components/Footer';

interface LayoutProps {
  children: React.ReactNode;
  activePage: Page;
  setActivePage: (page: Page) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activePage, setActivePage }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activePage]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen" style={{ 
      backgroundColor: 'var(--color-bg-primary)',
      color: 'var(--color-text-primary)',
      fontFamily: 'var(--font-sans)'
    }}>
      <Header 
        activePage={activePage} 
        setActivePage={setActivePage} 
        setMobileMenuOpen={setMobileMenuOpen} 
      />
      
      <MobileMenu 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main>
         {children}
      </main>

      <Footer activePage={activePage} setActivePage={setActivePage} />
    </div>
  );
};

