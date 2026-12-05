/**
 * Custom HTML/CSS templates: substitute {{placeholders}} with portfolio data.
 * Used by live preview, export, and server-side published pages.
 */

import { normalizePortfolioContent } from './portfolioUtils.js';

export const escapeHtml = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

const isImageMedia = (item = {}) =>
  item.mediaType?.startsWith('image/') || String(item.mediaUrl || '').startsWith('data:image/');
const isPdfMedia = (item = {}) =>
  item.mediaType === 'application/pdf' || String(item.mediaUrl || '').startsWith('data:application/pdf');

function sanitizeCssColor(value) {
  const s = String(value || '').trim();
  if (/^#[0-9A-Fa-f]{3,8}$/.test(s)) return s;
  if (/^rgb(a)?\([\d\s.,%]+\)$/i.test(s)) return s;
  return '#6366f1';
}

function sanitizeFontFamily(value) {
  const s = String(value || '').trim();
  if (['Inter', 'Outfit', 'Georgia'].includes(s)) return s;
  return 'Inter';
}

function buildSkillsHtml(skills) {
  const list = Array.isArray(skills) ? skills.filter(Boolean) : [];
  if (!list.length) return '';
  return `<ul class="portify-skills">${list.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`;
}

function buildEducationHtml(education) {
  const list = Array.isArray(education)
    ? education.filter((item) => item?.school || item?.degree || item?.year)
    : [];
  if (!list.length) return '';
  return `<div class="portify-education">${list
    .map(
      (item) =>
        `<div class="portify-edu-item"><h3>${escapeHtml(item.degree || '')}</h3><p>${escapeHtml(item.school || '')}</p>${item.year ? `<p>${escapeHtml(item.year)}</p>` : ''}</div>`
    )
    .join('')}</div>`;
}

function buildProjectsHtml(projects) {
  const list = Array.isArray(projects)
    ? projects.filter((item) => item?.title || item?.description)
    : [];
  if (!list.length) return '';
  return `<div class="portify-projects">${list
    .map(
      (p) =>
        `<article class="portify-project"><h3>${escapeHtml(p.title || '')}</h3><p>${escapeHtml(p.description || '')}</p>${p.link ? `<a href="${escapeHtml(p.link)}" target="_blank" rel="noreferrer">${escapeHtml(p.link)}</a>` : ''}</article>`
    )
    .join('')}</div>`;
}

function buildAchievementsHtml(achievements) {
  const list = Array.isArray(achievements) ? achievements.filter((a) => a?.value || a?.label) : [];
  if (!list.length) return '';
  return `<div class="portify-achievements">${list
    .map(
      (a) =>
        `<div><span class="portify-ach-value">${escapeHtml(a.value || '')}</span> <span class="portify-ach-label">${escapeHtml(a.label || '')}</span></div>`
    )
    .join('')}</div>`;
}

function buildCertificatesHtml(certificates) {
  const list = Array.isArray(certificates)
    ? certificates.filter((item) => item?.name || item?.issuer)
    : [];
  if (!list.length) return '';
  return `<ul class="portify-certs">${list
    .map((cert) => {
      const thumb = cert.mediaUrl
        ? isImageMedia(cert)
          ? `<img src="${escapeHtml(cert.mediaUrl)}" alt="" width="24" height="24" style="object-fit:cover;border-radius:4px;vertical-align:middle;margin-right:8px;">`
          : `<span style="margin-right:8px;font-weight:700;">${isPdfMedia(cert) ? 'PDF' : 'DOC'}</span>`
        : '';
      const namePart = cert.certificateLink
        ? `<a href="${escapeHtml(cert.certificateLink)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHtml(cert.name || '')}</strong></a>`
        : `<strong>${escapeHtml(cert.name || '')}</strong>`;
      const issuerPart = cert.issuer ? ` — ${escapeHtml(cert.issuer)}` : '';
      return `<li>${thumb}${namePart}${issuerPart}</li>`;
    })
    .join('')}</ul>`;
}

function buildSocialHtml(content) {
  const socialLinks = Array.isArray(content.socialLinks) ? content.socialLinks.filter((item) => item?.url) : [];
  const parts = [];
  if (content.personalInfo?.email) {
    parts.push(`<a href="mailto:${escapeHtml(content.personalInfo.email)}">Email</a>`);
  }
  if (content.personalInfo?.phone) {
    parts.push(`<a href="tel:${escapeHtml(content.personalInfo.phone)}">Phone</a>`);
  }
  socialLinks.forEach((link) => {
    parts.push(`<a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(link.label || 'Link')}</a>`);
  });
  if (!parts.length) return '';
  return `<div class="portify-social">${parts.join(' ')}</div>`;
}

function buildPlaceholderMap(content) {
  const c = normalizePortfolioContent(content);
  const pi = c.personalInfo || {};
  const theme = c.theme || {};
  const primaryColor = sanitizeCssColor(theme.primaryColor);
  const fontFamily = sanitizeFontFamily(theme.fontFamily);

  return {
    fullName: escapeHtml(pi.fullName || ''),
    role: escapeHtml(pi.role || ''),
    about: escapeHtml(pi.about || ''),
    email: escapeHtml(pi.email || ''),
    phone: escapeHtml(pi.phone || ''),
    profileImage: escapeHtml(pi.profileImage || ''),
    primaryColor,
    fontFamily: escapeHtml(fontFamily),
    skillsHtml: buildSkillsHtml(c.skills),
    educationHtml: buildEducationHtml(c.education),
    projectsHtml: buildProjectsHtml(c.projects),
    achievementsHtml: buildAchievementsHtml(c.achievements),
    certificatesHtml: buildCertificatesHtml(c.certificates),
    socialHtml: buildSocialHtml(c),
  };
}

function applyPlaceholders(templateString, map) {
  if (!templateString) return '';
  let out = templateString;
  for (const [key, value] of Object.entries(map)) {
    const re = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
    out = out.replace(re, () => value);
  }
  return out;
}

function ensureFullDocument(innerHtml, styleCss, titleText = 'Portfolio') {
  const trimmed = innerHtml.trim();
  const cssBlock = styleCss?.trim() ? `\n${styleCss.trim()}\n` : '';
  const safeTitle = titleText ? escapeHtml(String(titleText)) : 'Portfolio';

  if (/^<!DOCTYPE/i.test(trimmed) || /<html[\s>]/i.test(trimmed)) {
    if (!cssBlock) return trimmed;
    if (/<\/head>/i.test(trimmed)) {
      return trimmed.replace(/<\/head>/i, `<style>${cssBlock}</style></head>`);
    }
    if (/<head[^>]*>/i.test(trimmed)) {
      return trimmed.replace(/<head[^>]*>/i, (m) => `${m}<style>${cssBlock}</style>`);
    }
    return trimmed.replace(/<html[^>]*>/i, (m) => `${m}<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><style>${cssBlock}</style></head>`);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${safeTitle}</title>
  <style>${cssBlock}</style>
</head>
<body>
${trimmed}
</body>
</html>`;
}

/**
 * @param {string} customHtml - Body fragment or full HTML document
 * @param {string} customCss - Stylesheet (injected into head)
 * @param {object} content - Portfolio content object
 * @returns {string} Complete HTML document
 */
export function buildCustomPortfolioDocument(customHtml, customCss, content) {
  const map = buildPlaceholderMap(content);
  const filledHtml = applyPlaceholders(String(customHtml || ''), map);
  const filledCss = applyPlaceholders(String(customCss || ''), map);
  const rawTitle = String(content?.personalInfo?.fullName || '').trim() || 'Portfolio';
  return ensureFullDocument(filledHtml, filledCss, rawTitle);
}
