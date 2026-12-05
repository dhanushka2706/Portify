import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createHash } from "crypto";
import net from "net";
import { MongoClient, ObjectId } from "mongodb";
import dotenv from "dotenv";
import { buildCustomPortfolioDocument } from "./src/utils/customTemplate.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/portify";
const client = new MongoClient(MONGODB_URI);

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const normalizeEmail = (value = "") => String(value).trim().toLowerCase();

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.(com|in)$/i.test(String(email).trim());

const normalizeAnswer = (value = "") => String(value).trim().toLowerCase();
const hashAnswer = (value = "") => createHash("sha256").update(normalizeAnswer(value)).digest("hex");
const DEFAULT_SECURITY_QUESTION_HASHES = {
  firstSchoolHash: hashAnswer("unknown"),
  bestFriendNameHash: hashAnswer("unknown"),
};

const getSecurityQuestionHashes = (user = {}) => ({
  firstSchoolHash: user.securityQuestions?.firstSchoolHash || DEFAULT_SECURITY_QUESTION_HASHES.firstSchoolHash,
  bestFriendNameHash: user.securityQuestions?.bestFriendNameHash || DEFAULT_SECURITY_QUESTION_HASHES.bestFriendNameHash,
});

  const isImageMedia = (item = {}) => item.mediaType?.startsWith('image/') || String(item.mediaUrl || '').startsWith('data:image/');
  const isPdfMedia = (item = {}) => item.mediaType === 'application/pdf' || String(item.mediaUrl || '').startsWith('data:application/pdf');

const toSlug = (value = "") =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || "portfolio-user";

const isPortAvailable = (port, host = "0.0.0.0") =>
  new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", (err) => {
      if (err?.code === "EADDRINUSE") {
        resolve(false);
        return;
      }
      resolve(false);
    });
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(port, host);
  });

const findAvailablePort = async (preferredPort, host = "0.0.0.0", maxAttempts = 20) => {
  for (let offset = 0; offset < maxAttempts; offset += 1) {
    const candidate = preferredPort + offset;
    // Probe sequentially so we keep predictable local URLs when possible.
    // eslint-disable-next-line no-await-in-loop
    const available = await isPortAvailable(candidate, host);
    if (available) {
      return candidate;
    }
  }
  throw new Error(`No free port found near ${preferredPort}`);
};

const TEMPLATE_PRIMARY_COLORS = {
  template1: '#6366f1',
  template2: '#7c3aed',
  template3: '#06b6d4',
  template4: '#f59e0b',
  template5: '#ec4899',
};

const buildTemplate1Html = (portfolio) => {
  const content = portfolio?.content || {};
  const personalInfo = content.personalInfo || {};
  const theme = content.theme || {};
  const primaryColor = theme.primaryColor || "#6366f1";
  const fontFamily = theme.fontFamily || "Inter";
  const fullName = escapeHtml(personalInfo.fullName || "Portfolio User");
  const role = escapeHtml(personalInfo.role || "Professional");
  const about = escapeHtml(personalInfo.about || "");

  // Font stack
  const fontStack = {
    'Inter': '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Outfit': '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Georgia': '"Georgia", serif'
  }[fontFamily] || 'system-ui, sans-serif';

  // Filter data
  const skills = Array.isArray(content.skills) ? content.skills.filter(Boolean) : [];
  const education = Array.isArray(content.education)
    ? content.education.filter((item) => item?.school || item?.degree || item?.year)
    : [];
  const projects = Array.isArray(content.projects)
    ? content.projects.filter((item) => item?.title || item?.description)
    : [];
  const certificates = Array.isArray(content.certificates)
    ? content.certificates.filter((item) => item?.name || item?.issuer)
    : [];
  const socialLinks = Array.isArray(content.socialLinks) ? content.socialLinks.filter((item) => item?.url) : [];

  // Build sections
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
      --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
      --shadow-lg: 0 8px 16px rgba(0, 0, 0, 0.1);
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }
    html { scroll-behavior: smooth; }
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

    .portfolio-section {
      margin-bottom: 2.5rem;
      border-top: 1px solid var(--border-color);
      padding-top: 1.5rem;
    }

    .portfolio-section:first-of-type { border-top: none; padding-top: 0; }

    .portfolio-section h2 {
      font-size: 1.5rem;
      font-weight: 650;
      margin: 0 0 1.25rem 0;
      letter-spacing: -0.01em;
      color: var(--text-dark);
    }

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
    }

    .education-list { display: grid; gap: 1.5rem; }

    .education-item {
      padding: 1.5rem;
      border-left: 3px solid var(--primary-color);
      background: color-mix(in oklab, var(--primary-color) 5%, var(--bg-white));
      border-radius: 8px;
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
    }

    .education-item .year {
      color: var(--text-light);
      font-size: 0.9rem;
      margin-top: 0.25rem;
    }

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
    }

    .project-link {
      color: var(--primary-color);
      text-decoration: none;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      transition: all 0.2s;
      width: fit-content;
    }

    .project-link:hover { transform: translateX(4px); }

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

    .cert-list li:last-child { border-bottom: none; }
    .cert-list strong { color: var(--primary-color); font-weight: 600; }

    .portfolio-social { border-top: 1px solid var(--border-color); padding-top: 1.5rem; }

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
      transition: all 0.3s;
      display: inline-flex;
      align-items: center;
    }

    .social-link:hover {
      background: var(--primary-color);
      color: var(--bg-white);
    }

    .portfolio-footer {
      margin-top: 3rem;
      padding-top: 2rem;
      border-top: 1px solid var(--border-color);
      text-align: center;
      color: var(--text-light);
      font-size: 0.85rem;
    }

    @media (max-width: 768px) {
      .portfolio-container { padding: 30px 15px; }
      .portfolio-header h1 { font-size: 2rem; }
      .portfolio-section h2 { font-size: 1.25rem; }
      .projects-grid { grid-template-columns: 1fr; }
    }

    @media (max-width: 480px) {
      .portfolio-container { padding: 20px 15px; }
      .portfolio-header h1 { font-size: 1.75rem; }
      .portfolio-header .portfolio-role { font-size: 1rem; }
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

const buildTemplate2Html = (portfolio, templateId = 'template2') => {
  const content = portfolio?.content || {};
  const personalInfo = content.personalInfo || {};
  const theme = content.theme || {};
  const primaryColor = theme.primaryColor || TEMPLATE_PRIMARY_COLORS[templateId] || TEMPLATE_PRIMARY_COLORS.template2;
  const fontFamily = theme.fontFamily || 'Inter';
  const fullName = escapeHtml(personalInfo.fullName || 'Your Name');
  const role = escapeHtml(personalInfo.role || 'Your Role');
  const about = escapeHtml(personalInfo.about || 'Professional web designer and developer');
  const profileImage = personalInfo.profileImage || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 400%22%3E%3Crect fill=%22%23333%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23666%22 font-size=%2248%22%3EProfile%3C/text%3E%3C/svg%3E';

  const fontStack = {
    'Inter': '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Outfit': '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Georgia': '"Georgia", serif'
  }[fontFamily] || 'system-ui, sans-serif';

  const skills = Array.isArray(content.skills) ? content.skills.filter(Boolean).slice(0, 4) : [];
  const education = Array.isArray(content.education) ? content.education.filter((item) => item?.school || item?.degree || item?.year) : [];
  const projects = Array.isArray(content.projects) ? content.projects.filter((item) => item?.title || item?.description) : [];
  const achievements = Array.isArray(content.achievements) ? content.achievements.filter((item) => item?.value || item?.label) : [];
  const certificates = Array.isArray(content.certificates) ? content.certificates.filter((item) => item?.name || item?.issuer) : [];
  const socialLinks = Array.isArray(content.socialLinks) ? content.socialLinks.filter((item) => item?.url) : [];

  const defaultAchievements = [
    { value: '50+', label: 'Awards Won' },
    { value: '20+', label: 'Projects Done' },
    { value: '20+', label: 'Experience' },
    { value: '99%', label: 'Satisfaction' },
  ];
  const activeAchievements = achievements.length > 0 ? achievements : defaultAchievements;
  const experienceBadge = activeAchievements.find((item) => (item.label || '').toLowerCase().includes('experience'))?.value || '20+';
  const services = certificates.length > 0 ? certificates.slice(0, 6) : [];

  const templateBackgrounds = {
    template1: {
      body: 'radial-gradient(1200px 540px at 74% 18%, rgba(56, 189, 248, 0.36) 0%, transparent 58%), radial-gradient(820px 420px at 30% 24%, rgba(250, 204, 21, 0.25) 0%, transparent 60%), radial-gradient(520px 520px at 18% 34%, rgba(251, 191, 36, 0.18) 0%, rgba(251, 191, 36, 0.08) 34%, transparent 68%), radial-gradient(circle at 20% 18%, rgba(255,255,255,0.26) 1px, transparent 1.6px), radial-gradient(circle at 82% 76%, rgba(255,255,255,0.16) 1px, transparent 1.5px), linear-gradient(160deg, #020617 0%, #04192f 42%, #081728 72%, #020617 100%)',
      hero: 'linear-gradient(164deg, rgba(2,6,23,0.9) 0%, rgba(4,25,47,0.78) 42%, rgba(8,23,40,0.68) 100%)'
    },
    template2: {
      body: 'radial-gradient(circle at 20% 18%, rgba(255,255,255,0.24) 1px, transparent 1.6px), radial-gradient(circle at 80% 35%, rgba(255,255,255,0.18) 1px, transparent 1.5px), radial-gradient(circle at 52% 72%, rgba(147,197,253,0.2) 1.2px, transparent 2px), radial-gradient(circle at 68% 16%, rgba(191,219,254,0.16) 1px, transparent 1.6px), radial-gradient(700px 340px at 80% 0%, rgba(147, 197, 253, 0.2) 0%, transparent 70%), linear-gradient(165deg, #020617 0%, #0b1b3a 55%, #132d58 100%)',
      hero: 'linear-gradient(165deg, rgba(2,6,23,0.9) 0%, rgba(9,21,46,0.82) 55%, rgba(19,45,88,0.75) 100%)'
    },
    template3: {
      body: 'conic-gradient(from 210deg at 10% 20%, rgba(147, 51, 234, 0.16), rgba(14, 116, 144, 0.12), rgba(147, 51, 234, 0.16)), radial-gradient(1200px 500px at 80% -5%, rgba(94,234,212,0.14), transparent 60%), radial-gradient(1100px 540px at 10% 10%, rgba(129,140,248,0.14), transparent 60%), linear-gradient(155deg, #0f172a 0%, #111827 48%, #1f2937 100%)',
      hero: 'linear-gradient(145deg, rgba(15,23,42,0.92) 0%, rgba(17,24,39,0.88) 100%)'
    },
    template4: {
      body: 'radial-gradient(980px 520px at 74% 22%, rgba(147, 197, 253, 0.34) 0%, transparent 64%), radial-gradient(760px 400px at 18% 74%, rgba(250, 204, 21, 0.22) 0%, transparent 62%), radial-gradient(circle at 24% 22%, rgba(255,255,255,0.18) 1px, transparent 1.6px), radial-gradient(circle at 80% 74%, rgba(255,255,255,0.15) 1px, transparent 1.6px), linear-gradient(160deg, #020617 0%, #0b1b3a 48%, #1e293b 100%)',
      hero: 'linear-gradient(165deg, rgba(2,6,23,0.92) 0%, rgba(11,27,58,0.86) 48%, rgba(30,41,59,0.72) 100%)'
    },
    template5: {
      body: 'radial-gradient(1200px 560px at 84% 18%, rgba(96, 165, 250, 0.28) 0%, transparent 62%), radial-gradient(900px 460px at 18% 78%, rgba(250, 204, 21, 0.2) 0%, transparent 62%), radial-gradient(720px 380px at 62% 38%, rgba(167, 139, 250, 0.22) 0%, transparent 65%), radial-gradient(circle at 25% 22%, rgba(255,255,255,0.16) 1px, transparent 1.6px), radial-gradient(circle at 78% 76%, rgba(255,255,255,0.12) 1px, transparent 1.6px), linear-gradient(164deg, #000000 0%, #020617 52%, #111827 100%)',
      hero: 'linear-gradient(165deg, rgba(0,0,0,0.94) 0%, rgba(2,6,23,0.84) 52%, rgba(17,24,39,0.72) 100%)'
    }
  };
  const activeBackground = templateBackgrounds[templateId] || templateBackgrounds.template2;
  const isLightTemplate = false;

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
            ${projects.map((project) => `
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
          ${skills.map((skill) => `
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
      --text-main: ${isLightTemplate ? '#0f172a' : '#ffffff'};
      --text-muted: ${isLightTemplate ? 'rgba(15, 23, 42, 0.74)' : 'rgba(255, 255, 255, 0.7)'};
      --text-soft: ${isLightTemplate ? 'rgba(15, 23, 42, 0.62)' : 'rgba(255, 255, 255, 0.6)'};
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html { scroll-behavior: smooth; scroll-padding-top: 80px; }
    body { font-family: var(--font-stack); background: ${activeBackground.body}; color: var(--text-main); line-height: 1.6; font-size: 15px; }
    .t2-container { max-width: 1400px; margin: 0 auto; padding: 0 2rem; }

    .t2-header { background: rgba(15, 15, 15, 0.95); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(255, 255, 255, 0.08); padding: 1.25rem 0; position: sticky; top: 0; z-index: 100; }
    .t2-header-container { max-width: 1400px; margin: 0 auto; padding: 0 2rem; display: flex; justify-content: space-between; align-items: center; }
    .t2-logo { font-size: 1.5rem; font-weight: 700; color: var(--primary-color); letter-spacing: 0.05em; }
    .t2-nav-links { display: flex; gap: 2.5rem; flex: 1; justify-content: center; }
    .t2-nav-links a { text-decoration: none; color: rgba(255, 255, 255, 0.7); font-weight: 500; font-size: 0.95rem; transition: all 0.3s; cursor: pointer; padding: 0.5rem 0; border-bottom: 2px solid transparent; }
    .t2-nav-links a:hover { color: var(--primary-color); }
    .t2-nav-links a.active { color: var(--primary-color); border-bottom-color: var(--primary-color); }
    
    body { overflow-x: hidden; }
    .t2-section { display: none !important; visibility: hidden; opacity: 0; position: absolute; width: 100%; height: 100%; }
    .t2-section.show { display: block !important; visibility: visible; opacity: 1; position: relative; width: 100%; height: auto; }
    .t2-hero { display: flex !important; }
    .t2-hero.show { display: flex !important; }

    .t2-hero { padding: 6rem 2rem; min-height: 100vh; display: flex; align-items: center; background: ${activeBackground.hero}; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
    .t2-hero-container { max-width: 1400px; margin: 0 auto; width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: start; }
    .t2-hero-left { display: flex; flex-direction: column; gap: 1.5rem; }
    .t2-hero-label { font-size: 0.85rem; color: var(--primary-color); font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; }
    .t2-hero-name { font-size: 3.5rem; font-weight: 800; line-height: 1.1; color: #ffffff; margin: 0; letter-spacing: -0.02em; }
    .t2-hero-role { font-size: 1.5rem; color: var(--primary-color); font-weight: 600; margin: 0; }
    .t2-hero-about { font-size: 1.1rem; color: rgba(255, 255, 255, 0.7); line-height: 1.8; margin: 0; max-width: 500px; }
    .t2-hero-buttons { display: flex; gap: 1rem; margin-top: 1rem; }
    .t2-btn-primary { padding: 1rem 2.5rem; background: var(--primary-color); color: #0f0f0f; border: none; border-radius: 8px; font-weight: 600; font-size: 1rem; cursor: pointer; transition: all 0.3s; }
    .t2-btn-primary:hover { transform: translateY(-2px); opacity: 0.9; }
    .t2-btn-secondary { padding: 1rem 2.5rem; background: transparent; border: 2px solid var(--primary-color); color: var(--primary-color); border-radius: 8px; font-weight: 600; font-size: 1rem; cursor: pointer; transition: all 0.3s; }
    .t2-btn-secondary:hover { background: rgba(255, 255, 255, 0.05); }
    .t2-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1.5rem; margin-top: 2rem; padding-top: 2rem; border-top: 1px solid rgba(255, 255, 255, 0.1); }
    .t2-stat-item { text-align: center; }
    .t2-stat-number { font-size: 1.75rem; font-weight: 800; color: var(--primary-color); }
    .t2-stat-label { font-size: 0.85rem; color: rgba(255, 255, 255, 0.6); margin-top: 0.5rem; }
    .t2-hero-right { display: flex; justify-content: center; align-items: flex-start; }
    .t2-profile-shape { width: 350px; height: 350px; border-radius: 20px; overflow: hidden; background: linear-gradient(135deg, var(--primary-color), rgba(255, 255, 255, 0.1)); padding: 4px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); }
    .t2-profile-img { width: 100%; height: 100%; object-fit: cover; border-radius: 16px; display: block; }

    .t2-about { padding: 6rem 2rem; background: rgba(255, 255, 255, 0.02); border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
    .t2-about-container { max-width: 1400px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
    .t2-section-title { font-size: 2.5rem; font-weight: 700; color: #ffffff; margin-bottom: 2rem; }
    .t2-about-text { font-size: 1.05rem; color: rgba(255, 255, 255, 0.7); line-height: 1.8; margin: 0 0 2rem 0; }
    .t2-checklist { display: grid; gap: 1rem; }
    .t2-checklist-item { display: flex; align-items: center; gap: 1rem; color: rgba(255, 255, 255, 0.8); font-weight: 500; }
    .t2-check-icon { width: 28px; height: 28px; border-radius: 50%; color: #0f0f0f; display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0; }
    .t2-about-education { margin-top: 2rem; }
    .t2-about-subtitle { font-size: 1.1rem; color: #ffffff; margin: 0 0 0.9rem 0; }
    .t2-education-list { display: grid; gap: 0.75rem; }
    .t2-education-item { display: grid; gap: 0.15rem; padding: 0.75rem 0.9rem; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.12); background: rgba(255, 255, 255, 0.03); color: rgba(255, 255, 255, 0.78); }
    .t2-education-item strong { color: #ffffff; font-weight: 600; }
    .t2-education-year { color: var(--primary-color); font-weight: 600; }
    .t2-about-img { width: 100%; max-width: 300px; height: auto; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4); }

    .t2-experience-badge { padding: 3rem 2rem; text-align: center; margin: 4rem 2rem; border-radius: 16px; max-width: 1400px; margin-left: auto; margin-right: auto; background: var(--primary-color); color: #0f0f0f; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3); }
    .t2-experience-number { font-size: 3rem; font-weight: 800; }
    .t2-experience-text { font-size: 1.1rem; font-weight: 600; }

    .t2-services { padding: 6rem 2rem; background: rgba(255, 255, 255, 0.02); border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
    .t2-services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2rem; margin-top: 3rem; }
    .t2-service-card { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-top: 3px solid var(--primary-color); border-radius: 12px; padding: 2rem; text-align: center; transition: all 0.3s; }
    .t2-service-card:hover { background: rgba(255, 255, 255, 0.08); transform: translateY(-8px); }
    .t2-service-icon { width: 60px; height: 60px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; margin: 0 auto 1rem; }
    .t2-service-card h3 { font-size: 1.25rem; color: #ffffff; margin: 0 0 0.75rem 0; }
    .t2-service-card p { color: rgba(255, 255, 255, 0.6); margin: 0; line-height: 1.6; }
    .t2-service-view { display: inline-flex; margin-top: 1rem; padding: 0.45rem 1rem; border: 1px solid var(--primary-color); border-radius: 999px; text-decoration: none; font-weight: 600; font-size: 0.88rem; color: var(--primary-color); transition: all 0.2s; }
    .t2-service-view:hover { background: rgba(124, 58, 237, 0.2); }

    .t2-projects { padding: 6rem 2rem; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
    .t2-projects-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; margin-top: 3rem; }
    .t2-project-card { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; overflow: hidden; transition: all 0.3s; }
    .t2-project-card:hover { background: rgba(255, 255, 255, 0.08); transform: translateY(-8px); }
    .t2-project-header { padding: 2rem; display: flex; align-items: center; justify-content: center; height: 150px; }
    .t2-project-icon { font-size: 2.5rem; }
    .t2-project-body { padding: 2rem; }
    .t2-project-card h3 { font-size: 1.25rem; color: #ffffff; margin: 0 0 0.75rem 0; }
    .t2-project-card p { color: rgba(255, 255, 255, 0.6); margin: 0 0 1rem 0; }
    .t2-project-link { text-decoration: none; font-weight: 600; display: inline-block; transition: all 0.3s; }
    .t2-project-link:hover { transform: translateX(4px); }

    .t2-contact { padding: 6rem 2rem; text-align: center; background: rgba(255, 255, 255, 0.02); border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
    .t2-contact-links { display: flex; flex-wrap: wrap; gap: 1.5rem; justify-content: center; margin-top: 2.5rem; }
    .t2-contact-link { padding: 0.75rem 1.75rem; border: 2px solid var(--primary-color); background: transparent; border-radius: 8px; text-decoration: none; font-weight: 600; transition: all 0.3s; display: inline-block; }
    .t2-contact-link:hover { background: var(--primary-color); color: #0f0f0f; }

    .t2-footer { background: rgba(0, 0, 0, 0.5); border-top: 1px solid rgba(255, 255, 255, 0.08); padding: 2rem; text-align: center; color: rgba(255, 255, 255, 0.6); font-size: 0.9rem; }
    .t2-footer p { margin: 0.5rem 0; }
    .t2-footer-made { margin-top: 0.75rem; }

    @media (max-width: 900px) {
      .t2-hero-container { grid-template-columns: 1fr; gap: 2rem; }
      .t2-about-container { grid-template-columns: 1fr; gap: 2rem; }
      .t2-hero-name { font-size: 2.5rem; }
      .t2-stats { grid-template-columns: repeat(3, 1fr); }
      .t2-profile-img { width: 280px; height: 280px; }
      .t2-profile-shape { width: 280px; height: 280px; }
    }
    @media (max-width: 768px) {
      .t2-hero-name { font-size: 2rem; }
      .t2-hero-role { font-size: 1.2rem; }
      .t2-stats { grid-template-columns: repeat(2, 1fr); gap: 1rem; font-size: 0.9rem; }
      .t2-projects-grid { grid-template-columns: 1fr; }
      .t2-services-grid { grid-template-columns: repeat(2, 1fr); }
      .t2-nav-links { display: none; }
    }
    @media (max-width: 480px) {
      .t2-hero { padding: 2rem 1rem; }
      .t2-hero-name { font-size: 1.5rem; }
      .t2-hero-container { padding: 0; }
      .t2-stats { grid-template-columns: 1fr; }
      .t2-profile-img { width: 200px; height: 200px; }
      .t2-profile-shape { width: 200px; height: 200px; }
    }

    .t2-hero-name,
    .t2-section-title,
    .t2-about-subtitle,
    .t2-service-card h3,
    .t2-project-card h3,
    .t2-education-item strong,
    .t2-stat-number,
    .t2-experience-number,
    .t2-experience-text { color: var(--text-main) !important; }

    .t2-hero-about,
    .t2-about-text,
    .t2-service-card p,
    .t2-project-card p,
    .t2-stat-label,
    .t2-education-item,
    .t2-footer,
    .t2-footer p { color: var(--text-muted) !important; }

    .t2-service-view,
    .t2-project-link,
    .t2-contact-link,
    .t2-hero-role,
    .t2-hero-label,
    .t2-logo { color: var(--primary-color) !important; }

    .t2-light { color: #0f172a; }
    .t2-light .t2-header { background: rgba(255, 255, 255, 0.74); border-bottom: 1px solid rgba(15, 23, 42, 0.12); }
    .t2-light .t2-nav-links a { color: rgba(15, 23, 42, 0.78); }
    .t2-light .t2-nav-links a:hover,
    .t2-light .t2-nav-links a.active { color: var(--primary-color); }
    .t2-light .t2-hero,
    .t2-light .t2-about,
    .t2-light .t2-services,
    .t2-light .t2-contact { border-bottom: 1px solid rgba(15, 23, 42, 0.08); }
    .t2-light .t2-hero-name,
    .t2-light .t2-section-title,
    .t2-light .t2-about-subtitle,
    .t2-light .t2-service-card h3,
    .t2-light .t2-project-card h3,
    .t2-light .t2-education-item strong { color: #0f172a; }
    .t2-light .t2-hero-about,
    .t2-light .t2-about-text,
    .t2-light .t2-service-card p,
    .t2-light .t2-project-card p,
    .t2-light .t2-stat-label,
    .t2-light .t2-education-item { color: rgba(15, 23, 42, 0.74); }
    .t2-light .t2-about,
    .t2-light .t2-services,
    .t2-light .t2-contact { background: rgba(255, 255, 255, 0.55); }
    .t2-light .t2-service-card,
    .t2-light .t2-project-card,
    .t2-light .t2-education-item { background: rgba(255, 255, 255, 0.78); border-color: rgba(15, 23, 42, 0.12); }
    .t2-light .t2-btn-secondary { background: rgba(255, 255, 255, 0.58); }
    .t2-light .t2-footer { background: rgba(255, 255, 255, 0.66); border-top: 1px solid rgba(15, 23, 42, 0.1); color: rgba(15, 23, 42, 0.7); }
    .t2-light .t2-section,
    .t2-light .t2-section * { color: #0f172a !important; }
    .t2-light .t2-hero-role,
    .t2-light .t2-hero-label,
    .t2-light .t2-logo,
    .t2-light .t2-nav-links a.active,
    .t2-light .t2-nav-links a:hover,
    .t2-light .t2-contact-link,
    .t2-light .t2-project-link,
    .t2-light .t2-service-view { color: var(--primary-color) !important; }
  </style>
</head>
<body class="${isLightTemplate ? 't2-light' : 't2-dark'}">
  <header class="t2-header">
    <div class="t2-header-container">
      <div class="t2-logo">Portfolio</div>
      <nav class="t2-nav-links">
        <a onclick="showSection('home')" class="nav-home active">Home</a>
        <a onclick="showSection('about')" class="nav-about">About</a>
        <a onclick="showSection('services')" class="nav-services">Certificates</a>
        <a onclick="showSection('projects')" class="nav-projects">Projects</a>
        <a onclick="showSection('contact')" class="nav-contact">Contact</a>
      </nav>
    </div>
  </header>

  <section class="t2-hero t2-section show" id="home">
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

  <section class="t2-about t2-section" id="about">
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

  <div class="t2-experience-badge t2-section" id="experience-badge">
    <div class="t2-experience-number">${experienceBadge.split(' ')[0]}</div>
    <div class="t2-experience-text">Years of<br>Professional Experience</div>
  </div>

  ${servicesHtml.replace('<section class="t2-services">', '<section class="t2-services t2-section" id="services">')}
  ${projectsHtml.replace('<section class="t2-projects">', '<section class="t2-projects t2-section" id="projects">')}
  ${contactHtml.replace('<section class="t2-contact">', '<section class="t2-contact t2-section" id="contact">')}

  <footer class="t2-footer">
    <p>&copy; 2024 ${fullName}. All rights reserved.</p>
    <p class="t2-footer-made">Made with <span style="color: ${primaryColor}">❤</span> by Portify</p>
  </footer>

  <script>
    function showSection(sectionId) {
      // Hide all sections
      document.querySelectorAll('.t2-section').forEach(section => {
        section.classList.remove('show');
      });
      document.querySelector('.t2-hero')?.classList.remove('show');
      
      // Remove active class from all nav links
      document.querySelectorAll('.t2-nav-links a').forEach(link => {
        link.classList.remove('active');
      });
      
      // Show selected section
      if (sectionId === 'home') {
        document.querySelector('.t2-hero')?.classList.add('show');
      } else {
        const targetSection = document.getElementById(sectionId);
        if (targetSection) targetSection.classList.add('show');
      }
      
      // Add active class to clicked nav link
      const navLink = document.querySelector('.nav-' + sectionId);
      if (navLink) navLink.classList.add('active');
      
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  </script>
</body>
</html>`;
};

async function startServer() {
  await client.connect();
  const db = client.db();
  console.log("Connected to MongoDB");

  // Collections
  const users = db.collection("users");
  const templates = db.collection("templates");
  const portfolios = db.collection("portfolios");

  const serializeTemplateDoc = (doc) => ({
    id: String(doc._id),
    name: doc.name,
    preview_url: doc.preview_url || "",
    description: doc.description || "",
    status: doc.status,
    custom_html: doc.custom_html || "",
    custom_css: doc.custom_css || "",
  });

  const renderPublishedPortfolioHtml = async (portfolio) => {
    const templateId = String(portfolio?.template_id || "template1");
    if (["template1", "template2", "template3", "template4", "template5"].includes(templateId)) {
      return buildTemplate2Html(portfolio, templateId);
    }
    try {
      const doc = await templates.findOne({ _id: new ObjectId(templateId) });
      if (doc?.custom_html) {
        return buildCustomPortfolioDocument(
          doc.custom_html,
          doc.custom_css || "",
          portfolio.content || {}
        );
      }
    } catch {
      // invalid ObjectId
    }
    return buildTemplate1Html(portfolio);
  };

  // Normalize and de-duplicate user emails so only one account exists per email.
  const usersWithEmail = await users.find({ email: { $type: "string" } }).sort({ _id: 1 }).toArray();
  const seenEmails = new Map();
  const duplicateUserIds = [];
  const emailUpdateOps = [];

  for (const user of usersWithEmail) {
    const normalizedEmail = normalizeEmail(user.email);
    if (!normalizedEmail) {
      continue;
    }

    if (seenEmails.has(normalizedEmail)) {
      duplicateUserIds.push(user._id);
      continue;
    }

    seenEmails.set(normalizedEmail, user._id);
    if (user.email !== normalizedEmail) {
      emailUpdateOps.push(
        users.updateOne({ _id: user._id }, { $set: { email: normalizedEmail } })
      );
    }
  }

  if (emailUpdateOps.length > 0) {
    await Promise.all(emailUpdateOps);
  }

  if (duplicateUserIds.length > 0) {
    await users.deleteMany({ _id: { $in: duplicateUserIds } });
  }

  await users.createIndex(
    { email: 1 },
    {
      name: "users_unique_email_ci",
      unique: true,
      collation: { locale: "en", strength: 2 },
    }
  );

  const usersMissingSecurityQuestions = await users.find({
    $or: [
      { securityQuestions: { $exists: false } },
      { "securityQuestions.firstSchoolHash": { $exists: false } },
      { "securityQuestions.bestFriendNameHash": { $exists: false } },
    ],
  }).toArray();

  if (usersMissingSecurityQuestions.length > 0) {
    await Promise.all(
      usersMissingSecurityQuestions.map((user) =>
        users.updateOne(
          { _id: user._id },
          { $set: { securityQuestions: getSecurityQuestionHashes(user) } }
        )
      )
    );
  }

  // Seed initial templates if empty
  const templateCount = await templates.countDocuments();
  if (templateCount === 0) {
    await templates.insertMany([
      { name: "Minimal", preview_url: "https://picsum.photos/seed/minimal/800/600", description: "Clean, elegant portfolio with focus on content and whitespace.", status: "active" },
      { name: "Developer", preview_url: "https://picsum.photos/seed/dev/800/600", description: "Dark-themed template optimized for showcasing code and technical skills.", status: "active" },
      { name: "Creative", preview_url: "https://picsum.photos/seed/creative/800/600", description: "Vibrant and bold design for artists, designers, and creative professionals.", status: "active" },
      { name: "Modern Business", preview_url: "https://picsum.photos/seed/business/800/600", description: "Professional and sleek design suitable for consultants and corporate professionals.", status: "active" },
      { name: "Artistic Gallery", preview_url: "https://picsum.photos/seed/art/800/600", description: "Visual-heavy layout perfect for photographers and digital artists.", status: "active" },
      { name: "Tech Stack", preview_url: "https://picsum.photos/seed/tech/800/600", description: "A template focused on showcasing deep technical expertise and project architecture.", status: "active" },
      { name: "Elegant Serif", preview_url: "https://picsum.photos/seed/serif/800/600", description: "Sophisticated typography-focused design for writers and editors.", status: "active" },
      { name: "Bold Brutalist", preview_url: "https://picsum.photos/seed/brutal/800/600", description: "High-contrast, raw design for experimental creators and designers.", status: "active" }
    ]);
  }

  const app = express();
  const preferredPort = Number(process.env.PORT || 3000);
  const HOST = "0.0.0.0";
  const PORT = await findAvailablePort(preferredPort, HOST);

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Auth API
  app.post("/api/auth/signup", async (req, res) => {
    const { email, password, firstSchool, bestFriendName } = req.body;
    const safeEmail = normalizeEmail(email);
    try {
      if (!safeEmail || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      if (!isValidEmail(safeEmail)) {
        return res.status(400).json({ error: "Only email addresses ending in .com or .in are accepted" });
      }

      if (!firstSchool || !bestFriendName) {
        return res.status(400).json({ error: "Security questions are required" });
      }

      const existingUser = await users.findOne(
        { email: safeEmail },
        { collation: { locale: "en", strength: 2 } }
      );
      if (existingUser) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }

      const result = await users.insertOne({
        email: safeEmail,
        password,
        role: "user",
        status: "active",
        securityQuestions: {
          firstSchoolHash: hashAnswer(firstSchool),
          bestFriendNameHash: hashAnswer(bestFriendName),
        },
      });
      res.json({ success: true, userId: result.insertedId });
    } catch (e) {
      if (e?.code === 11000) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }
      res.status(400).json({ error: "User already exists or signup failed" });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    const { email, firstSchool, bestFriendName } = req.body;
    const safeEmail = normalizeEmail(email);

    if (!safeEmail) {
      return res.status(400).json({ error: "Email is required" });
    }

    if (!isValidEmail(safeEmail)) {
      return res.status(400).json({ error: "Only email addresses ending in .com or .in are accepted" });
    }

    if (!firstSchool || !bestFriendName) {
      return res.status(400).json({ error: "Security questions are required" });
    }

    const user = await users.findOne(
      { email: safeEmail },
      { collation: { locale: "en", strength: 2 } }
    );

    if (!user) {
      return res.status(404).json({ error: "No account found for that email" });
    }

    const questionHashes = getSecurityQuestionHashes(user);
    if (questionHashes.firstSchoolHash !== hashAnswer(firstSchool) || questionHashes.bestFriendNameHash !== hashAnswer(bestFriendName)) {
      return res.status(400).json({ error: "Security answers do not match" });
    }

    res.json({ success: true, message: "Security answers verified" });
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const { email, firstSchool, bestFriendName, password } = req.body;
    const safeEmail = normalizeEmail(email);

    if (!safeEmail || !firstSchool || !bestFriendName || !password) {
      return res.status(400).json({ error: "Email, security answers, and new password are required" });
    }

    const user = await users.findOne(
      { email: safeEmail },
      { collation: { locale: "en", strength: 2 } }
    );

    if (!user) {
      return res.status(404).json({ error: "No account found for that email" });
    }

    const questionHashes = getSecurityQuestionHashes(user);
    if (questionHashes.firstSchoolHash !== hashAnswer(firstSchool) || questionHashes.bestFriendNameHash !== hashAnswer(bestFriendName)) {
      return res.status(400).json({ error: "Security answers do not match" });
    }

    await users.updateOne(
      { _id: user._id },
      {
        $set: {
          password,
          securityQuestions: {
            firstSchoolHash: questionHashes.firstSchoolHash,
            bestFriendNameHash: questionHashes.bestFriendNameHash,
          },
        },
      }
    );

    res.json({ success: true });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const safeEmail = normalizeEmail(email);

    if (!safeEmail || !isValidEmail(safeEmail)) {
      return res.status(400).json({ error: "Only email addresses ending in .com or .in are accepted" });
    }

    const user = await users.findOne(
      { email: safeEmail, password },
      { collation: { locale: "en", strength: 2 } }
    );
    if (user) {
      if (user.status === 'disabled') {
        return res.status(403).json({ error: "Account disabled" });
      }
      res.json({ success: true, user: { id: user._id, email: user.email, role: user.role } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/auth/admin-login", async (req, res) => {
    const { email, password } = req.body || {};
    const safeEmail = normalizeEmail(email);
    if (safeEmail === "admin@gmail.com" && password === "admin123") {
      res.json({ success: true, user: { id: "admin", email: 'admin@gmail.com', role: 'admin' } });
    } else {
      res.status(401).json({ error: "Invalid admin username or password" });
    }
  });

  // Templates API
  app.get("/api/templates", async (req, res) => {
    const data = await templates.find({ status: 'active' }).toArray();
    res.json(data.map(serializeTemplateDoc));
  });

  app.get("/api/admin/templates", async (req, res) => {
    const data = await templates.find({}).toArray();
    res.json(data.map(serializeTemplateDoc));
  });

  app.post("/api/admin/templates", async (req, res) => {
    const { name, preview_url, custom_html, custom_css } = req.body || {};
    const trimmedName = String(name || "").trim();
    const trimmedHtml = String(custom_html || "").trim();
    if (!trimmedName || !trimmedHtml) {
      return res.status(400).json({ error: "Template name and HTML content are required." });
    }
    await templates.insertOne({
      name: trimmedName,
      preview_url: String(preview_url || "").trim(),
      custom_html: trimmedHtml,
      custom_css: String(custom_css || ""),
      description: "Custom HTML/CSS template (admin).",
      status: "active",
    });
    res.json({ success: true });
  });

  app.delete("/api/admin/templates/:id", async (req, res) => {
    await templates.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  });

  // Users API (Admin)
  app.get("/api/admin/users", async (req, res) => {
    const data = await users.find({ role: { $ne: 'admin' } }).toArray();
    res.json(data.map(u => ({ ...u, id: u._id })));
  });

  app.post("/api/admin/users/:id/toggle-status", async (req, res) => {
    const user = await users.findOne({ _id: new ObjectId(req.params.id) });
    const newStatus = user.status === 'active' ? 'disabled' : 'active';
    await users.updateOne({ _id: new ObjectId(req.params.id) }, { $set: { status: newStatus } });
    res.json({ success: true, status: newStatus });
  });

  // Portfolio API
  app.get("/api/portfolio/:userId", async (req, res) => {
    try {
      const portfolio = await portfolios.findOne({ user_id: req.params.userId });
      res.json(portfolio ? { ...portfolio, id: portfolio._id } : null);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  app.post("/api/portfolio", async (req, res) => {
    try {
      const { userId, templateId, content } = req.body;
      await portfolios.updateOne(
        { user_id: userId },
        { $set: { template_id: templateId, content } },
        { upsert: true }
      );
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to save portfolio" });
    }
  });

  app.post("/api/publish", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const portfolio = await portfolios.findOne({ user_id: userId });
      if (!portfolio) {
        return res.status(404).json({ error: "Portfolio not found. Save before publishing." });
      }

      const user = await users.findOne({ _id: new ObjectId(userId) });
      const baseSlug = toSlug(portfolio?.content?.personalInfo?.fullName || user?.email?.split("@")[0] || "portfolio-user");
      let candidateSlug = baseSlug;
      let attempt = 1;

      while (true) {
        const existing = await portfolios.findOne({ published_slug: candidateSlug, user_id: { $ne: userId } });
        if (!existing) {
          break;
        }
        attempt += 1;
        candidateSlug = `${baseSlug}-${attempt}`;
      }

      await portfolios.updateOne(
        { user_id: userId },
        {
          $set: {
            published_slug: candidateSlug,
            is_published: true,
            published_at: new Date(),
          },
        }
      );

      const publicUrl = `${req.protocol}://${req.get("host")}/u/${candidateSlug}`;
      res.json({ success: true, slug: candidateSlug, publicUrl });
    } catch (e) {
      res.status(500).json({ error: "Failed to publish portfolio" });
    }
  });

  app.get("/api/published/:slug", async (req, res) => {
    try {
      const portfolio = await portfolios.findOne({ published_slug: req.params.slug, is_published: true });
      if (!portfolio) {
        return res.status(404).json({ error: "Published portfolio not found" });
      }
      res.json({ success: true, portfolio });
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch published portfolio" });
    }
  });

  app.get("/u/:slug", async (req, res) => {
    try {
      const portfolio = await portfolios.findOne({ published_slug: req.params.slug, is_published: true });
      if (!portfolio) {
        return res.status(404).send("<h1>Portfolio not found</h1>");
      }
      const html = await renderPublishedPortfolioHtml(portfolio);
      return res.status(200).send(html);
    } catch (e) {
      return res.status(500).send("<h1>Failed to load portfolio</h1>");
    }
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    if (err?.type === "entity.too.large" || err?.status === 413) {
      return res.status(413).json({ error: "Uploaded file is too large. Please use a smaller file." });
    }
    console.error(err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const preferredHmrPort = Number(process.env.HMR_PORT || 24678);
    const hmrPort = await findAvailablePort(preferredHmrPort, HOST);

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          host: "localhost",
          port: hmrPort,
          clientPort: hmrPort,
        },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);

    if (hmrPort !== preferredHmrPort) {
      console.warn(`Preferred HMR port ${preferredHmrPort} busy, using ${hmrPort}`);
    }
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  if (PORT !== preferredPort) {
    console.warn(`Preferred app port ${preferredPort} busy, using ${PORT}`);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
