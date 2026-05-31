import React from 'react';
import { X } from 'lucide-react';
import { Page } from '../utils/types';
import { navItems } from '../utils/constants';
import styles from './MobileMenu.module.css';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  activePage: Page;
  setActivePage: (page: Page) => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, setActivePage }) => {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
       <div className={styles.header}>
            <span className={styles.title}>Menu</span>
            <button onClick={onClose} className={styles.closeButton}>
                <X size={24} strokeWidth={3} />
            </button>
       </div>
       <div className={styles.nav}>
           {navItems.map((item, idx) => {
             const content = (
               <>
                 <span className={styles.number}>0{idx + 1}</span>
                 {item.label}
               </>
             );

             if (item.href) {
               return (
                 <a
                   key={item.id}
                   href={item.href}
                   className={styles.navItem}
                   onClick={onClose}
                 >
                   {content}
                 </a>
               );
             }

             return (
               <button
                 key={item.id}
                 type="button"
                 onClick={() => setActivePage(item.id as Page)}
                 className={styles.navItem}
               >
                 {content}
               </button>
             );
           })}
       </div>
    </div>
  );
};
