import React from 'react';
import styles from './ProfilePortrait.module.css';

interface ProfilePortraitProps {
  src: string;
  alt: string;
  caption?: string;
}

export const ProfilePortrait: React.FC<ProfilePortraitProps> = ({ src, alt, caption }) => {
  return (
    <figure className={styles.portrait}>
      <img className={styles.image} src={src} alt={alt} loading="lazy" decoding="async" />
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
};
