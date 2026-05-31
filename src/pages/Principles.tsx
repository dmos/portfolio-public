import React from 'react';
import { Section } from '../components/Section';
import { principles, leadershipValues } from '../utils/data';
import { BackButton } from '../components/BackButton';
import { Page } from '../utils/types';
import styles from './Principles.module.css';

interface PrinciplesProps {
  onBack: (page: Page) => void;
}

export const Principles: React.FC<PrinciplesProps> = ({ onBack }) => {
  return (
      <>
        <Section title="Principles" subtitle="Operating System">
          <BackButton onClick={() => onBack(Page.HOME)} />
          <div className={styles.grid}>
            {principles.map((p, idx) => (
              <div key={idx} className={styles.card}>
                <div className={styles.cardContent}>
                  <div className={styles.leftCol}>
                    <span className={styles.number}>P.{idx + 1}</span>
                    <h3 className={styles.title}>{p.title}</h3>
                    <p className={styles.description}>{p.description}</p>
                  </div>
                  <div className={styles.rightCol}>
                    {p.example && (
                      <div className={styles.exampleBox}>
                          <h4 className={styles.exampleTitle}>In Practice</h4>
                          <p className={styles.exampleText}>{p.example}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.layoutGrid}>
              <div className={styles.valuesCol}>
                   <h3 className={styles.valuesTitle}>Leadership Values</h3>
                   <div className={styles.valuesList}>
                       {leadershipValues.map((val, i) => (
                           <div key={i} className={styles.valueItem}>
                               <h4 className={styles.valueTitle}>{val.title}</h4>
                               <p className={styles.valueDesc}>{val.desc}</p>
                           </div>
                       ))}
                   </div>
              </div>
          </div>
        </Section>
      </>
  );
};
