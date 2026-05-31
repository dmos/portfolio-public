import React from 'react';
import styles from './CTA.module.css';

export const CTA: React.FC = () => {
  return (
     <div className={styles.container}>
         <h4 className={styles.title}>Newsletter</h4>
         <p className={styles.description}>Join the "Strategy Campfire". No spam, just systems.</p>
         <div className={styles.form}>
             <input type="email" placeholder="YOUR@EMAIL.COM" className={styles.input} />
             <button className={styles.submitButton}>Submit</button>
         </div>
     </div>
  );
};
