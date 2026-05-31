import { Page, NavItem } from './types';

export const navItems: NavItem[] = [
  { id: Page.HOME, label: 'Profile' },
  { id: Page.CASE_STUDIES, label: 'Case Studies' },
  { id: Page.EXPERIENCE, label: 'Experience' },
  { id: 'blog', label: 'Blog', href: '/blog/' },
  { id: Page.PRINCIPLES, label: 'Principles' },
  { id: Page.ABOUT, label: 'Bio' },
];

