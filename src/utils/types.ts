export interface NavItem {
  id: string;
  label: string;
  href?: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  role: string;
  summary: string;
  metrics: string[];
  context: string;
  problem: string;
  strategy: string;
  results: string;
}

export interface Principle {
  title: string;
  description: string;
  example: string;
}

export interface Framework {
  title: string;
  description: string;
  visualDesc: string; 
}

export enum Page {
  HOME = 'home',
  PRINCIPLES = 'principles',
  CASE_STUDIES = 'case_studies',
  EXPERIENCE = 'experience',
  ABOUT = 'about',
}

export interface ExperienceEntry {
  id: string;
  title: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
}
