/**
 * Export Utilities Module
 * 
 * Responsible for generating downloadable HTML files from portfolio data.
 * 
 * Features:
 * - Converts React portfolio state to standalone HTML
 * - Uses same modern CSS styling as preview
 * - Applies user-selected colors and fonts
 * - Includes responsive design for all devices
 * - Escapes all HTML to prevent injection
 * 
 * Usage:
 * downloadPortfolioHtml(portfolioContent, templateIdOrObject)
 * Triggers browser download of styled portfolio.html
 */

import { buildCustomPortfolioDocument } from './customTemplate.js';

const escapeHtml = (value) =>
  String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const isImageMedia = (item = {}) => item.mediaType?.startsWith('image/') || String(item.mediaUrl || '').startsWith('data:image/');
  const isPdfMedia = (item = {}) => item.mediaType === 'application/pdf' || String(item.mediaUrl || '').startsWith('data:application/pdf');

const TEMPLATE_PRIMARY_COLORS = {
  template1: '#6366f1',
  template2: '#7c3aed',
  template3: '#06b6d4',
  template4: '#f59e0b',
  template5: '#ec4899',
};

/**
 * Generate HTML for Template 2: Modern Dark Portfolio with Neon Accents
 * Full-featured export with hero, about, services, projects, contact, and footer
 */
export const generateTemplate2Html = (content, templateId = 'template2') => {
  const fullName = escapeHtml(content.personalInfo.fullName || 'Your Name');
  const role = escapeHtml(content.personalInfo.role || 'Your Role');
  const about = escapeHtml(content.personalInfo.about || 'Professional web designer and developer');
  const primaryColor = content.theme.primaryColor || TEMPLATE_PRIMARY_COLORS[templateId] || TEMPLATE_PRIMARY_COLORS.template2;
  const fontFamily = content.theme.fontFamily || 'Inter';
  
  const fontStack = {
    'Inter': '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Outfit': '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Georgia': '"Georgia", serif'
  }[fontFamily] || 'system-ui, sans-serif';

  const skills = (content.skills || []).filter(Boolean);
  const education = (content.education || []).filter((item) => item.school || item.degree || item.year);
  const projects = (content.projects || []).filter((item) => item.title || item.description);
  const achievements = (content.achievements || []).filter((item) => item.value || item.label);
  const certificates = (content.certificates || []).filter((item) => item.name || item.issuer);
  const socialLinks = (content.socialLinks || []).filter((item) => item.url);
  
  const profileImage = content.personalInfo.profileImage || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 400%22%3E%3Crect fill=%22%23333%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23666%22 font-size=%2248%22%3EProfile%3C/text%3E%3C/svg%3E';
  
  const defaultAchievements = [
    { value: '50+', label: 'Awards Won' },
    { value: '20+', label: 'Projects Done' },
    { value: '20+', label: 'Experience' },
    { value: '99%', label: 'Satisfaction' },
  ];
  const activeAchievements = achievements.length > 0 ? achievements : defaultAchievements;
  const experienceBadge = activeAchievements.find((item) => (item.label || '').toLowerCase().includes('experience'))?.value || '20+';
  const services = certificates.length > 0 ? certificates.slice(0, 6) : [];
  
  // Build services HTML
  const servicesHtml = services.length > 0
    ? `<section class="t2-services">
        <div class="t2-container">
          <h2 class="t2-section-title">Certificates</h2>
          <div class="t2-services-grid">
            ${services.map((service, index) => {
              const icons = ['⚡', '🎨', '💡', '🚀', '✨', '📱'];
              const viewUrlRaw = service.mediaUrl || service.certificateLink || '';
              const viewUrl = escapeHtml(viewUrlRaw);
              const isPdfView =
                service.mediaType === 'application/pdf' ||
                String(viewUrlRaw).startsWith('data:application/pdf') ||
                /\.pdf(\?|#|$)/i.test(String(viewUrlRaw));
              const downloadName = escapeHtml(service.mediaName || `${service.name || 'certificate'}.pdf`);
              return `<div class="t2-service-card">
              ${service.mediaUrl && isImageMedia(service) ? `<img src="${service.mediaUrl}" alt="" style="width:100%; height:120px; object-fit:cover; border-radius:8px; margin-bottom:12px;">` : `<div class="t2-service-icon" style="background-color: ${primaryColor}">${isPdfMedia(service) ? 'PDF' : icons[index % icons.length]}</div>`}
              <h3>${service.certificateLink ? `<a href="${escapeHtml(service.certificateLink)}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;">${escapeHtml(service.name || 'Certificate')} ↗</a>` : escapeHtml(service.name || 'Certificate')}</h3>
              <p>${escapeHtml(service.issuer || 'Verified certificate')}</p>
              ${viewUrl ? `<a href="${viewUrl}" ${isPdfView ? `download="${downloadName}"` : `target="_blank" rel="noopener noreferrer"`} class="t2-service-view">View</a>` : ''}
            </div>`;
            }).join('')}
          </div>
        </div>
      </section>`
    : '';

  // Build projects HTML
  const projectsHtml = projects.length > 0
    ? `<section class="t2-projects">
        <div class="t2-container">
          <h2 class="t2-section-title">Projects</h2>
          <div class="t2-projects-grid">
            ${projects.map((project, index) => `
              <div class="t2-project-card" style="border-color: ${primaryColor}">
                <div class="t2-project-header" style="background-color: ${primaryColor}">
                  <div class="t2-project-icon">💼</div>
                </div>
                <div class="t2-project-body">
                  <h3>${escapeHtml(project.title || 'Untitled')}</h3>
                  <p>${escapeHtml(project.description || '')}</p>
                  ${project.link ? `<a href="${escapeHtml(project.link)}" target="_blank" rel="noreferrer" class="t2-project-link" style="color: ${primaryColor}">View Project →</a>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>`
    : '';

  // Build contact HTML
  const hasContactInfo = socialLinks.length > 0 || content.personalInfo?.email || content.personalInfo?.phone;
  const contactHtml = hasContactInfo
    ? `<section class="t2-contact">
        <div class="t2-container">
          <h2 class="t2-section-title">Get In Touch</h2>
          <div class="t2-contact-links">
            ${content.personalInfo?.email ? `<a href="mailto:${escapeHtml(content.personalInfo.email)}" class="t2-contact-link" style="border-color: ${primaryColor}; color: ${primaryColor}">📧 ${escapeHtml(content.personalInfo.email)}</a>` : ''}
            ${content.personalInfo?.phone ? `<a href="tel:${escapeHtml(content.personalInfo.phone)}" class="t2-contact-link" style="border-color: ${primaryColor}; color: ${primaryColor}">📱 ${escapeHtml(content.personalInfo.phone)}</a>` : ''}
            ${socialLinks.map(link => `
              <a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer" class="t2-contact-link" style="border-color: ${primaryColor}; color: ${primaryColor}">
                ${escapeHtml(link.label || 'Link')}
              </a>
            `).join('')}
          </div>
        </div>
      </section>`
    : `<section class="t2-contact">
        <div class="t2-container">
          <h2 class="t2-section-title">Get In Touch</h2>
          <p style="color: var(--text-muted)">No contact information provided yet.</p>
        </div>
      </section>`;

  const skillsHtml = skills.length > 0
    ? `<div class="t2-about-education">
        <h3 class="t2-about-subtitle">Skills</h3>
        <div class="t2-education-list">
          ${skills.slice(0, 4).map((skill) => `
            <div class="t2-education-item">
              <strong>${escapeHtml(skill)}</strong>
            </div>
          `).join('')}
        </div>
      </div>`
    : '';

  const educationHtml = education.length > 0
    ? `<div class="t2-about-education">
        <h3 class="t2-about-subtitle">Education</h3>
        <div class="t2-education-list">
          ${education.map((item) => `
            <div class="t2-education-item">
              <strong>${escapeHtml(item.degree || 'Degree')}</strong>
              <span>${escapeHtml(item.school || 'Institution')}</span>
              ${item.year ? `<span class="t2-education-year">${escapeHtml(item.year)}</span>` : ''}
            </div>
          `).join('')}
        </div>
      </div>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${fullName} - Portfolio</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&family=Georgia:wght@400;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary-color: ${primaryColor};
      --font-stack: ${fontStack};
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      font-family: var(--font-stack);
      background: linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%);
      color: #ffffff;
      line-height: 1.6;
      font-size: 15px;
    }

    .t2-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    /* HEADER */
    .t2-header {
      background: rgba(15, 15, 15, 0.95);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding: 1.25rem 0;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .t2-header-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .t2-logo {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-color);
      letter-spacing: 0.05em;
    }

    .t2-nav-links {
      display: flex;
      gap: 2.5rem;
      flex: 1;
      justify-content: center;
    }

    .t2-nav-links a {
      text-decoration: none;
      color: rgba(255, 255, 255, 0.7);
      font-weight: 500;
      font-size: 0.95rem;
      transition: color 0.3s;
    }

    .t2-nav-links a:hover {
      color: var(--primary-color);
    }

    /* HERO SECTION */
    .t2-hero {
      padding: 6rem 2rem;
      min-height: 100vh;
      display: flex;
      align-items: center;
      background: linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 50%, rgba(255, 255, 255, 0.03) 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .t2-hero-container {
      max-width: 1400px;
      margin: 0 auto;
      width: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4rem;
      align-items: start;
    }

    .t2-hero-left {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .t2-hero-label {
      font-size: 0.85rem;
      color: var(--primary-color);
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .t2-hero-name {
      font-size: 3.5rem;
      font-weight: 800;
      line-height: 1.1;
      color: #ffffff;
      margin: 0;
      letter-spacing: -0.02em;
    }

    .t2-hero-role {
      font-size: 1.5rem;
      color: var(--primary-color);
      font-weight: 600;
      margin: 0;
    }

    .t2-hero-about {
      font-size: 1.1rem;
      color: rgba(255, 255, 255, 0.7);
      line-height: 1.8;
      margin: 0;
      max-width: 500px;
    }

    .t2-hero-buttons {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }

    .t2-btn-primary {
      padding: 1rem 2.5rem;
      background: var(--primary-color);
      color: #0f0f0f;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .t2-btn-primary:hover {
      transform: translateY(-2px);
      opacity: 0.9;
    }

    .t2-btn-secondary {
      padding: 1rem 2.5rem;
      background: transparent;
      border: 2px solid var(--primary-color);
      color: var(--primary-color);
      border-radius: 8px;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .t2-btn-secondary:hover {
      background: rgba(255, 255, 255, 0.05);
    }

    .t2-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 1.5rem;
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .t2-stat-item {
      text-align: center;
    }

    .t2-stat-number {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--primary-color);
    }

    .t2-stat-label {
      font-size: 0.85rem;
      color: rgba(255, 255, 255, 0.6);
      margin-top: 0.5rem;
    }

    .t2-hero-right {
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }

    .t2-profile-shape {
      width: 350px;
      height: 350px;
      border-radius: 20px;
      overflow: hidden;
      background: linear-gradient(135deg, var(--primary-color), rgba(255, 255, 255, 0.1));
      padding: 4px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    }

    .t2-profile-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 16px;
      display: block;
    }

    /* ABOUT SECTION */
    .t2-about {
      padding: 6rem 2rem;
      background: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .t2-about-container {
      max-width: 1400px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4rem;
      align-items: center;
    }

    .t2-section-title {
      font-size: 2.5rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 2rem;
    }

    .t2-about-text {
      font-size: 1.05rem;
      color: rgba(255, 255, 255, 0.7);
      line-height: 1.8;
      margin: 0 0 2rem 0;
    }

    .t2-checklist {
      display: grid;
      gap: 1rem;
    }

    .t2-checklist-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      color: rgba(255, 255, 255, 0.8);
      font-weight: 500;
    }

    .t2-check-icon {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      color: #0f0f0f;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      flex-shrink: 0;
    }

    .t2-about-education {
      margin-top: 2rem;
    }

    .t2-about-subtitle {
      font-size: 1.1rem;
      color: #ffffff;
      margin: 0 0 0.9rem 0;
    }

    .t2-education-list {
      display: grid;
      gap: 0.75rem;
    }

    .t2-education-item {
      display: grid;
      gap: 0.15rem;
      padding: 0.75rem 0.9rem;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.03);
      color: rgba(255, 255, 255, 0.78);
    }

    .t2-education-item strong {
      color: #ffffff;
      font-weight: 600;
    }

    .t2-education-year {
      color: var(--primary-color);
      font-weight: 600;
    }

    .t2-about-img {
      width: 100%;
      max-width: 300px;
      height: auto;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
    }

    /* EXPERIENCE BADGE */
    .t2-experience-badge {
      padding: 3rem 2rem;
      text-align: center;
      margin: 4rem 2rem;
      border-radius: 16px;
      max-width: 1400px;
      margin-left: auto;
      margin-right: auto;
      background: var(--primary-color);
      color: #0f0f0f;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    }

    .t2-experience-number {
      font-size: 3rem;
      font-weight: 800;
    }

    .t2-experience-text {
      font-size: 1.1rem;
      font-weight: 600;
    }

    /* SERVICES SECTION */
    .t2-services {
      padding: 6rem 2rem;
      background: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .t2-services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 2rem;
      margin-top: 3rem;
    }

    .t2-service-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-top: 3px solid var(--primary-color);
      border-radius: 12px;
      padding: 2rem;
      text-align: center;
      transition: all 0.3s;
    }

    .t2-service-card:hover {
      background: rgba(255, 255, 255, 0.08);
      transform: translateY(-8px);
    }

    .t2-service-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      margin: 0 auto 1rem;
    }

    .t2-service-card h3 {
      font-size: 1.25rem;
      color: #ffffff;
      margin: 0 0 0.75rem 0;
    }

    .t2-service-card p {
      color: rgba(255, 255, 255, 0.6);
      margin: 0;
      line-height: 1.6;
    }

    .t2-service-view {
      display: inline-flex;
      margin-top: 1rem;
      padding: 0.45rem 1rem;
      border: 1px solid var(--primary-color);
      border-radius: 999px;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.88rem;
      color: var(--primary-color);
      transition: all 0.2s;
    }

    .t2-service-view:hover {
      background: rgba(124, 58, 237, 0.2);
    }

    /* PROJECTS SECTION */
    .t2-projects {
      padding: 6rem 2rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .t2-projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 2rem;
      margin-top: 3rem;
    }

    .t2-project-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.3s;
    }

    .t2-project-card:hover {
      background: rgba(255, 255, 255, 0.08);
      transform: translateY(-8px);
    }

    .t2-project-header {
      padding: 2rem;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 150px;
    }

    .t2-project-icon {
      font-size: 2.5rem;
    }

    .t2-project-body {
      padding: 2rem;
    }

    .t2-project-card h3 {
      font-size: 1.25rem;
      color: #ffffff;
      margin: 0 0 0.75rem 0;
    }

    .t2-project-card p {
      color: rgba(255, 255, 255, 0.6);
      margin: 0 0 1rem 0;
    }

    .t2-project-link {
      text-decoration: none;
      font-weight: 600;
      display: inline-block;
      transition: all 0.3s;
    }

    .t2-project-link:hover {
      transform: translateX(4px);
    }

    /* CONTACT SECTION */
    .t2-contact {
      padding: 6rem 2rem;
      text-align: center;
      background: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .t2-contact-links {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
      justify-content: center;
      margin-top: 2.5rem;
    }

    .t2-contact-link {
      padding: 0.75rem 1.75rem;
      border: 2px solid var(--primary-color);
      background: transparent;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      transition: all 0.3s;
      display: inline-block;
    }

    .t2-contact-link:hover {
      background: var(--primary-color);
      color: #0f0f0f;
    }

    /* FOOTER */
    .t2-footer {
      background: rgba(0, 0, 0, 0.5);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding: 2rem;
      text-align: center;
      color: rgba(255, 255, 255, 0.6);
      font-size: 0.9rem;
    }

    /* RESPONSIVE */
    @media (max-width: 900px) {
      .t2-hero-container {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .t2-about-container {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .t2-hero-name {
        font-size: 2.5rem;
      }

      .t2-stats {
        grid-template-columns: repeat(3, 1fr);
      }

      .t2-profile-img {
        width: 280px;
        height: 280px;
      }

      .t2-profile-shape {
        width: 280px;
        height: 280px;
      }
    }

    @media (max-width: 768px) {
      .t2-hero-name {
        font-size: 2rem;
      }

      .t2-hero-role {
        font-size: 1.2rem;
      }

      .t2-stats {
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
        font-size: 0.9rem;
      }

      .t2-projects-grid {
        grid-template-columns: 1fr;
      }

      .t2-services-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .t2-nav-links {
        display: none;
      }
    }

    @media (max-width: 480px) {
      .t2-hero {
        padding: 2rem 1rem;
      }

      .t2-hero-name {
        font-size: 1.5rem;
      }

      .t2-hero-container {
        padding: 0;
      }

      .t2-stats {
        grid-template-columns: 1fr;
      }

      .t2-profile-img {
        width: 200px;
        height: 200px;
      }

      .t2-profile-shape {
        width: 200px;
        height: 200px;
      }
    }
  </style>
</head>
<body>
  <!-- Header -->
  <header class="t2-header">
    <div class="t2-header-container">
      <div class="t2-logo">Portfolio</div>
      <nav class="t2-nav-links">
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#services">Certificates</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
      </nav>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="t2-hero" id="home">
    <div class="t2-hero-container">
      <div class="t2-hero-left">
        <div class="t2-hero-label">i'm</div>
        <h1 class="t2-hero-name">${fullName}</h1>
        <p class="t2-hero-role">${role}</p>
        <p class="t2-hero-about">${about}</p>
        
        <div class="t2-hero-buttons">
          <button class="t2-btn-primary">Get Started</button>
          <button class="t2-btn-secondary">Learn More</button>
        </div>

        <div class="t2-stats">
          ${activeAchievements.map((item) => `
            <div class="t2-stat-item">
              <div class="t2-stat-number">${escapeHtml(item.value || '0')}</div>
              <div class="t2-stat-label">${escapeHtml(item.label || 'Achievement')}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="t2-hero-right">
        <div class="t2-profile-shape">
          <img src="${escapeHtml(profileImage)}" alt="Profile" class="t2-profile-img" />
        </div>
      </div>
    </div>
  </section>

  <!-- About Section -->
  <section class="t2-about" id="about">
    <div class="t2-about-container">
      <div>
        <h2 class="t2-section-title">About Me</h2>
        <p class="t2-about-text">${about}</p>
        ${educationHtml}
        ${skillsHtml}
      </div>
      <div>
        <img src="${escapeHtml(profileImage)}" alt="About" class="t2-about-img" />
      </div>
    </div>
  </section>

  <!-- Experience Badge -->
  <div class="t2-experience-badge">
    <div class="t2-experience-number">${experienceBadge.split(' ')[0]}</div>
    <div class="t2-experience-text">Years of<br>Professional Experience</div>
  </div>

  ${servicesHtml}
  ${projectsHtml}
  ${contactHtml}

  <!-- Footer -->
  <footer class="t2-footer">
    <p>&copy; 2024 ${fullName}. All rights reserved.</p>
    <p class="t2-footer-made">Made with <span style="color: ${primaryColor}">❤</span> by Portify</p>
  </footer>
</body>
</html>`;
};

export const generatePortfolioHtml = (content, templateName = 'Template1') => {
  const fullName = escapeHtml(content.personalInfo.fullName || 'Your Name');
  const role = escapeHtml(content.personalInfo.role || 'Your Role');
  const about = escapeHtml(content.personalInfo.about || 'Tell your story here.');
  const primaryColor = content.theme.primaryColor || '#6366f1';
  const fontFamily = content.theme.fontFamily || 'Inter';
  
  // Font stack based on selection
  const fontStack = {
    'Inter': '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Outfit': '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Georgia': '"Georgia", serif'
  }[fontFamily] || 'system-ui, sans-serif';

  // Filter data
  const skills = (content.skills || []).filter(Boolean);
  const education = (content.education || []).filter((item) => item.school || item.degree || item.year);
  const projects = (content.projects || []).filter((item) => item.title || item.description);
  const certificates = (content.certificates || []).filter((item) => item.name || item.issuer);
  const socialLinks = (content.socialLinks || []).filter((item) => item.url);

  // Build HTML sections
  const skillsHtml = skills.length > 0 
    ? `<section class="portfolio-section">
        <h2>Skills & Expertise</h2>
        <div class="skill-tags">
          ${skills.map(skill => `<span class="skill-tag">${escapeHtml(skill)}</span>`).join('')}
        </div>
      </section>`
    : '';

  const educationHtml = education.length > 0
    ? `<section class="portfolio-section">
        <h2>Education</h2>
        <div class="education-list">
          ${education.map(item => `
            <div class="education-item">
              <h3>${escapeHtml(item.degree || 'Degree')}</h3>
              <p class="institute">${escapeHtml(item.school || 'Institution')}</p>
              ${item.year ? `<p class="year">${escapeHtml(item.year)}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </section>`
    : '';

  const projectsHtml = projects.length > 0
    ? `<section class="portfolio-section">
        <h2>Featured Projects</h2>
        <div class="projects-grid">
          ${projects.map(project => `
            <article class="project-card">
              <h3>${escapeHtml(project.title || 'Project')}</h3>
              <p>${escapeHtml(project.description || '')}</p>
              ${project.link ? `<a href="${escapeHtml(project.link)}" target="_blank" rel="noreferrer" class="project-link">→ View Project</a>` : ''}
            </article>
          `).join('')}
        </div>
      </section>`
    : '';

  const certificatesHtml = certificates.length > 0
    ? `<section class="portfolio-section">
        <h2>Certifications</h2>
        <ul class="cert-list">
          ${certificates.map(cert => `
            <li>
              ${cert.mediaUrl ? (isImageMedia(cert)
                ? `<img src="${cert.mediaUrl}" alt="" style="width:24px; height:24px; border-radius:4px; margin-right:8px; display:inline-block; object-fit:cover;">`
                : `<span style="display:inline-block; margin-right:8px; font-size:12px; font-weight:700; color:#475569;">${isPdfMedia(cert) ? 'PDF' : 'DOC'}</span>`) : ''}
              ${cert.certificateLink ? `<a href="${escapeHtml(cert.certificateLink)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none; cursor:pointer;"><strong>${escapeHtml(cert.name || 'Certificate')}</strong> ↗</a>` : `<strong>${escapeHtml(cert.name || 'Certificate')}</strong>`}${cert.issuer ? ` — ${escapeHtml(cert.issuer)}` : ''}
            </li>
          `).join('')}
        </ul>
      </section>`
    : '';

  const socialHtml = (socialLinks.length > 0 || content.personalInfo?.email || content.personalInfo?.phone)
    ? `<section class="portfolio-section portfolio-social">
        <h2>Connect</h2>
        <div class="social-links">
          ${content.personalInfo?.email ? `<a href="mailto:${escapeHtml(content.personalInfo.email)}" class="social-link">📧 ${escapeHtml(content.personalInfo.email)}</a>` : ''}
          ${content.personalInfo?.phone ? `<a href="tel:${escapeHtml(content.personalInfo.phone)}" class="social-link">📱 ${escapeHtml(content.personalInfo.phone)}</a>` : ''}
          ${socialLinks.map(link => `
            <a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer" class="social-link">
              ${escapeHtml(link.label || 'Link')}
            </a>
          `).join('')}
        </div>
      </section>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${fullName} - Portfolio</title>
  <style>
    :root {
      --primary-color: ${primaryColor};
      --font-stack: ${fontStack};
      --text-dark: #0f172a;
      --text-muted: #475569;
      --text-light: #64748b;
      --bg-light: #f1f5f9;
      --bg-white: #ffffff;
      --border-color: #e2e8f0;
      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
      --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
      --shadow-lg: 0 8px 16px rgba(0, 0, 0, 0.1);
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      font-family: var(--font-stack);
      background-color: var(--bg-light);
      color: var(--text-dark);
      line-height: 1.6;
      font-size: 15px;
    }

    .portfolio-container {
      max-width: 960px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    /* HEADER SECTION */
    .portfolio-header {
      text-align: center;
      padding-bottom: 2rem;
      margin-bottom: 2.5rem;
      border-bottom: 1px solid var(--border-color);
    }

    .portfolio-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--primary-color);
      margin-bottom: 0.5rem;
      line-height: 1.2;
    }

    .portfolio-header .portfolio-role {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-muted);
      margin: 0.5rem 0 1rem 0;
    }

    .portfolio-header .portfolio-about {
      font-size: 1rem;
      color: var(--text-muted);
      max-width: 600px;
      margin: 0 auto;
      line-height: 1.8;
    }

    /* SECTIONS */
    .portfolio-section {
      margin-bottom: 2.5rem;
      border-top: 1px solid var(--border-color);
      padding-top: 1.5rem;
    }

    .portfolio-section:first-of-type {
      border-top: none;
      padding-top: 0;
    }

    .portfolio-section h2 {
      font-size: 1.5rem;
      font-weight: 650;
      margin: 0 0 1.25rem 0;
      letter-spacing: -0.01em;
      color: var(--text-dark);
    }

    /* SKILLS */
    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .skill-tag {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background: color-mix(in oklab, var(--primary-color) 10%, var(--bg-white));
      color: var(--primary-color);
      font-weight: 500;
      font-size: 0.9rem;
      border: 1px solid color-mix(in oklab, var(--primary-color) 30%, var(--bg-light));
      transition: all 0.2s ease;
    }

    .skill-tag:hover {
      background: color-mix(in oklab, var(--primary-color) 15%, var(--bg-white));
      border-color: var(--primary-color);
      transform: translateY(-1px);
    }

    /* EDUCATION */
    .education-list {
      display: grid;
      gap: 1.5rem;
    }

    .education-item {
      padding: 1.5rem;
      border-left: 3px solid var(--primary-color);
      background: color-mix(in oklab, var(--primary-color) 5%, var(--bg-white));
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .education-item:hover {
      box-shadow: var(--shadow-md);
    }

    .education-item h3 {
      font-size: 1.15rem;
      font-weight: 600;
      color: var(--primary-color);
      margin-bottom: 0.5rem;
    }

    .education-item .institute {
      color: var(--text-muted);
      font-weight: 500;
      margin-bottom: 0.25rem;
    }

    .education-item .year {
      color: var(--text-light);
      font-size: 0.9rem;
    }

    /* PROJECTS */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .project-card {
      background: var(--bg-white);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 1.5rem;
      transition: all 0.3s ease;
      display: flex;
      flex-direction: column;
    }

    .project-card:hover {
      border-color: var(--primary-color);
      box-shadow: var(--shadow-lg);
      transform: translateY(-4px);
    }

    .project-card h3 {
      font-size: 1.15rem;
      font-weight: 600;
      color: var(--primary-color);
      margin-bottom: 0.75rem;
    }

    .project-card p {
      color: var(--text-muted);
      flex: 1;
      margin-bottom: 1rem;
      line-height: 1.6;
      font-size: 0.95rem;
    }

    .project-link {
      color: var(--primary-color);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.95rem;
      display: inline-flex;
      align-items: center;
      transition: all 0.2s ease;
      width: fit-content;
    }

    .project-link:hover {
      transform: translateX(4px);
    }

    /* CERTIFICATES */
    .cert-list {
      list-style: none;
      display: grid;
      gap: 0.75rem;
    }

    .cert-list li {
      padding: 0.75rem 0;
      border-bottom: 1px solid var(--border-color);
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    .cert-list li:last-child {
      border-bottom: none;
    }

    .cert-list strong {
      color: var(--primary-color);
      font-weight: 600;
    }

    /* SOCIAL LINKS */
    .portfolio-social {
      border-top: 1px solid var(--border-color);
      padding-top: 1.5rem;
    }

    .social-links {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      justify-content: center;
    }

    .social-link {
      padding: 0.75rem 1.5rem;
      border: 2px solid var(--primary-color);
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      color: var(--primary-color);
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      font-size: 0.95rem;
    }

    .social-link:hover {
      background: var(--primary-color);
      color: var(--bg-white);
    }

    /* FOOTER */
    .portfolio-footer {
      margin-top: 3rem;
      padding-top: 2rem;
      border-top: 1px solid var(--border-color);
      text-align: center;
      color: var(--text-light);
      font-size: 0.85rem;
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
      .portfolio-container {
        padding: 30px 15px;
      }

      .portfolio-header h1 {
        font-size: 2rem;
      }

      .portfolio-section h2 {
        font-size: 1.25rem;
      }

      .projects-grid {
        grid-template-columns: 1fr;
      }

      .social-links {
        gap: 0.75rem;
      }

      .social-link {
        padding: 0.6rem 1.2rem;
        font-size: 0.9rem;
      }
    }

    @media (max-width: 480px) {
      .portfolio-container {
        padding: 20px 15px;
      }

      .portfolio-header h1 {
        font-size: 1.75rem;
      }

      .portfolio-header .portfolio-role {
        font-size: 1rem;
      }

      .portfolio-section h2 {
        font-size: 1.15rem;
      }

      .skill-tags {
        gap: 0.5rem;
      }

      .skill-tag {
        padding: 5px 10px;
        font-size: 0.85rem;
      }
    }
  </style>
</head>
<body>
  <div class="portfolio-container">
    <header class="portfolio-header">
      <h1>${fullName}</h1>
      <p class="portfolio-role">${role}</p>
      <p class="portfolio-about">${about}</p>
    </header>

    ${skillsHtml}
    ${educationHtml}
    ${projectsHtml}
    ${certificatesHtml}
    ${socialHtml}

    <footer class="portfolio-footer">
      <p>Portfolio created with <strong>Portify</strong></p>
    </footer>
  </div>
</body>
</html>`;
};

export const downloadPortfolioHtml = (content, templateRef) => {
  let html;

  const template =
    typeof templateRef === 'string' || templateRef == null ? { id: templateRef } : templateRef;
  const normalizedTemplate = String(template?.id || '').toLowerCase();

  if (template?.custom_html) {
    html = buildCustomPortfolioDocument(
      template.custom_html,
      template.custom_css || '',
      content
    );
  } else if (['template1', 'template2', 'template3', 'template4', 'template5'].includes(normalizedTemplate)) {
    html = generateTemplate2Html(content, normalizedTemplate);
  } else {
    html = generatePortfolioHtml(content, template?.name || normalizedTemplate);
  }
  
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = 'portfolio.html';
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};
