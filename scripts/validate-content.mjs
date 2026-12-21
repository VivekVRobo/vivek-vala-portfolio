import { blogPosts, education, experience, projects, site } from '../src/content/site.js';

const errors = [];
const slugs = new Set();
const required = ['slug', 'title', 'summary', 'status', 'category', 'approach', 'testing', 'github'];
for (const project of projects) {
  for (const field of required) {
    if (typeof project[field] !== 'string' || !project[field].trim()) errors.push(`${project.slug || 'project'}: missing ${field}`);
  }
  if (slugs.has(project.slug)) errors.push(`Duplicate project slug: ${project.slug}`);
  slugs.add(project.slug);
  if (!/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(project.github || '')) errors.push(`${project.slug}: invalid GitHub repository URL`);
  for (const field of ['tags', 'implemented', 'planned', 'media']) if (!Array.isArray(project[field])) errors.push(`${project.slug}: ${field} must be an array`);
  for (const media of project.media || []) if (!['image', 'video'].includes(media.type) || !media.url) errors.push(`${project.slug}: invalid media item`);
}
const noteSlugs = new Set();
for (const note of blogPosts) {
  if (!note.slug || !note.title || !note.excerpt || !Array.isArray(note.body) || !note.body.length) errors.push('A project note is incomplete');
  if (noteSlugs.has(note.slug)) errors.push(`Duplicate note slug: ${note.slug}`);
  noteSlugs.add(note.slug);
  for (const projectSlug of note.projectSlugs || []) if (!slugs.has(projectSlug)) errors.push(`${note.slug}: unknown related project ${projectSlug}`);
}
if (!site.name || !site.email || !site.github) errors.push('Site contact details are incomplete');
if (!Array.isArray(experience) || !Array.isArray(education)) errors.push('Background collections must be arrays');

// Guard the specific evidence boundaries corrected during this redesign.
const bySlug = Object.fromEntries(projects.map((project) => [project.slug, project]));
const checks = [
  ['gesture-controlled-robotic-arm', /latency.*unmeasured/i],
  ['robotic-character-interface', /simulation.*physical.*pending/i],
  ['cv-object-sorter', /real.camera.*physical.*pending/i],
  ['line-following-robot', /simulation.*physical.*pending/i],
  ['custom-pcb-motor-driver', /preliminary.*hardware.*pending/i],
];
for (const [slug, pattern] of checks) if (bySlug[slug] && !pattern.test(bySlug[slug].status)) errors.push(`${slug}: review the evidence-status boundary`);
if (errors.length) { console.error('Portfolio content validation failed:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log(`Portfolio content valid: ${projects.length} projects and ${blogPosts.length} notes with unique routes.`);
