import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useRouter } from './router';
import { usePortfolioContent } from './hooks/usePortfolioContent';
import { relatedProjects } from './content/site';

const StudioPage = lazy(() => import('./pages/StudioPage'));
const navItems = [['/projects', 'Projects'], ['/about', 'About'], ['/skills', 'Skills'], ['/blog', 'Notes'], ['/contact', 'Contact']];

function Header({ path, site }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return <header className="site-header">
    <div className="header-inner shell">
      <Link to="/" className="brand" aria-label={`${site.name}, home`}><span className="brand-mark">{site.name.charAt(0)}<span>.</span></span><span className="brand-name">{site.name}<small>{site.role}</small></span></Link>
      <button className="menu-toggle" aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}<span aria-hidden="true">{open ? '×' : '☰'}</span></button>
      <nav id="primary-navigation" className={`navigation ${open ? 'is-open' : ''}`} aria-label="Primary navigation">
        {navItems.map(([href, label]) => <Link key={href} to={href} onClick={() => setOpen(false)} aria-current={path === href || (href === '/projects' && path.startsWith('/projects/')) || (href === '/blog' && path.startsWith('/blog/')) ? 'page' : undefined}>{label}</Link>)}
        <Link to="/resume" className="nav-resume" onClick={() => setOpen(false)}>Résumé</Link>
      </nav>
    </div>
  </header>;
}

function Footer({ site }) {
  return <footer className="footer"><div className="shell footer-inner">
    <div><Link to="/" className="footer-brand">{site.name}<span>.</span></Link><p>Robotics, AI and software.</p></div>
    <div className="footer-links"><Link to="/projects">Projects</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link><a href={site.github} target="_blank" rel="noreferrer">GitHub</a></div>
    <div className="footer-bottom"><span>Robotics & automation</span><span>© {new Date().getFullYear()} Vivek Vala</span></div>
  </div></footer>;
}

function SectionIntro({ eyebrow, title, copy, action }) {
  return <div className="section-intro"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>{action}</div>;
}

function ProjectCard({ project, compact = false }) {
  return <article className={`project-card accent-${project.accent || 'lime'} ${compact ? 'project-card--compact' : ''}`}>
    <div className="project-card-top"><span className="project-category">{project.eyebrow || project.category}</span><span className="card-glyph" aria-hidden="true">+</span></div>
    <div className="project-card-main"><h3><Link to={`/projects/${project.slug}`}>{project.title}</Link></h3><p>{project.summary}</p><small className="project-status">{project.status}</small></div>
    <div className="project-card-bottom"><div className="tag-list">{(project.tags || []).slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div><span className="card-link">View project</span></div>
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
      <figure className="hero-art"><img src="/assets/portfolio-concept.png" alt="" /><figcaption>Concept illustration · not a project photograph</figcaption></figure>
    </section>
    <section className="section shell selected-work"><SectionIntro eyebrow="SELECTED WORK" title="Selected projects." copy="A selection of robotics, intelligent systems and software work." action={<Link to="/projects" className="text-link">See all {published.length} projects</Link>} />
      {spotlight && <Link to={`/projects/${spotlight.slug}`} className="featured-project"><div className="featured-project-image"><img src="/assets/projects/gesture-arm/physical-hardware.jpg" alt="Articulated robotic arm on a work surface" /><span>PHYSICAL DEMONSTRATION</span></div><div className="featured-project-copy"><span className="eyebrow">PROJECT SPOTLIGHT / ROBOTICS</span><h3>{spotlight.title}</h3><p>{spotlight.summary}</p><div className="feature-status">{spotlight.status}</div><span className="feature-action">View the project</span></div></Link>}
      <div className="project-grid">{selection.map((p) => <ProjectCard key={p.slug} project={p} />)}</div>
    </section>
    <section className="about-band"><div className="shell about-band-inner"><div><span className="eyebrow">BACKGROUND</span><h2>A little about my work.</h2></div><div><p>{data.site.background}</p><Link to="/about" className="button button-dark">Get to know me</Link></div></div></section>
    <section className="section shell contact-band"><div><span className="eyebrow">GET IN TOUCH</span><h2>Let’s talk.</h2><p>For opportunities, collaborations or questions about the work, get in touch.</p></div><Link to="/contact" className="button button-primary">Contact me</Link></section>
  </>;
}

function PageHero({ eyebrow, title, copy, children, className = '' }) {
  return <header className={`page-hero shell ${className}`}><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{copy && <p>{copy}</p>}{children}</div><div className="page-hero-art" aria-hidden="true"><span /><span /><span /></div></header>;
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
  const media = (project.media || []).filter((item) => item.url && (item.type === 'video' || item.type === 'image'));
  return <><section className={`case-hero shell accent-${project.accent || 'lime'}`}><div className="case-heading"><Link to="/projects" className="back-link">All projects</Link><span className="eyebrow">{project.eyebrow || project.category}</span><h1>{project.title}</h1><p>{project.summary}</p><div className="button-row"><a className="button button-primary" href={project.github} target="_blank" rel="noreferrer">View repository</a>{project.docs && <a className="button button-outline" href={project.docs} target="_blank" rel="noreferrer">Project documentation</a>}</div></div>
      <div className={`case-art ${slug === 'gesture-controlled-robotic-arm' ? 'case-art--photo' : ''}`}>
        {slug === 'gesture-controlled-robotic-arm' ? <img src="/assets/projects/gesture-arm/physical-hardware.jpg" alt="Gesture-controlled robotic arm on the workbench" /> : <><span className="case-art-label">PROJECT / {project.category}</span><div className="case-art-symbol" aria-hidden="true"><i /><i /><i /><b>+</b></div><strong>{project.shortTitle || project.title}</strong><small>{(project.tags || []).slice(0, 3).join(' / ')}</small></>}
      </div></section>
    <div className="shell case-meta"><div><span>AREA</span><strong>{project.category}</strong></div><div><span>TOOLS & TECHNOLOGIES</span><strong>{(project.tags || []).join(' · ')}</strong></div><div><span>CURRENT STATE</span><strong>{project.status}</strong></div></div>
    <section className="section shell case-body"><div className="case-narrative"><span className="eyebrow">THE PROJECT</span><h2>What it explores.</h2><p className="case-intro">{project.approach}</p>{project.problem && <p>{project.problem}</p>}
      {(project.implemented || []).length > 0 && <><h3>Inside the repository</h3><ul className="detail-list">{project.implemented.map((item) => <li key={item}>{item}</li>)}</ul></>}
      {project.role && <><h3>Contribution</h3><p>{project.role}</p></>}
      {(project.planned || []).length > 0 && <><h3>Next steps</h3><ul className="detail-list">{project.planned.map((item) => <li key={item}>{item}</li>)}</ul></>}
      </div><aside className="case-aside"><span className="eyebrow">WHERE IT STANDS</span><h2>{project.status}</h2><p>{project.testing}</p><a href={project.github} target="_blank" rel="noreferrer" className="text-link">Read the repository</a></aside></section>
    {media.length > 0 && <section className="section shell case-media"><SectionIntro eyebrow="PROJECT MEDIA" title="A closer look." copy="Media included with the project." /><div className="media-grid">{media.map((item) => <figure key={item.url}>{item.type === 'video' ? <video controls preload="metadata" poster={item.poster || undefined}><source src={item.url} type="video/mp4" />Your browser cannot play this video.</video> : <img src={item.url} alt={item.caption || item.label || project.title} loading="lazy" />}<figcaption><strong>{item.label || 'Project media'}</strong><span>{item.caption}</span></figcaption></figure>)}</div></section>}
    {related.length > 0 && <section className="section shell related-section"><SectionIntro eyebrow="KEEP EXPLORING" title="More projects." action={<Link to="/projects" className="text-link">All projects</Link>} /><div className="project-grid">{related.map((p) => <ProjectCard key={p.slug} project={p} compact />)}</div></section>}
  </>;
}

function AboutPage({ data }) {
  return <><PageHero eyebrow="ABOUT ME" title={<>A little more<br />{' '}<em>about me.</em></>} copy="Robotics, software and the questions that sit between them." />
    <section className="section shell about-layout"><div className="about-stamp" aria-hidden="true"><span>VV</span><small>ROBOTICS / AI / SOFTWARE</small></div><div className="about-story"><span className="eyebrow">HELLO THERE</span><h2>I’m {data.site.name.split(' ')[0]}.</h2><p className="lead">{data.site.intro}</p><p>{data.site.background} My interests include AI, robotics, workflow systems, automation, LLMs and API integration.</p><p>Some are physical demonstrations; others are simulations or software experiments. Each project page describes its current state and links to the source.</p><div className="button-row"><Link className="button button-primary" to="/projects">Explore the work</Link><Link className="button button-outline" to="/experience">My background</Link><Link className="button button-outline" to="/contact">Get in touch</Link></div></div></section>
    <section className="section shell"><SectionIntro eyebrow="AREAS OF INTEREST" title="What I like to explore." /><div className="interest-grid"><article><span>ROBOTICS</span><h3>Machines that move</h3><p>Control, kinematics, sensors and the software that connects them.</p></article><article><span>AI</span><h3>Intelligent systems</h3><p>Agent runtimes, interaction and systems that can work alongside people.</p></article><article><span>SOFTWARE</span><h3>How things work</h3><p>From desktop tools to networking and the architecture behind an idea.</p></article></div></section>
  </>;
}

function SkillsPage({ data }) {
  const examples = [
    ['Robotics & control', ['slam-robot-ros2', '3dof-robotic-arm', 'line-following-robot']],
    ['Embedded & electronics', ['gesture-controlled-robotic-arm', 'custom-pcb-motor-driver', 'jarvis']],
    ['AI & LLM systems', ['aurelia-chan', 'universal-brain', 'robotic-character-interface']],
    ['Automation & integration', ['universal-brain', 'jarvis']],
    ['Computer vision', ['cv-object-sorter']],
    ['Software systems', ['http-server-from-scratch', 'universal-brain', 'jarvis']],
  ];
  return <><PageHero eyebrow="SKILLS & TOOLS" title={<>The tools behind<br />{' '}<em>the work.</em></>} copy="Technologies, tools and areas I use across my projects and work." />
    <section className="section shell skills-list">{data.capabilities.map(([name, detail]) => { const match = examples.find(([label]) => label === name); const linked = (match?.[1] || []).map((slug) => data.projects.find((p) => p.slug === slug && p.published !== false)).filter(Boolean); return <article key={name}><div><h2>{name}</h2><p>{detail}</p></div><div className="skill-links"><span>EXPLORE IN PROJECTS</span>{linked.map((p) => <Link key={p.slug} to={`/projects/${p.slug}`}>{p.shortTitle || p.title}</Link>)}</div></article>; })}</section>
  </>;
}

function ExperiencePage({ data }) {
  return <><PageHero eyebrow="BACKGROUND" title={<>Experience &<br />{' '}<em>education.</em></>} copy="A little context about my work and education." />
    <section className="section shell background-grid"><div><span className="eyebrow">EXPERIENCE</span>{data.site.experienceSummary && <p className="experience-summary">{data.site.experienceSummary}</p>}{data.experience.length ? data.experience.map((item, i) => <article className="background-entry" key={`${item.role}-${i}`}><h2>{item.role}</h2>{item.period && <small>{item.period}</small>}{item.org && <p><strong>{item.org}</strong></p>}{item.detail && <p>{item.detail}</p>}</article>) : <p>Explore the projects for a closer look at the work.</p>}</div><div><span className="eyebrow">EDUCATION</span>{data.education.map((item, i) => <article className="background-entry" key={`${item.role}-${i}`}><h2>{item.role}</h2>{item.org && <p>{item.org}</p>}{item.period && <small>{item.period}</small>}{item.detail && <p>{item.detail}</p>}</article>)}<Link className="button button-primary" to="/projects">View projects</Link></div></section>
  </>;
}

function BlogPage({ posts }) {
  return <><PageHero eyebrow="PROJECT NOTES" title={<>Ideas behind<br />{' '}<em>the work.</em></>} copy="Short notes on specific projects, with links to their repositories." /><section className="section shell notes-list">{posts.map((post) => <article key={post.slug}><span>{post.date}</span><div><h2><Link to={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.excerpt}</p></div><Link to={`/blog/${post.slug}`} className="text-link">Read note</Link></article>)}</section></>;
}

function BlogPostPage({ slug, posts }) {
  const post = posts.find((item) => item.slug === slug);
  if (!post) return <NotFoundPage />;
  return <article className="article-page shell"><Link to="/blog" className="back-link">All notes</Link><span className="eyebrow">{post.date}</span><h1>{post.title}</h1><p className="article-lede">{post.excerpt}</p><div className="article-body">{(post.body || []).map((paragraph, i) => <p key={i}>{paragraph}</p>)}{post.source && <a className="button button-primary" href={post.source} target="_blank" rel="noreferrer">Read the project repository</a>}</div></article>;
}

function ResumePage({ data }) {
  const selected = data.projects.filter((p) => p.published !== false && p.featured !== false).slice(0, 5);
  return <><PageHero eyebrow="RÉSUMÉ" title={<>A concise view<br />{' '}<em>of the work.</em></>} copy="A printable overview of projects, interests and the technologies represented here."><div className="button-row"><button className="button button-primary" onClick={() => window.print()}>Print or save as PDF</button>{data.site.resumeUrl && <a className="button button-outline" href={data.site.resumeUrl} target="_blank" rel="noreferrer">Download résumé</a>}</div></PageHero>
    <section className="section shell"><div className="resume-sheet"><div className="resume-header"><div><h2>{data.site.name}</h2><p>{data.site.role}</p></div><div><a href={`mailto:${data.site.email}`}>{data.site.email}</a><a href={data.site.github}>{data.site.github.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></div></div><div className="resume-columns"><div><h3>About</h3><p>{data.site.intro}</p>{data.education.length > 0 && <><h3>Education</h3>{data.education.map((item, i) => <p key={i}><strong>{item.role}</strong>{item.org && <><br />{item.org}</>}{item.period && <><br />{item.period}</>}</p>)}</>}{data.experience.length > 0 && <><h3>Experience</h3>{data.site.experienceSummary && <p>{data.site.experienceSummary}</p>}{data.experience.map((item, i) => <p key={i}><strong>{item.role}</strong><br />{item.org}{item.period && ` · ${item.period}`}<br />{item.detail}</p>)}</>}<h3>Areas</h3>{data.capabilities.map(([name, detail]) => <p key={name}><strong>{name}</strong><br />{detail}</p>)}</div><div><h3>Selected projects</h3>{selected.map((p) => <div className="resume-project" key={p.slug}><strong>{p.title}</strong><p>{p.summary}</p><small>{p.status}</small></div>)}</div></div></div></section></>;
}

function ContactPage({ site }) {
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [message, setMessage] = useState('');
  const compose = (event) => { event.preventDefault(); const subject = encodeURIComponent(`Portfolio inquiry from ${name}`); const body = encodeURIComponent(`${message}\n\nFrom: ${name}${email ? ` <${email}>` : ''}`); window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`; };
  return <><PageHero eyebrow="GET IN TOUCH" title={<>Let’s start<br />{' '}<em>a conversation.</em></>} copy="Have a project, an idea or an opportunity to discuss? I’d love to hear about it." />
    <section className="section shell contact-grid"><div className="contact-direct"><span className="eyebrow">SAY HELLO</span><h2>Find me here.</h2><a href={`mailto:${site.email}`}>{site.email}</a><a href={site.github} target="_blank" rel="noreferrer">GitHub</a>{site.linkedin && <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}<p>Or use the form to open a draft in your email app.</p></div><form onSubmit={compose} className="contact-form"><label>Your name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Name" required /></label><label>Your email <span>(optional)</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" /></label><label>Message<textarea rows="6" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell me a little about what’s on your mind." required /></label><button className="button button-primary" type="submit">Compose email</button><small>This opens your email app; the form does not send a message by itself.</small></form></section></>;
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
  else if (path.startsWith('/blog/')) page = <BlogPostPage slug={slug} posts={data.blogPosts} />;
  else if (path === '/resume') page = <ResumePage data={data} />;
  else if (path === '/contact') page = <ContactPage site={data.site} />;
  else if (path === '/lab') page = <LabPage data={data} />;
  else page = <NotFoundPage />;
  return <><a href="#main" className="skip-link">Skip to content</a><Header path={path} site={data.site} /><main id="main">{page}</main><Footer site={data.site} /></>;
}
