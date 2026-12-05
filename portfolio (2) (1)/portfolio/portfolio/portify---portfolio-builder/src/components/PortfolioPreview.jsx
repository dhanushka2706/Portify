/**
 * PortfolioPreview Component
 * 
 * Live preview renderer for portfolio builder editor.
 * Displays one of 5 modern portfolio templates with user data.
 * 
 * TEMPLATES:
 * - Template1: Modern centered card layout with skill tags and project grid
 * - Template2: Two-column sidebar design for navigation and content
 * - Template3: Dark elegant theme emphasizing certifications
 * - Template4: Minimal timeline style with education focus
 * - Template5: Colorful spotlight cards with metrics and badges
 * 
 * PROPS:
 * - content: Portfolio data object with all sections
 * - templateId: Selected template ID (template1-template5)
 * - color: Primary color (hex) for theme accent
 * - fontFamily: Font choice (Inter, Outfit, Georgia)
 * 
 * BEHAVIOR:
 * - Updates instantly as user edits content
 * - Shows only sections with data (no empty placeholders)
 * - Respects responsive design on mobile
 * - Colors and fonts applied dynamically via CSS variables
 */

import React from 'react';
import { buildCustomPortfolioDocument } from '../utils/customTemplate.js';

// Helper filters for clean, filtered data
const skillItems = (skills = []) => skills.filter(Boolean);
const projectItems = (projects = []) => projects.filter((project) => project.title || project.description);
const educationItems = (education = []) => education.filter((item) => item.school || item.degree || item.year);
const certificateItems = (certificates = []) => certificates.filter((item) => item.name || item.issuer);
const socialItems = (socialLinks = []) => socialLinks.filter((item) => item.url);
const achievementItems = (achievements = []) => achievements.filter((item) => item?.value || item?.label);
const isImageMedia = (item = {}) => item.mediaType?.startsWith('image/') || String(item.mediaUrl || '').startsWith('data:image/');
const isPdfMedia = (item = {}) => item.mediaType === 'application/pdf' || String(item.mediaUrl || '').startsWith('data:application/pdf');

/**
 * Template 1: Modern Hero Layout with Navigation
 * Features: Navigation bar, hero section (left text + right blob image), clean sections
 */
const TemplateOne = ({ content, color, fontClass }) => {
  const skills = skillItems(content.skills);
  const projects = projectItems(content.projects);
  const education = educationItems(content.education);
  const certificates = certificateItems(content.certificates);
  const social = socialItems(content.socialLinks);
  const profileImage = content.personalInfo.profileImage || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(content.personalInfo.fullName || 'User') + '&size=400&background=6366f1&color=fff';

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className={`preview-template preview-template-1 ${fontClass}`} style={{ '--template-color': color }}>
      {/* Navigation Bar */}
      <nav className="hero-nav">
        <div className="hero-nav-brand">Portfolio</div>
        <div className="hero-nav-links">
          <a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }}>Home</a>
          <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}>About</a>
          <a href="#skills" onClick={(e) => { e.preventDefault(); scrollToSection('skills'); }}>Skills</a>
          <a href="#projects" onClick={(e) => { e.preventDefault(); scrollToSection('projects'); }}>Projects</a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}>Contact</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-left">
          <h1 className="hero-greeting">Hi, I'm</h1>
          <h2 className="hero-name">{content.personalInfo.fullName || 'Your Name'}</h2>
          <p className="hero-role">{content.personalInfo.role || 'Your Professional Role'}</p>
          <p className="hero-about">{content.personalInfo.about || 'Add your compelling story here.'}</p>
          
          {social.length > 0 && (
            <div className="hero-social">
              {social.map((link, index) => (
                <a key={`social-${index}`} href={link.url} target="_blank" rel="noreferrer" className="hero-social-icon" title={link.label}>
                  {link.label?.toLowerCase().includes('github') ? '⚡' :
                   link.label?.toLowerCase().includes('linkedin') ? '💼' :
                   link.label?.toLowerCase().includes('twitter') ? '🐦' :
                   link.label?.toLowerCase().includes('dribbble') ? '🎨' : '🔗'}
                </a>
              ))}
            </div>
          )}

          <button className="hero-button" style={{ backgroundColor: color }}>
            Get in Touch →
          </button>
        </div>

        <div className="hero-right">
          <div className="hero-blob">
            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="blob-shape">
              <path fill={color} d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-0.9C87,14.6,81.4,29.2,73.1,42.8C64.8,56.4,53.8,69,40.1,76.8C26.4,84.6,10,87.6,-5.6,86.2C-21.2,84.8,-42.4,78.9,-58.1,68.4C-73.8,57.9,-84,42.7,-88.6,26.3C-93.2,9.9,-92.2,-7.7,-86.8,-23.5C-81.4,-39.3,-71.6,-53.3,-58.6,-61.1C-45.6,-68.9,-29.4,-70.5,-14.3,-73.8C0.8,-77.1,30.6,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
            </svg>
            <img src={profileImage} alt="Profile" className="hero-profile-img" />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="content-section">
        <h2 className="section-title">About Me</h2>
        <p className="section-text">{content.personalInfo.about || 'Share your professional journey and what drives you.'}</p>
      </section>

      {/* Skills Section */}
      {skills.length > 0 && (
        <section id="skills" className="content-section">
          <h2 className="section-title">Skills & Expertise</h2>
          <div className="skills-grid">
            {skills.map((skill, index) => (
              <div key={`skill-${index}`} className="skill-card" style={{ borderColor: color }}>
                {skill}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education Section */}
      {education.length > 0 && (
        <section className="content-section">
          <h2 className="section-title">Education</h2>
          <div className="education-grid">
            {education.map((item, index) => (
              <div key={`edu-${index}`} className="edu-card">
                <h3>{item.degree || 'Degree'}</h3>
                <p className="edu-school">{item.school || 'Institution'}</p>
                {item.year && <p className="edu-year" style={{ color }}>{item.year}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects Section */}
      {projects.length > 0 && (
        <section id="projects" className="content-section">
          <h2 className="section-title">Featured Projects</h2>
          <div className="projects-grid">
            {projects.map((project, index) => (
              <article key={`proj-${index}`} className="project-card-modern">
                <h3>{project.title || 'Project Title'}</h3>
                <p>{project.description || 'Project description here'}</p>
                {project.link && (
                  <a href={project.link} target="_blank" rel="noreferrer" className="project-link-modern" style={{ color }}>
                    View Project →
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Certificates Section */}
      {certificates.length > 0 && (
        <section className="content-section">
          <h2 className="section-title">Certifications</h2>
          <div className="cert-grid">
            {certificates.map((cert, index) => (
              <div key={`cert-${index}`} className="cert-card-modern">
                {cert.mediaUrl && (
                  isImageMedia(cert) ? (
                    <img src={cert.mediaUrl} alt="" className="w-full h-32 object-cover rounded mb-3" />
                  ) : (
                    <div className="mb-3 p-3 rounded border border-slate-200 bg-slate-50 text-sm text-slate-700">
                      {isPdfMedia(cert) ? 'PDF attached' : 'Document attached'}
                    </div>
                  )
                )}
                <h4>
                  {cert.certificateLink ? (
                    <a href={cert.certificateLink} target="_blank" rel="noopener noreferrer" className="hover:underline cursor-pointer">
                      {cert.name || 'Certificate'} ↗
                    </a>
                  ) : (
                    cert.name || 'Certificate'
                  )}
                </h4>
                {cert.issuer && <p className="cert-issuer">{cert.issuer}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contact Section */}
      {(social.length > 0 || content.personalInfo.email || content.personalInfo.phone) && (
        <section id="contact" className="content-section contact-section">
          <h2 className="section-title">Let's Connect</h2>
          <div className="contact-links">
            {content.personalInfo.email && (
              <a href={`mailto:${content.personalInfo.email}`} className="contact-link" style={{ borderColor: color, color }}>
                📧 {content.personalInfo.email}
              </a>
            )}
            {content.personalInfo.phone && (
              <a href={`tel:${content.personalInfo.phone}`} className="contact-link" style={{ borderColor: color, color }}>
                📱 {content.personalInfo.phone}
              </a>
            )}
            {social.map((link, index) => (
              <a key={`contact-${index}`} href={link.url} target="_blank" rel="noreferrer" className="contact-link" style={{ borderColor: color, color }}>
                {link.label || 'Link'}
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/**
 * Template 2: Modern Dark Portfolio with Neon Accents
 * Features: Full dark theme, hero section with profile image, stats, modern layout
 * Sections: Header, Hero, About, Experience, Projects, Contact, Footer
 */
const TemplateTwo = ({ content, color, fontClass }) => {
  const skills = skillItems(content.skills);
  const education = educationItems(content.education);
  const projects = projectItems(content.projects);
  const certificates = certificateItems(content.certificates);
  const social = socialItems(content.socialLinks);
  const achievements = achievementItems(content.achievements);
  const profileImage = content.personalInfo.profileImage || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(content.personalInfo.fullName || 'User') + '&size=400&background=' + color.replace('#', '') + '&color=fff';

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const experienceAchievement = achievements.find((item) => (item.label || '').toLowerCase().includes('experience'));
  const experienceBadge = experienceAchievement?.value || '20+';
  
  // Use certificates as "services" if available
  const services = certificates.length > 0 ? certificates.slice(0, 6) : [];

  return (
    <div className={`preview-template preview-template-2-dark ${fontClass}`} style={{ '--template-color': color }}>
      {/* ===== HEADER ===== */}
      <header className="t2-header">
        <div className="t2-header-container">
          <div className="t2-logo">Portfolio</div>
          <nav className="t2-nav-links">
            <a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }}>Home</a>
            <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}>About</a>
            <a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}>Certificates</a>
            <a href="#projects" onClick={(e) => { e.preventDefault(); scrollToSection('projects'); }}>Projects</a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}>Contact</a>
          </nav>
          <button className="t2-cv-btn" style={{ borderColor: color, color }}>Download CV</button>
        </div>
      </header>

      {/* ===== HERO SECTION ===== */}
      <section id="home" className="t2-hero">
        <div className="t2-hero-container">
          <div className="t2-hero-left">
            <div className="t2-hero-label">i'm</div>
            <h1 className="t2-hero-name">{content.personalInfo.fullName || 'Your Name'}</h1>
            <p className="t2-hero-role">{content.personalInfo.role || 'Your Professional Role'}</p>
            <p className="t2-hero-about">{content.personalInfo.about || 'Add your professional tagline and expertise summary here.'}</p>
            
            <div className="t2-hero-buttons">
              <button className="t2-btn-primary" style={{ backgroundColor: color }}>Get Started</button>
              <button className="t2-btn-secondary" style={{ borderColor: color, color }}>Learn More</button>
            </div>

            {/* Stats Section */}
            <div className="t2-stats">
              {(achievements.length > 0 ? achievements : [
                { value: '50+', label: 'Awards Won' },
                { value: '20+', label: 'Projects Done' },
                { value: '20+', label: 'Experience' },
                { value: '99%', label: 'Satisfaction' },
              ]).map((item, index) => (
                <div key={`stat-${index}`} className="t2-stat-item">
                  <div className="t2-stat-number">{item.value || '0'}</div>
                  <div className="t2-stat-label">{item.label || 'Achievement'}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="t2-hero-right">
            <div className="t2-profile-shape">
              <img src={profileImage} alt="Profile" className="t2-profile-img" />
            </div>
          </div>
        </div>
      </section>

      {/* ===== ABOUT SECTION ===== */}
      <section id="about" className="t2-about">
        <div className="t2-section-container">
          <div className="t2-about-left">
            <h2 className="t2-section-title">About Me</h2>
            <p className="t2-about-text">{content.personalInfo.about || 'Share details about your professional journey, expertise, and what drives you.'}</p>
            
            {education.length > 0 && (
              <div className="t2-about-education">
                <h3 className="t2-about-subtitle">Education</h3>
                <div className="t2-education-list">
                  {education.map((item, index) => (
                    <div key={`edu-${index}`} className="t2-education-item">
                      <strong>{item.degree || 'Degree'}</strong>
                      <span>{item.school || 'Institution'}</span>
                      {item.year ? <span className="t2-education-year">{item.year}</span> : null}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {skills.length > 0 && (
              <div className="t2-about-education">
                <h3 className="t2-about-subtitle">Skills</h3>
                <div className="t2-education-list">
                {skills.slice(0, 4).map((skill, index) => (
                  <div key={`skill-${index}`} className="t2-education-item">
                    <strong>{skill}</strong>
                  </div>
                ))}
                </div>
              </div>
            )}
          </div>

          <div className="t2-about-right">
            <div className="t2-about-image">
              <img src={profileImage} alt="About" className="t2-about-img" />
            </div>
          </div>
        </div>
      </section>

      {/* ===== EXPERIENCE BADGE ===== */}
      <section className="t2-experience-badge" style={{ backgroundColor: color }}>
        <div className="t2-experience-content">
          <div className="t2-experience-number">{experienceBadge.split(' ')[0]}</div>
          <div className="t2-experience-text">Years of<br />Professional Experience</div>
        </div>
      </section>

      {/* ===== SERVICES SECTION ===== */}
      {services.length > 0 && (
        <section id="services" className="t2-services">
          <div className="t2-section-container">
            <h2 className="t2-section-title">Certificates</h2>
            <div className="t2-services-grid">
              {services.map((service, index) => (
                <div key={`service-${index}`} className="t2-service-card" style={{ borderTopColor: color }}>
                  <div className="t2-service-icon" style={{ backgroundColor: color }}>
                    {index % 5 === 0 ? '⚡' : index % 5 === 1 ? '🎨' : index % 5 === 2 ? '💡' : index % 5 === 3 ? '🚀' : '✨'}
                  </div>
                  <h3>{service.name || 'Service'}</h3>
                  <p>{service.issuer || 'Professional service description'}</p>
                  {(() => {
                    const viewUrl = service.mediaUrl || service.certificateLink;
                    const isPdfLink =
                      service.mediaType === 'application/pdf' ||
                      String(viewUrl || '').startsWith('data:application/pdf') ||
                      /\.pdf(\?|#|$)/i.test(String(viewUrl || ''));

                    if (!viewUrl) {
                      return null;
                    }

                    return (
                      <a
                        href={viewUrl}
                        target={isPdfLink ? undefined : '_blank'}
                        rel={isPdfLink ? undefined : 'noreferrer'}
                        download={isPdfLink ? (service.mediaName || `${service.name || 'certificate'}.pdf`) : undefined}
                        className="t2-service-view"
                        style={{ borderColor: color, color }}
                      >
                        View
                      </a>
                    );
                  })()}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== PROJECTS SECTION ===== */}
      {projects.length > 0 && (
        <section id="projects" className="t2-projects">
          <div className="t2-section-container">
            <h2 className="t2-section-title">Projects</h2>
            <div className="t2-projects-grid">
              {projects.map((project, index) => (
                <div key={`proj-${index}`} className="t2-project-card" style={{ borderColor: color }}>
                  <div className="t2-project-header" style={{ backgroundColor: color }}>
                    <div className="t2-project-icon">💼</div>
                  </div>
                  <div className="t2-project-body">
                    <h3>{project.title || 'Untitled'}</h3>
                    <p>{project.description || 'Project description'}</p>
                    {project.link && (
                      <a href={project.link} target="_blank" rel="noreferrer" className="t2-project-link" style={{ color }}>
                        View Project →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== CONTACT SECTION ===== */}
      <section id="contact" className="t2-contact">
        <div className="t2-section-container">
          <h2 className="t2-section-title">Get In Touch</h2>
          {(social.length > 0 || content.personalInfo.email || content.personalInfo.phone) ? (
            <div className="t2-contact-links">
              {content.personalInfo.email && (
                <a href={`mailto:${content.personalInfo.email}`} className="t2-contact-link" style={{ borderColor: color, color }}>
                  📧 {content.personalInfo.email}
                </a>
              )}
              {content.personalInfo.phone && (
                <a href={`tel:${content.personalInfo.phone}`} className="t2-contact-link" style={{ borderColor: color, color }}>
                  📱 {content.personalInfo.phone}
                </a>
              )}
              {social.map((link, index) => (
                <a key={`social-${index}`} href={link.url} target="_blank" rel="noreferrer" className="t2-contact-link" style={{ borderColor: color, color }}>
                  {link.label || 'Link'}
                </a>
              ))}
            </div>
          ) : (
            <p className="t2-contact-text">Connect on social media or send an email to get started.</p>
          )}
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="t2-footer">
        <div className="t2-section-container">
          <p>&copy; 2024 {content.personalInfo.fullName || 'Portfolio'}. All rights reserved.</p>
          <p className="t2-footer-made">Made with <span style={{ color }}>❤</span> by Portify</p>
        </div>
      </footer>
    </div>
  );
};

/**
 * Template 3: Dark Elegant Theme
 * Features: Dark background, emphasis on certifications, clean typography
 */
const TemplateThree = ({ content, color, fontClass }) => {
  const skills = skillItems(content.skills);
  const projects = projectItems(content.projects);
  const education = educationItems(content.education);
  const certificates = certificateItems(content.certificates);
  const social = socialItems(content.socialLinks);

  return (
    <div className={`preview-template preview-template-3 ${fontClass}`} style={{ '--template-color': color }}>
      <header className="dark-header">
        <h1>{content.personalInfo.fullName || 'Your Name'}</h1>
        <p className="dark-role">{content.personalInfo.role || 'Your Professional Role'}</p>
      </header>

      <p className="intro-text">{content.personalInfo.about || 'Write your professional summary here.'}</p>

      {certificates.length > 0 && (
        <section className="preview-section">
          <h2>Certifications & Awards</h2>
          <ul className="cert-list-dark">
            {certificates.map((item, index) => (
              <li key={`${item.name}-${index}`} className="space-y-2">
                <div className="flex items-center gap-2">
                  {item.mediaUrl && (
                    <img src={item.mediaUrl} alt="" className="w-8 h-8 rounded object-cover" />
                  )}
                  <div>
                    {item.certificateLink ? (
                      <a href={item.certificateLink} target="_blank" rel="noopener noreferrer" className="cert-name hover:underline cursor-pointer">
                        {item.name || 'Certificate'} ↗
                      </a>
                    ) : (
                      <span className="cert-name">{item.name || 'Certificate'}</span>
                    )}
                    {item.issuer && <span className="cert-issuer"> — {item.issuer}</span>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {projects.length > 0 && (
        <section className="preview-section">
          <h2>Notable Projects</h2>
          <div className="project-cards-dark">
            {projects.map((project, index) => (
              <article key={`${project.title}-${index}`} className="dark-project-card">
                <h3>{project.title || 'Untitled'}</h3>
                <p>{project.description || 'Project details'}</p>
                {project.link && (
                  <a href={project.link} target="_blank" rel="noreferrer" className="dark-link" style={{ color }}>
                    Learn more →
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="preview-section">
          <h2>Education</h2>
          <div className="education-list">
            {education.map((item, index) => (
              <div key={`edu-${index}`} className="edu-item-dark">
                <h3>{item.degree || 'Degree'}</h3>
                <p>{item.school || 'Institution'}</p>
                {item.year && <small>{item.year}</small>}
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="preview-section">
          <h2>Professional Skills</h2>
          <div className="skill-tags-dark">
            {skills.map((skill) => (
              <span key={skill} className="skill-tag-dark">{skill}</span>
            ))}
          </div>
        </section>
      )}

      {(social.length > 0 || content.personalInfo.email || content.personalInfo.phone) && (
        <section className="preview-section">
          <h2>Get in Touch</h2>
          <div className="social-links-dark">
            {content.personalInfo.email && (
              <a href={`mailto:${content.personalInfo.email}`} className="dark-social-link" style={{ color }}>
                📧 {content.personalInfo.email}
              </a>
            )}
            {content.personalInfo.phone && (
              <a href={`tel:${content.personalInfo.phone}`} className="dark-social-link" style={{ color }}>
                📱 {content.personalInfo.phone}
              </a>
            )}
            {social.map((link, index) => (
              <a key={`social-${index}`} href={link.url} target="_blank" rel="noreferrer" className="dark-social-link" style={{ color }}>
                {link.label || 'Link'}
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/**
 * Template 4: Timeline & Minimal Style
 * Features: Vertical timeline layout, year-focused education, skill flow
 */
const TemplateFour = ({ content, color, fontClass }) => {
  const skills = skillItems(content.skills);
  const projects = projectItems(content.projects);
  const education = educationItems(content.education);
  const certificates = certificateItems(content.certificates);
  const social = socialItems(content.socialLinks);

  return (
    <div className={`preview-template preview-template-4 ${fontClass}`} style={{ '--template-color': color }}>
      <header className="timeline-header">
        <h1>{content.personalInfo.fullName || 'Your Name'}</h1>
        <p className="timeline-role">{content.personalInfo.role || 'Your Role'}</p>
        <p className="timeline-about">{content.personalInfo.about || 'Your professional summary'}</p>
      </header>

      {(education.length > 0 || projects.length > 0) && (
        <section className="timeline-section">
          <h2>Timeline</h2>
          <div className="timeline">
            {education.map((item, index) => (
              <div key={`edu-${index}`} className="timeline-item">
                <div className="timeline-year" style={{ color }}>{item.year || '—'}</div>
                <div className="timeline-content">
                  <h3>{item.degree || 'Degree'}</h3>
                  <p>{item.school || 'Institution'}</p>
                </div>
              </div>
            ))}
            {projects.slice(0, 3).map((project, index) => (
              <div key={`proj-${index}`} className="timeline-item">
                <div className="timeline-year" style={{ color }}>{project.year || '—'}</div>
                <div className="timeline-content">
                  <h3>{project.title || 'Project'}</h3>
                  <p>{project.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="timeline-section">
          <h2>Skills</h2>
          <p className="skill-flow">{skills.join(' • ')}</p>
        </section>
      )}

      {certificates.length > 0 && (
        <section className="timeline-section">
          <h2>Certifications</h2>
          <ul className="cert-flow">
            {certificates.map((cert, index) => (
              <li key={`cert-${index}`}>{cert.name || 'Certificate'} {cert.issuer && `(${cert.issuer})`}</li>
            ))}
          </ul>
        </section>
      )}

      {projects.length > 3 && (
        <section className="timeline-section">
          <h2>More Projects</h2>
          <div className="project-list-minimal">
            {projects.slice(3).map((project, index) => (
              <article key={`proj-extra-${index}`} className="minimal-project">
                <h3>{project.title}</h3>
                {project.link && <a href={project.link} target="_blank" rel="noreferrer" style={{ color }}>View</a>}
              </article>
            ))}
          </div>
        </section>
      )}

      {(social.length > 0 || content.personalInfo.email || content.personalInfo.phone) && (
        <section className="timeline-section">
          <h2>Connect</h2>
          <div className="social-minimal">
            {content.personalInfo.email && (
              <a href={`mailto:${content.personalInfo.email}`} style={{ color }}>
                📧 {content.personalInfo.email}
              </a>
            )}
            {content.personalInfo.phone && (
              <a href={`tel:${content.personalInfo.phone}`} style={{ color }}>
                📱 {content.personalInfo.phone}
              </a>
            )}
            {social.map((link, index) => (
              <a key={`social-${index}`} href={link.url} target="_blank" rel="noreferrer" style={{ color }}>
                {link.label}
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/**
 * Template 5: Colorful Spotlight Cards with Metrics
 * Features: Large highlight cards, stat display, colorful design
 */
const TemplateFive = ({ content, color, fontClass }) => {
  const skills = skillItems(content.skills);
  const projects = projectItems(content.projects);
  const education = educationItems(content.education);
  const certificates = certificateItems(content.certificates);
  const social = socialItems(content.socialLinks);

  return (
    <div className={`preview-template preview-template-5 ${fontClass}`} style={{ '--template-color': color }}>
      <header className="spotlight-header">
        <h1>{content.personalInfo.fullName || 'Your Name'}</h1>
        <p className="spotlight-about">{content.personalInfo.about || 'Add your professional summary.'}</p>
      </header>

      <section className="spotlight-grid">
        <article className="spotlight-card" style={{ borderColor: color }}>
          <h2>Role</h2>
          <p className="spotlight-content">{content.personalInfo.role || 'Your Professional Role'}</p>
        </article>

        {projects.length > 0 && (
          <article className="spotlight-card" style={{ borderColor: color }}>
            <h2>Projects</h2>
            <p className="spotlight-metric">{projects.length}</p>
            <p className="spotlight-label">Projects Completed</p>
          </article>
        )}

        {education.length > 0 && (
          <article className="spotlight-card" style={{ borderColor: color }}>
            <h2>Education</h2>
            <p className="spotlight-content">{education[0].degree || 'Degree'}</p>
            <small>{education[0].school || 'Institution'}</small>
          </article>
        )}

        {certificates.length > 0 && (
          <article className="spotlight-card" style={{ borderColor: color }}>
            <h2>Certifications</h2>
            <p className="spotlight-metric">{certificates.length}</p>
            <p className="spotlight-label">Professional Certs</p>
          </article>
        )}

        {skills.length > 0 && (
          <article className="spotlight-card" style={{ borderColor: color }}>
            <h2>Expertise</h2>
            <p className="spotlight-metric">{skills.length}</p>
            <p className="spotlight-label">Key Skills</p>
          </article>
        )}

        {social.length > 0 && (
          <article className="spotlight-card" style={{ borderColor: color }}>
            <h2>Connect</h2>
            <p className="spotlight-metric">{social.length}</p>
            <p className="spotlight-label">Channels</p>
          </article>
        )}
      </section>

      {skills.length > 0 && (
        <section className="detail-section">
          <h2>Skills</h2>
          <div className="skill-cloud">
            {skills.map((skill, index) => (
              <span key={skill} className="skill-bubble" style={{ backgroundColor: color, opacity: 0.1 + (index % 5) * 0.15 }}>
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="detail-section">
          <h2>Featured Work</h2>
          <div className="project-showcase">
            {projects.slice(0, 3).map((project, index) => (
              <div key={`proj-${index}`} className="showcase-item">
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                {project.link && (
                  <a href={project.link} target="_blank" rel="noreferrer" style={{ color }}>→ View</a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {(social.length > 0 || content.personalInfo.email || content.personalInfo.phone) && (
        <section className="detail-section">
          <h2>Get in Touch</h2>
          <div className="social-buttons">
            {content.personalInfo.email && (
              <a 
                href={`mailto:${content.personalInfo.email}`}
                className="social-btn"
                style={{ borderColor: color, color }}
              >
                📧 {content.personalInfo.email}
              </a>
            )}
            {content.personalInfo.phone && (
              <a 
                href={`tel:${content.personalInfo.phone}`}
                className="social-btn"
                style={{ borderColor: color, color }}
              >
                📱 {content.personalInfo.phone}
              </a>
            )}
            {social.map((link, index) => (
              <a 
                key={`social-${index}`} 
                href={link.url} 
                target="_blank" 
                rel="noreferrer" 
                className="social-btn"
                style={{ borderColor: color, color }}
              >
                {link.label || 'Link'}
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default function PortfolioPreview({ content, templateId, template, color, fontFamily }) {
  const fontClass = fontFamily === 'Outfit' ? 'font-display' : fontFamily === 'Georgia' ? 'font-serif' : 'font-sans';

  if (template?.custom_html) {
    const customDoc = buildCustomPortfolioDocument(
      template.custom_html,
      template.custom_css || '',
      content
    );
    return (
      <iframe
        title="Portfolio preview"
        className="w-full min-h-[560px] border-0 rounded-xl bg-white"
        sandbox=""
        srcDoc={customDoc}
      />
    );
  }

  if (templateId === 'template1') {
    return <TemplateOne content={content} color={color} fontClass={fontClass} />;
  }

  if (templateId === 'template2') {
    return <TemplateTwo content={content} color={color} fontClass={fontClass} />;
  }

  if (templateId === 'template3') {
    return <TemplateThree content={content} color={color} fontClass={fontClass} />;
  }

  if (templateId === 'template4') {
    return <TemplateFour content={content} color={color} fontClass={fontClass} />;
  }

  if (templateId === 'template5') {
    return <TemplateFive content={content} color={color} fontClass={fontClass} />;
  }

  return <TemplateOne content={content} color={color} fontClass={fontClass} />;
}
