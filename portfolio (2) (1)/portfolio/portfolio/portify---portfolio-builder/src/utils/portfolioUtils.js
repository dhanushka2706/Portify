/**
 * Portfolio Utilities Module
 * 
 * Provides:
 * - Template registry (TEMPLATE_OPTIONS): 5 modern portfolio templates
 * - Portfolio data structure factory (createDefaultPortfolioContent)
 * - Array manipulation helpers (addItem, removeAtIndex, replaceAtIndex)
 * - Data safety (normalizePortfolioContent)
 * - Template lookup (getTemplateById)
 * 
 * DATA STRUCTURE:
 * Portfolio content object contains:
 * - personalInfo: { fullName, role, about }
 * - skills: [strings]
 * - education: [{ degree, school, year }]
 * - projects: [{ title, description, link }]
 * - achievements: [{ value, label }]
 * - certificates: [{ name, issuer, certificateLink, mediaUrl, mediaType, mediaName, mediaSize }]
 * - socialLinks: [{ label, url }]
 * - theme: { primaryColor, fontFamily }
 */

export const TEMPLATE_OPTIONS = [
  {
    id: 'template1',
    name: 'Template1',
    description: 'Modern hero layout with navigation and profile image.',
    preview_url: '/template-previews/template1.svg',
  },
  {
    id: 'template2',
    name: 'Template2',
    description: 'Modern dark portfolio with neon accents, hero section, and dynamic content.',
    preview_url: '/template-previews/template2.svg',
  },
  {
    id: 'template3',
    name: 'Template3',
    description: 'Elegant dark theme for showcasing projects.',
    preview_url: '/template-previews/template3.svg',
  },
  {
    id: 'template4',
    name: 'Template4',
    description: 'Minimal timeline style with strong typography.',
    preview_url: '/template-previews/template4.svg',
  },
  {
    id: 'template5',
    name: 'Template5',
    description: 'Colorful modern layout with spotlight cards.',
    preview_url: '/template-previews/template5.svg',
  },
];

export const DEFAULT_TEMPLATE_COLORS = {
  template1: '#6366f1',
  template2: '#7c3aed',
  template3: '#06b6d4',
  template4: '#f59e0b',
  template5: '#ec4899',
};

export const createDefaultPortfolioContent = () => ({
  personalInfo: { fullName: '', role: '', about: '', profileImage: '', email: '', phone: '' },
  skills: [''],
  education: [{ school: '', degree: '', year: '' }],
  projects: [
    {
      title: 'E-Commerce Analytics Dashboard',
      description: 'Built a responsive dashboard with KPI cards, charts, and role-based access to track sales and customer insights.',
      link: 'https://github.com/yourname/ecommerce-analytics-dashboard',
    },
    {
      title: 'AI Resume Screening Tool',
      description: 'Developed an NLP-based screening app that ranks resumes using skill matching and semantic scoring.',
      link: 'https://github.com/yourname/ai-resume-screening',
    },
    {
      title: 'Portfolio Builder Platform',
      description: 'Created a portfolio builder with live preview, template switching, export, and publish features.',
      link: 'https://github.com/yourname/portfolio-builder',
    },
  ],
  achievements: [
    { value: '50+', label: 'Awards Won' },
    { value: '20+', label: 'Projects Done' },
    { value: '20+', label: 'Experience' },
    { value: '99%', label: 'Satisfaction' },
  ],
  certificates: [
    { name: 'Google Data Analytics Professional Certificate', issuer: 'Google / Coursera', certificateLink: '', mediaUrl: '', mediaType: '', mediaName: '', mediaSize: 0 },
    { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', certificateLink: '', mediaUrl: '', mediaType: '', mediaName: '', mediaSize: 0 },
    { name: 'Meta Front-End Developer Professional Certificate', issuer: 'Meta / Coursera', certificateLink: '', mediaUrl: '', mediaType: '', mediaName: '', mediaSize: 0 },
    { name: 'IBM Data Science Professional Certificate', issuer: 'IBM / Coursera', certificateLink: '', mediaUrl: '', mediaType: '', mediaName: '', mediaSize: 0 },
  ],
  socialLinks: [{ label: 'GitHub', url: '' }],
  theme: { primaryColor: '#7c3aed', fontFamily: 'Inter' },
});

export const normalizePortfolioContent = (raw) => {
  const fallback = createDefaultPortfolioContent();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  return {
    personalInfo: {
      fullName: raw.personalInfo?.fullName || '',
      role: raw.personalInfo?.role || '',
      about: raw.personalInfo?.about || '',
      profileImage: raw.personalInfo?.profileImage || '',
      email: raw.personalInfo?.email || '',
      phone: raw.personalInfo?.phone || '',
    },
    skills: Array.isArray(raw.skills) ? raw.skills : fallback.skills,
    education: Array.isArray(raw.education) ? raw.education : fallback.education,
    projects: Array.isArray(raw.projects) ? raw.projects : fallback.projects,
    achievements: Array.isArray(raw.achievements) ? raw.achievements : fallback.achievements,
    certificates: Array.isArray(raw.certificates) ? raw.certificates : fallback.certificates,
    socialLinks: Array.isArray(raw.socialLinks) ? raw.socialLinks : fallback.socialLinks,
    theme: {
      primaryColor: raw.theme?.primaryColor || fallback.theme.primaryColor,
      fontFamily: raw.theme?.fontFamily || fallback.theme.fontFamily,
    },
  };
};

export const replaceAtIndex = (list, index, value) =>
  list.map((item, currentIndex) => (currentIndex === index ? value : item));

export const removeAtIndex = (list, index) => list.filter((_, currentIndex) => currentIndex !== index);

export const addItem = (list, itemFactory) => [...list, itemFactory()];

export const getTemplateById = (templateId, dynamicTemplates = []) => {
  const id = String(templateId ?? '');
  const fromStatic = TEMPLATE_OPTIONS.find((template) => String(template.id) === id);
  if (fromStatic) return fromStatic;
  const fromDynamic = dynamicTemplates.find((template) => String(template.id) === id);
  if (fromDynamic) return fromDynamic;
  return TEMPLATE_OPTIONS[0];
};

export const getDefaultTemplateColor = (templateId) =>
  DEFAULT_TEMPLATE_COLORS[templateId] || DEFAULT_TEMPLATE_COLORS.template1;
