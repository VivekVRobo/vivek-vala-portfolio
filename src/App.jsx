import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useRouter } from './router';
import { usePortfolioContent } from './hooks/usePortfolioContent';
import { relatedProjects } from './content/site';

const StudioPage = lazy(() => import('./pages/StudioPage'));
const navItems = [['/projects', 'Projects'], ['/about', 'About'], ['/experience', 'Experience'], ['/skills', 'Skills'], ['/blog', 'Notes'], ['/contact', 'Contact']];

function Header({ path, site }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return <header className="site-header">
    <div className="header-inner shell">
      <Link to="/" className="brand" aria-label={`${site.name}, home`}><span className="brand-mark">{site.name.charAt(0)}<span>.</span></span><span className="brand-name">{site.name}<small>{site.role}</small></span></Link>
      <button className="menu-toggle" aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}<span aria-hidden="true">{open ? '×' : '☰'}</span></button>
      <nav id="primary-navigation" className={`navigation ${open ? 'is-open' : ''}`} aria-label="Primary navigation">
        {navItems.map(([href, label]) => <Link key={href} to={href} onClick={() => setOpen(false)} aria-current={path === href || (href === '/projects' && path.startsWith('/projects/')) || (href === '/blog' && path.startsWith('/blog/')) ? 'page' : undefined}>{label}</Link>)}
        <Link to="/resume" className="nav-resume" aria-current={path === '/resume' ? 'page' : undefined} onClick={() => setOpen(false)}>Résumé</Link>
      </nav>
    </div>
  </header>;
}

function Footer({ site }) {
  return <footer className="footer"><div className="shell footer-inner">
    <div><Link to="/" className="footer-brand">{site.name}<span>.</span></Link><p>Robotics, AI & automation.</p></div>
    <div className="footer-links"><Link to="/projects">Projects</Link><Link to="/about">About</Link><Link to="/experience">Experience</Link><Link to="/skills">Skills</Link><Link to="/blog">Notes</Link><Link to="/resume">Résumé</Link><Link to="/contact">Contact</Link><a href={site.github} target="_blank" rel="noreferrer">GitHub</a></div>
    <div className="footer-bottom"><span>Robotics, AI & automation</span><span>© {new Date().getFullYear()} {site.name}</span></div>
  </div></footer>;
}

function SectionIntro({ eyebrow, title, copy, action }) {
  return <div className="section-intro"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>{action}</div>;
}

function ProjectCard({ project, compact = false }) {
  return <article className={`project-card accent-${project.accent || 'lime'} ${compact ? 'project-card--compact' : ''}`}>
    <div className="project-card-top"><span className="project-category">{project.category}</span><span className="card-glyph" aria-hidden="true">↗</span></div>
    <div className="project-card-main"><h3><Link to={`/projects/${project.slug}`}>{project.title}</Link></h3><p>{project.summary}</p><small className="project-status">{project.stage || project.status}</small></div>
    <div className="project-card-bottom"><div className="tag-list">{(project.tags || []).slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div><span className="card-link">View project <span aria-hidden="true">→</span></span></div>
  </article>;
}

function HomePage({ data }) {
  const published = data.projects.filter((p) => p.published !== false).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  const featured = published.filter((p) => p.featured !== false);
  const spotlight = published.find((p) => p.slug === 'gesture-controlled-robotic-arm');
  const candidates = featured.filter((p) => p.slug !== spotlight?.slug);
  const selection = [];
  for (const project of candidates) if (!selection.some((item) => item.category === project.category)) selection.push(project);
  for (const project of candidates) if (!selection.includes(project)) selection.push(project);
  selection.splice(3);
  return <>
    <section className="home-hero shell">
      <div className="hero-copy"><span className="eyebrow hero-eyebrow">HELLO, I’M</span>
        <h1>{data.site.name}<span className="hero-period">.</span></h1>
        <p className="hero-lede">Robotics, AI <span>&</span> automation.</p>
        <p className="hero-description">{data.site.intro}</p>
        <div className="button-row"><Link to="/projects" className="button button-primary">Explore my projects</Link><Link to="/about" className="button button-outline">More about me</Link></div>
        <div className="hero-facts">{(data.site.stats || []).map(([value, label]) => <div key={value}><strong>{value}</strong><span>{label}</span></div>)}</div>
      </div>
      <Link to="/projects/gesture-controlled-robotic-arm" className="hero-art" aria-label="View the gesture-controlled robotic arm project"><img src="/assets/projects/gesture-arm/physical-hardware.jpg" alt="The gesture-controlled robotic arm on the workbench" /><span className="hero-art-caption"><small>FROM THE WORKBENCH</small><strong>Gesture-Controlled<br />Robotic Arm</strong><span>See the project <span aria-hidden="true">↗</span></span></span></Link>
    </section>
    <section className="section shell selected-work"><SectionIntro eyebrow="SELECTED WORK" title="Selected projects." copy="A selection of robotics, intelligent systems and software work." action={<Link to="/projects" className="text-link">See all {published.length} projects</Link>} />
      {spotlight && <Link to={`/projects/${spotlight.slug}`} className="featured-project"><div className="featured-project-image"><img src="/assets/projects/gesture-arm/electronics-overview.jpg" alt="Control electronics on a breadboard" /><span>CONTROL ELECTRONICS</span></div><div className="featured-project-copy"><span className="eyebrow">PROJECT SPOTLIGHT / ROBOTICS</span><h3>{spotlight.title}</h3><p>{spotlight.summary}</p><div className="feature-status">{spotlight.stage || spotlight.status}</div><span className="feature-action">View project →</span></div></Link>}
      <div className="project-grid">{selection.map((p) => <ProjectCard key={p.slug} project={p} />)}</div>
    </section>
    <section className="about-band"><div className="shell about-band-inner"><div><span className="eyebrow">BACKGROUND</span><h2>Work beyond the projects.</h2></div><div><p>{data.site.background}</p><Link to="/experience" className="button button-dark">View experience</Link></div></div></section>
    <section className="section shell contact-band"><div><span className="eyebrow">GET IN TOUCH</span><h2>Let’s talk.</h2><p>For opportunities, collaborations or questions about the work, get in touch.</p></div><Link to="/contact" className="button button-primary">Contact me</Link></section>
  </>;
}

function PageHero({ eyebrow, title, copy, children, className = '' }) {
  return <header className={`page-hero shell ${className}`}><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{copy && <p>{copy}</p>}{children}</div></header>;
}

function ProjectsPage({ projects }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const all = useMemo(() => projects.filter((p) => p.published !== false).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)), [projects]);
  const categories = ['All', ...new Set(all.map((p) => p.category).filter(Boolean))];
  const filtered = all.filter((p) => (category === 'All' || p.category === category) && [p.title, p.summary, p.category, ...(p.tags || [])].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  return <><PageHero eyebrow="THE WORK" title={<>Projects &<br />{' '}<em>experiments.</em></>} copy="Robotics, intelligent systems and software, with a clear view of what each project has reached." />
    <section className="section shell project-index"><div className="filter-bar"><label className="search-box"><span>Search projects</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try ROS 2, vision or Python" /></label><div className="filters" role="group" aria-label="Filter by category">{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
      <div className="result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}{category !== 'All' ? ` in ${category}` : ''}</div>
      {filtered.length ? <div className="project-grid project-grid--index">{filtered.map((p) => <ProjectCard key={p.slug} project={p} />)}</div> : <div className="empty-state"><h2>No projects found.</h2><p>Try a different search or category.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategory('All'); }}>Clear filters</button></div>}
    </section></>;
}

function ProjectPage({ slug, data }) {
  const project = data.projects.find((p) => p.slug === slug && p.published !== false);
  if (!project) return <NotFoundPage />;
  const related = relatedProjects(project, data.projects, 3);
  const media = (project.media || []).filter((item) => item.url && (item.type === 'video' || item.type === 'image') && !(slug === 'slam-robot-ros2' && item.url === '/assets/projects/slam-robot/archived-trajectory.svg'));
  const notes = (data.blogPosts || []).filter((post) => (post.projectSlugs || []).includes(slug));
  return <><section className={`case-hero shell accent-${project.accent || 'lime'}`}><div className="case-heading"><Link to="/projects" className="back-link">← All projects</Link><span className="eyebrow">{project.category}</span><h1>{project.title}</h1><p>{project.summary}</p><div className="button-row"><a className="button button-primary" href={project.github} target="_blank" rel="noreferrer">View on GitHub</a>{project.docs && <a className="button button-outline" href={project.docs} target="_blank" rel="noreferrer">{slug === 'slam-robot-ros2' ? 'Read the evidence report' : 'Project documentation'}</a>}</div></div>
      {slug === 'gesture-controlled-robotic-arm' ? <figure className="case-photo"><img src="/assets/projects/gesture-arm/physical-hardware.jpg" alt="Gesture-controlled robotic arm on the workbench" /><figcaption>Physical arm prototype</figcaption></figure> : slug === 'slam-robot-ros2' ? <figure className="case-evidence"><a href="/assets/projects/slam-robot/archived-trajectory.svg" target="_blank" rel="noreferrer" aria-label="Open the archived simulation trajectory chart"><img src="/assets/projects/slam-robot/archived-trajectory.svg" alt="Ground truth and aligned SLAM trajectory from an archived Gazebo simulation" /></a><figcaption>One archived Gazebo simulation run · September 2026</figcaption></figure> : <aside className="case-snapshot"><span className="eyebrow">IN THIS PROJECT</span><h2>{project.stage || 'Project overview'}</h2>{(project.implemented || []).length > 0 ? <ul>{project.implemented.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul> : <p>{project.summary}</p>}</aside>}
      </section>
    <div className="shell case-meta"><div><span>AREA</span><strong>{project.category}</strong></div><div><span>TOOLS & TECHNOLOGIES</span><strong>{(project.tags || []).join(' · ')}</strong></div><div><span>CURRENT STAGE</span><strong>{project.stage || project.status}</strong></div></div>
    <section className="section shell case-body"><div className="case-narrative"><span className="eyebrow">THE PROJECT</span><h2>How it works.</h2><p className="case-intro">{project.approach}</p>{project.problem && <p>{project.problem}</p>}
      {project.role && <><h3>Contribution</h3><p>{project.role}</p></>}
      {(project.planned || []).length > 0 && <><h3>Next steps</h3><ul className="detail-list">{project.planned.map((item) => <li key={item}>{item}</li>)}</ul></>}
      {notes.length > 0 && <div className="case-notes"><h3>Related notes</h3>{notes.map((post) => <Link key={post.slug} to={`/blog/${post.slug}`} className="text-link">{post.title} →</Link>)}</div>}
      </div><aside className="case-aside"><span className="eyebrow">EVIDENCE & LIMITS</span><h2>What’s been tested.</h2><p>{project.testing}</p><a href={project.github} target="_blank" rel="noreferrer" className="text-link">View on GitHub →</a></aside></section>
    {media.length > 0 && <section className="section shell case-media"><SectionIntro eyebrow="PROJECT MEDIA" title="A closer look." copy="Media included with the project." /><div className="media-grid">{media.map((item) => <figure key={item.url}>{item.type === 'video' ? <video controls preload="metadata" poster={item.poster || undefined}><source src={item.url} type="video/mp4" />Your browser cannot play this video.</video> : <img src={item.url} alt={item.caption || item.label || project.title} loading="lazy" />}<figcaption><strong>{item.label || 'Project media'}</strong><span>{item.caption}</span>{item.originalUrl && <a href={item.originalUrl} className="text-link" target="_blank" rel="noreferrer">Original recording ↗</a>}</figcaption></figure>)}</div></section>}
    {related.length > 0 && <section className="section shell related-section"><SectionIntro eyebrow="KEEP EXPLORING" title="More projects." action={<Link to="/projects" className="text-link">All projects</Link>} /><div className="project-grid">{related.map((p) => <ProjectCard key={p.slug} project={p} compact />)}</div></section>}
  </>;
}

function AboutPage({ data }) {
  return <><PageHero eyebrow="ABOUT ME" title={<>A bit about<br />{' '}<em>my work.</em></>} copy="Robotics, AI and automation, from prototypes to software." />
    <section className="section shell about-layout"><div className="about-facts"><span className="eyebrow">BACKGROUND</span>{data.education.map((item, i) => <div key={`${item.role}-${i}`}><small>EDUCATION</small><strong>{item.role}</strong><span>{item.org}</span></div>)}{data.experience.length > 0 && <div><small>EXPERIENCE</small><strong>{data.experience.map((item) => item.org).filter(Boolean).join(' & ')}</strong><span>Prototyping, simulation and AI integration</span></div>}</div><div className="about-story"><span className="eyebrow">HELLO</span><h2>I’m {data.site.name.split(' ')[0]}.</h2><p className="lead">{data.site.about || data.site.intro}</p><p>{data.site.background}</p><div className="button-row"><Link className="button button-primary" to="/projects">See my projects</Link><Link className="button button-outline" to="/experience">Experience & education</Link></div></div></section>
    <section className="section shell interest-section"><SectionIntro eyebrow="AREAS OF INTEREST" title="What I work on." /><div className="interest-grid"><article><span>ROBOTICS</span><h3>Control & simulation</h3><p>Robot motion, kinematics, sensors and simulation.</p></article><article><span>AI</span><h3>AI & LLM systems</h3><p>Agent runtimes, language models and interaction.</p></article><article><span>AUTOMATION</span><h3>Workflows & integration</h3><p>n8n, APIs and software that connects different tools.</p></article></div></section>
  </>;
}

function SkillsPage({ data }) {
  const examples = [
    ['Robotics & control', ['slam-robot-ros2', '3dof-robotic-arm', 'line-following-robot', 'robotic-character-interface']],
    ['Embedded & electronics', ['gesture-controlled-robotic-arm', 'custom-pcb-motor-driver', 'line-following-robot']],
    ['AI & LLM systems', ['aurelia-chan', 'universal-brain', 'robotic-character-interface']],
    ['Automation & integration', ['universal-brain', 'jarvis']],
    ['Computer vision', ['cv-object-sorter']],
    ['Software systems', ['http-server-from-scratch', 'universal-brain', 'jarvis', 'aurelia-chan']],
  ];
  return <><PageHero eyebrow="SKILLS & TOOLS" title={<>Skills &<br />{' '}<em>tools.</em></>} copy="The technologies and subjects I use across my work." />
    <section className="section shell skills-list">{data.capabilities.map(([name, detail]) => { const match = examples.find(([label]) => label === name); const linked = (match?.[1] || []).map((slug) => data.projects.find((p) => p.slug === slug && p.published !== false)).filter(Boolean); return <article key={name}><div><h2>{name}</h2><p>{detail}</p></div>{linked.length > 0 && <div className="skill-links"><span>RELATED PROJECTS</span>{linked.map((p) => <Link key={p.slug} to={`/projects/${p.slug}`}>{p.shortTitle || p.title} →</Link>)}</div>}</article>; })}</section>
  </>;
}

function ExperiencePage({ data }) {
  return <><PageHero eyebrow="BACKGROUND" title={<>Experience &<br />{' '}<em>education.</em></>} copy={data.site.experienceSummary} />
    <section className="section shell background-grid"><div><span className="eyebrow">EXPERIENCE</span>{data.experience.length ? data.experience.map((item, i) => <article className="background-entry" key={`${item.role}-${i}`}><h2>{item.org || item.role}</h2>{item.org && <p className="background-role">{item.role}</p>}{item.period && <small>{item.period}</small>}{item.detail && <p>{item.detail}</p>}</article>) : <p>Explore the projects for a closer look at the work.</p>}</div><div><span className="eyebrow">EDUCATION</span>{data.education.map((item, i) => <article className="background-entry" key={`${item.role}-${i}`}><h2>{item.role}</h2>{item.org && <p>{item.org}</p>}{item.period && <small>{item.period}</small>}{item.detail && <p>{item.detail}</p>}</article>)}</div></section>
  </>;
}

function BlogPage({ posts }) {
  return <><PageHero eyebrow="PROJECT NOTES" title={<>Ideas behind<br />{' '}<em>the work.</em></>} copy="Short notes on specific projects, with links to their repositories." /><section className="section shell notes-list">{posts.map((post) => <article key={post.slug}><span>{post.date}</span><div><h2><Link to={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.excerpt}</p></div><Link to={`/blog/${post.slug}`} className="text-link">Read note</Link></article>)}</section></>;
}

function BlogPostPage({ slug, posts, projects }) {
  const post = posts.find((item) => item.slug === slug);
  if (!post) return <NotFoundPage />;
  const linked = (post.projectSlugs || []).map((projectSlug) => projects.find((project) => project.slug === projectSlug && project.published !== false)).filter(Boolean);
  return <article className="article-page shell"><Link to="/blog" className="back-link">← All notes</Link><span className="eyebrow">{post.date}</span><h1>{post.title}</h1><p className="article-lede">{post.excerpt}</p><div className="article-body">{(post.body || []).map((paragraph, i) => <p key={i}>{paragraph}</p>)}{linked.length > 0 && <div className="note-projects"><h2>Related projects</h2>{linked.map((project) => <Link key={project.slug} className="text-link" to={`/projects/${project.slug}`}>{project.shortTitle || project.title} →</Link>)}</div>}{post.source && <a className="button button-outline" href={post.source} target="_blank" rel="noreferrer">View source on GitHub</a>}</div></article>;
}

function ResumePage({ data }) {
  const selected = data.projects.filter((p) => p.published !== false && p.featured !== false).slice(0, 5);
  return <><PageHero eyebrow="RÉSUMÉ" title={<>A concise view<br />{' '}<em>of the work.</em></>} copy="A printable overview of projects, interests and the technologies represented here."><div className="button-row"><button className="button button-primary" onClick={() => window.print()}>Print or save as PDF</button>{data.site.resumeUrl && <a className="button button-outline" href={data.site.resumeUrl} target="_blank" rel="noreferrer">Download résumé</a>}</div></PageHero>
    <section className="section shell"><div className="resume-sheet"><div className="resume-header"><div><h2>{data.site.name}</h2><p>{data.site.role}</p></div><div><a href={`mailto:${data.site.email}`}>{data.site.email}</a><a href={data.site.github}>{data.site.github.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></div></div><div className="resume-columns"><div><h3>About</h3><p>{data.site.intro}</p>{data.education.length > 0 && <><h3>Education</h3>{data.education.map((item, i) => <p key={i}><strong>{item.role}</strong>{item.org && <><br />{item.org}</>}{item.period && <><br />{item.period}</>}</p>)}</>}{data.experience.length > 0 && <><h3>Experience</h3>{data.site.experienceSummary && <p>{data.site.experienceSummary}</p>}{data.experience.map((item, i) => <p key={i}><strong>{item.role}</strong><br />{item.org}{item.period && ` · ${item.period}`}<br />{item.detail}</p>)}</>}<h3>Areas</h3>{data.capabilities.map(([name, detail]) => <p key={name}><strong>{name}</strong><br />{detail}</p>)}</div><div><h3>Selected projects</h3>{selected.map((p) => <div className="resume-project" key={p.slug}><strong>{p.title}</strong><p>{p.summary}</p><small>{p.status}</small></div>)}</div></div></div></section></>;
}

function ContactPage({ site }) {
  const [name, setName] = useState(''); const [subject, setSubject] = useState(''); const [message, setMessage] = useState(''); const [copyStatus, setCopyStatus] = useState('');
  const compose = (event) => { event.preventDefault(); const mailSubject = encodeURIComponent(subject.trim() || 'Portfolio inquiry'); const body = encodeURIComponent(`${message}\n\nFrom: ${name}`); window.location.href = `mailto:${site.email}?subject=${mailSubject}&body=${body}`; };
  const copyEmail = async () => { try { await navigator.clipboard.writeText(site.email); setCopyStatus('Email copied.'); } catch { setCopyStatus('Select the email address above to copy it.'); } };
  return <><PageHero eyebrow="GET IN TOUCH" title={<>Let’s start<br />{' '}<em>a conversation.</em></>} copy="Have a project, an idea or an opportunity to discuss? I’d love to hear about it." />
    <section className="section shell contact-grid"><div className="contact-direct"><span className="eyebrow">SAY HELLO</span><h2>Find me here.</h2><a href={`mailto:${site.email}`}>{site.email}</a><button className="copy-email" type="button" onClick={copyEmail}>Copy email</button><span className="copy-status" role="status">{copyStatus}</span><a href={site.github} target="_blank" rel="noreferrer">GitHub ↗</a>{site.linkedin && <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}</div><form onSubmit={compose} className="contact-form"><label>Your name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Name" required /></label><label><span>Subject <span className="optional">(optional)</span></span><input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What would you like to discuss?" /></label><label>Message<textarea rows="6" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell me a little about what’s on your mind." required /></label><small>This opens a draft in your email app; the form does not send it automatically.</small><button className="button button-primary" type="submit">Compose email</button></form></section></>;
}

function LabPage({ data }) {
  const lab = data.projects.filter((p) => ['universal-brain', 'aurelia-chan', 'robotic-character-interface'].includes(p.slug) && p.published !== false);
  return <><PageHero eyebrow="THE LAB" title={<>Experiments in<br />{' '}<em>progress.</em></>} copy="A closer look at a few evolving software and interaction projects." /><section className="section shell"><div className="project-grid">{lab.map((p) => <ProjectCard key={p.slug} project={p} />)}</div></section></>;
}

function NotFoundPage() { return <section className="shell not-found"><span className="eyebrow">PAGE NOT FOUND</span><h1>Nothing here<br />{' '}<em>just yet.</em></h1><p>This page may have moved.</p><Link className="button button-primary" to="/">Back to home</Link></section>; }

function setMeta(selector, attributes) {
  let node = document.head.querySelector(selector);
  if (!node) { node = document.createElement('meta'); document.head.appendChild(node); }
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
}

export default function App() {
  const { path } = useRouter();
  const data = usePortfolioContent();
  const slug = path.split('/')[2];
  const project = path.startsWith('/projects/') ? data.projects.find((p) => p.slug === slug && p.published !== false) : null;
  const note = path.startsWith('/blog/') ? data.blogPosts.find((p) => p.slug === slug) : null;
  useEffect(() => {
    const titles = { '/': 'Vivek Vala — Robotics, AI & software', '/projects': 'Projects — Vivek Vala', '/about': 'About — Vivek Vala', '/skills': 'Skills — Vivek Vala', '/experience': 'Background — Vivek Vala', '/blog': 'Project notes — Vivek Vala', '/resume': 'Résumé — Vivek Vala', '/contact': 'Contact — Vivek Vala', '/lab': 'Lab — Vivek Vala', '/studio': 'Content Studio — Vivek Vala' };
    const title = project ? `${project.title} — ${data.site.name}` : note ? `${note.title} — ${data.site.name}` : (titles[path] || 'Page not found — Vivek Vala').replaceAll('Vivek Vala', data.site.name);
    const description = project?.summary || note?.excerpt || data.site.strapline;
    document.title = title;
    setMeta('meta[name="description"]', { name: 'description', content: description });
    setMeta('meta[name="robots"]', { name: 'robots', content: path === '/studio' || (!titles[path] && !project && !note) ? 'noindex,nofollow' : 'index,follow' });
    setMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    const canonical = document.querySelector('link[rel="canonical"]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }));
    canonical.href = `${window.location.origin}${path}`;
  }, [path, project, note, data.site.name, data.site.strapline]);

  if (path === '/studio') return <Suspense fallback={<div className="shell loading">Loading editor…</div>}><StudioPage /></Suspense>;
  let page;
  if (path === '/') page = <HomePage data={data} />;
  else if (path === '/projects') page = <ProjectsPage projects={data.projects} />;
  else if (path.startsWith('/projects/')) page = <ProjectPage slug={slug} data={data} />;
  else if (path === '/about') page = <AboutPage data={data} />;
  else if (path === '/skills') page = <SkillsPage data={data} />;
  else if (path === '/experience') page = <ExperiencePage data={data} />;
  else if (path === '/blog') page = <BlogPage posts={data.blogPosts} />;
  else if (path.startsWith('/blog/')) page = <BlogPostPage slug={slug} posts={data.blogPosts} projects={data.projects} />;
  else if (path === '/resume') page = <ResumePage data={data} />;
  else if (path === '/contact') page = <ContactPage site={data.site} />;
  else if (path === '/lab') page = <LabPage data={data} />;
  else page = <NotFoundPage />;
  return <><a href="#main" className="skip-link">Skip to content</a><Header path={path} site={data.site} /><main id="main">{page}</main><Footer site={data.site} /></>;
}
