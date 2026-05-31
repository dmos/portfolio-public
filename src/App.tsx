import React, { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Page } from './utils/types';
import { Layout } from './layouts/Layout';
import { Home } from './pages/Home';
import { Principles } from './pages/Principles';
import { CaseStudies } from './pages/CaseStudies';
import { CaseStudyDetail } from './pages/CaseStudyDetail';
import { Experience } from './pages/Experience';
import { ExperienceDetail } from './pages/ExperienceDetail';
import { Narrative } from './pages/Narrative';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>(Page.HOME);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(null);

  const handleCaseSelect = (id: string) => {
    setSelectedCaseId(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackToWork = () => {
    setSelectedCaseId(null);
    setActivePage(Page.CASE_STUDIES);
  };

  const handleExperienceSelect = (id: string) => {
    setSelectedExperienceId(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackToExperience = () => {
    setSelectedExperienceId(null);
    setActivePage(Page.EXPERIENCE);
  };

  const handlePageChange = (page: Page) => {
    setActivePage(page);
    setSelectedCaseId(null);
    setSelectedExperienceId(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const renderContent = () => {
    if (selectedCaseId) {
        return (
          <CaseStudyDetail
            id={selectedCaseId}
            onBack={handleBackToWork}
            onSelectCase={handleCaseSelect}
          />
        );
    }

    if (selectedExperienceId) {
        return <ExperienceDetail id={selectedExperienceId} onBack={handleBackToExperience} />;
    }

    switch (activePage) {
      case Page.HOME:
        return <Home setActivePage={handlePageChange} />;
      case Page.PRINCIPLES:
        return <Principles onBack={handlePageChange} />;
      case Page.CASE_STUDIES:
        // We need to pass the selection handler down to CaseStudies -> ProjectCard
        return <CaseStudies onSelectCase={handleCaseSelect} onBack={handlePageChange} />;
      case Page.EXPERIENCE:
        return <Experience onBack={handlePageChange} onSelectExperience={handleExperienceSelect} />;
      case Page.ABOUT:
        return <Narrative onBack={handlePageChange} />;
      default:
        return <Home setActivePage={handlePageChange} />;
    }
  };

  return (
    <>
      <Layout activePage={activePage} setActivePage={handlePageChange}>
         {renderContent()}
      </Layout>
      <Analytics />
    </>
  );
};

export default App;
