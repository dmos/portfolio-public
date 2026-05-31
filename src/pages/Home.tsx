import React from 'react';
import { Page } from '../utils/types';
import { Hero } from '../components/Hero';
import { About } from '../components/About';

interface HomeProps {
  setActivePage: (page: Page) => void;
}

export const Home: React.FC<HomeProps> = ({ setActivePage }) => {
  return (
      <>
        <Hero setActivePage={setActivePage} />
        <About />
      </>
  );
};
