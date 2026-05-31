import React from 'react';
import { teamExpectations } from '../utils/data';
import styles from './Testimonials.module.css';

export const Testimonials: React.FC = () => {
  return (
      <div className={styles.container}>
          <h3 className={styles.title}>What do you hope your teammates will lean on you for?</h3>
          <div className={styles.list}>
              {teamExpectations.map((text, i) => (
                  <p key={i} className={styles.item}>
                      {text}
                  </p>
              ))}
          </div>
      </div>
  );
};
