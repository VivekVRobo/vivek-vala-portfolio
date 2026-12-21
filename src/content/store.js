import { blogPosts, capabilities, education, experience, labProjects, projects, site } from './site';

// Start the redesign with the reviewed defaults. Older browser-only edits are left intact
// under their original keys and are not silently carried into the new public copy.
export const CONTENT_KEY = 'vivek-portfolio-content-redesign-2026-light';
export const defaultContent = { site, projects, labProjects, experience, education, blogPosts, capabilities };

export function loadContent() {
  if (typeof window === 'undefined') return defaultContent;
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) return defaultContent;
    const saved = JSON.parse(raw);
    return {
      ...defaultContent,
      ...saved,
      site: { ...site, ...(saved.site || {}) },
      projects: Array.isArray(saved.projects) ? saved.projects : projects,
      labProjects: Array.isArray(saved.labProjects) ? saved.labProjects : labProjects,
      experience: Array.isArray(saved.experience) ? saved.experience : experience,
      education: Array.isArray(saved.education) ? saved.education : education,
      blogPosts: Array.isArray(saved.blogPosts) ? saved.blogPosts : blogPosts,
      capabilities: Array.isArray(saved.capabilities) ? saved.capabilities : capabilities,
    };
  } catch { return defaultContent; }
}

export function saveContent(data) {
  localStorage.setItem(CONTENT_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event('portfolio-content-change'));
}

export function resetContent() {
  localStorage.removeItem(CONTENT_KEY);
  window.dispatchEvent(new Event('portfolio-content-change'));
}
