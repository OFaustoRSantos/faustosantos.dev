import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { getContent, href, routePath, type Content, type Locale, type Project, type Route } from "../lib/content";
import { ExperienceRail, Header, Motion, PrintButton } from "./controls";
import { BrandMark } from "./brand-mark";
import { MotionToggle, Opening } from "./construction-motion";
import { BrickDivider, ConstructionSections } from "./construction-sections";

function Reveal({ children, className = "", index = 0 }: { children: ReactNode; className?: string; index?: number }) {
  return <div data-reveal className={className} style={{ "--delay": `${Math.min(index * 90, 450)}ms` } as CSSProperties}>{children}</div>;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

function Metrics({ items, className = "" }: { items: { value: string; label: string }[]; className?: string }) {
  return <dl className={`metrics ${className}`}>{items.map((item) => <div key={item.label}><dt>{item.value}</dt><dd>{item.label}</dd></div>)}</dl>;
}

function Trajectory({ text }: { text: Content["hero"] }) {
  return (
    <div className="trajectory" role="group" aria-label={text.trajectory}>
      <ol className="trajectory-nodes">
        {text.milestones.map((milestone, index) => <li key={milestone.title} className={`milestone milestone-${index}`}>
          <span className="milestone-copy"><span className="micro">{milestone.date}</span><span>{milestone.title}</span></span>
          <span className="milestone-dot" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        </li>)}
      </ol>
    </div>
  );
}

function BuildingScene({ text, locale }: { text: Content["construction"]; locale: Locale }) {
  return <div className="build-scene">
    <p className="micro scene-caption">{text.drawing}</p>
    <div className="construction-drawing" aria-hidden="true">
      <span className="dimension dimension-top">F / 01</span>
      <BrandMark className="sculpture" />
      <span className="drawing-spark spark-one">✳</span><span className="drawing-spark spark-two">+</span>
      <span className="drawing-note preserve-lines">{text.sketch}</span>
      <span className="dimension dimension-bottom">{text.process}</span>
    </div>
    <div className="build-courses">{text.blocks.map((block, index) => <a className={`build-brick build-brick-${index}`} key={block.name} href={block.path.startsWith("#") ? block.path : href(locale, block.path)}>
      <span className="micro">0{index + 1}</span><span><strong>{block.name}</strong><span className="brick-label">{block.label}</span></span><span className="brick-arrow" aria-hidden="true">↗</span>
    </a>)}</div>
    <p className="micro scene-foundation"><span aria-hidden="true">↳</span> {text.foundation}</p>
  </div>;
}

function Hero({ text, construction, locale }: { text: Content["hero"]; construction: Content["construction"]; locale: Locale }) {
  return <section className="home-hero">
    <div className="container hero-layout"><div className="hero-copy">
      <p className="construction-label"><span aria-hidden="true">🧱</span>{construction.label}</p>
      <p className="hero-pill"><span aria-hidden="true" />{text.eyebrow}</p>
      <h1>{text.title.map((line, index) => <span className={index === 2 ? "muted-line" : ""} key={line}>{line}</span>)}</h1>
      <p className="hero-description">{text.description}</p>
      <div className="button-row">
        <a className="button button-white button-pill" href="#work">{text.primary}<span aria-hidden="true">↓</span></a>
        <a className="button button-outline button-pill" href={href(locale, "story")}>{text.secondary}<span aria-hidden="true">→</span></a>
      </div>
    </div><BuildingScene text={construction} locale={locale} /></div>
    <div className="container"><Trajectory text={text} /></div>
  </section>;
}

function StoryInvitation({ content, locale }: { content: Content; locale: Locale }) {
  const text = content.storyInvite;
  return <section className="story-invitation" aria-labelledby="story-invitation-title">
    <div className="ribbon-shell">
      <a className="story-ribbon" href={href(locale, "story")}>
        <span className="sr-only">{text.cta}</span>
        <span className="marquee-window" aria-hidden="true"><span className="marquee-track">{[0, 1].map((repeat) => <span className="marquee-group" key={repeat}>{text.marquee.map((phrase, index) => <span key={phrase}><span className="ribbon-symbol">{index === 0 ? "🧱" : "↗"}</span>{phrase}</span>)}</span>)}</span></span>
      </a>
    </div>
    <div className="container">
      <div className="invitation-toolbar"><p className="micro">{text.notes}</p><MotionToggle pause={content.construction.pause} play={content.construction.play} /></div>
      <div className="invitation-layout">
        <Reveal className="invitation-copy"><Eyebrow>{text.eyebrow}</Eyebrow><h2 className="preserve-lines" id="story-invitation-title">{text.title}</h2><p>{text.description}</p><a className="button button-blue" href={href(locale, "story")}>{text.cta}<span aria-hidden="true">↗</span></a></Reveal>
        <div className="field-photos">{text.photos.map((photo, index) => <Reveal className={`field-photo field-photo-${index}`} key={photo.caption} index={index}>
          <figure>{photo.src
            ? <Image src={photo.src} alt={photo.alt} width={600} height={750} sizes="(max-width: 760px) 42vw, 230px" />
            : <div className="photo-sketch" role="img" aria-label={photo.prompt}><span className="sketch-symbol" aria-hidden="true">{["↗", "✳", "⌁"][index]}</span><p>{photo.prompt}</p><span className="micro">PHOTO / {String(index + 1).padStart(2, "0")}</span></div>}
            <figcaption>{photo.caption}</figcaption>
          </figure>
        </Reveal>)}</div>
      </div>
      {text.photos.some((photo) => !photo.src) && <p className="photo-editorial-note micro">{text.photoNote}</p>}
    </div>
  </section>;
}

function InternshipDetails({ text, close, name }: { text: Content["experience"]["details"]; close: string; name: string }) {
  return <div id="internship-details" className="star-panel" popover="auto" role="dialog" aria-labelledby="internship-details-title">
    <div className="star-panel-head"><div><p className="eyebrow">{name}</p><h4 id="internship-details-title">{text.title}</h4><p>{text.intro}</p></div>
      <button type="button" className="star-panel-close" popoverTarget="internship-details" popoverTargetAction="hide">{close}<span aria-hidden="true"> ×</span></button></div>
    <ol className="star-entries">{text.items.map((item) => <li key={item.title}><h5>{item.title}</h5>
      <dl>{item.steps.map((step, i) => <div key={text.labels[i]}><dt>{text.labels[i]}</dt><dd>{step}</dd></div>)}</dl></li>)}</ol>
  </div>;
}

function Flows({ project, text }: { project: Project; text: Content["work"] }) {
  if (project.flows.length === 0) return null;
  return <section className="section flows-section"><div className="container">
    <Reveal><Eyebrow>{text.flows}</Eyebrow><h2>{text.flowsTitle}</h2>
      <ul className="flow-legend">{Object.entries(text.flowActors).map(([actor, label]) => <li key={actor} data-actor={actor}>{label}</li>)}</ul></Reveal>
    {project.flows.map((flow) => <figure className="flow" key={flow.title}>
      <figcaption><span className="badge">{flow.kind}</span><h3>{flow.title}</h3></figcaption>
      <ol className="flow-steps" style={{ "--steps": flow.steps.length } as CSSProperties}>{flow.steps.map((step) => <li key={step.title} data-actor={step.actor}>
        <span className="micro">{text.flowActors[step.actor as keyof typeof text.flowActors]}</span><strong>{step.title}</strong><span>{step.text}</span></li>)}</ol>
      <p className="flow-loop"><span aria-hidden="true">↺ </span>{flow.loop}</p>
    </figure>)}
  </div></section>;
}

function Experience({ content, locale, expanded = false }: { content: Content; locale: Locale; expanded?: boolean }) {
  const cards = content.experience.items.flatMap((item) => [<article className="experience-card" key={item.name}>
    <p className="micro experience-date">{item.date}</p>
    <h3>{item.slug ? <a href={href(locale, `projects/${item.slug}`)}>{item.name}<span aria-hidden="true"> ↗</span></a> : item.name}</h3>
    <p className="role">{item.role}</p>
    <ul className="experience-bullets">{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
    {item.slug === content.experience.details.slug && <><button type="button" className="more-info" popoverTarget="internship-details">{content.experience.more}<span aria-hidden="true"> +</span></button><InternshipDetails text={content.experience.details} close={content.experience.close} name={item.name} /></>}
    {item.related.name && <a className="research-bridge" href={href(locale, `projects/${item.related.link}`)}>{content.work.researchStage}<span aria-hidden="true"> ↗</span></a>}
  </article>, ...(item.related.name ? [<article className="experience-card research-foundation" key={item.related.name}>
    <p className="micro">{item.related.date}</p><h3><a href={href(locale, `projects/${item.related.link}`)}>{item.related.name}<span aria-hidden="true"> ↗</span></a></h3>
    <p className="role">{content.work.researchStage}</p>
    <ul className="experience-bullets">{item.related.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
    <a className="research-bridge" href={href(locale, "projects/sistema-san")}>San System<span aria-hidden="true"> ↗</span></a>
  </article>] : [])]);
  return <section id="experience" className="section experience-section">
    <div className="container">
      <Reveal className="section-intro">
        <Eyebrow>{content.experience.eyebrow}</Eyebrow>
        <h2>{content.experience.title}</h2>
        <p>{content.experience.description}</p>
        {expanded && <a className="text-link intro-link" href={href(locale, "story")}>{content.nav.story}<span aria-hidden="true">→</span></a>}
      </Reveal>
      {expanded ? <ExperienceRail text={content.experience}>{cards}</ExperienceRail> : <div className="experience-grid">{cards}</div>}
    </div>
  </section>;
}

function ConstructionOrigin({ text }: { text: Content["construction"]["origin"] }) {
  return <BrickDivider>
    <section className="construction-origin" aria-labelledby="construction-origin-title">
      <Reveal className="origin-intro"><Eyebrow>{text.eyebrow}</Eyebrow><h2 id="construction-origin-title" className="preserve-lines">{text.title}</h2><span className="origin-materials" aria-hidden="true">01 / 🧱 → 02 / {"</>"}</span></Reveal>
      <Reveal className="origin-copy">{text.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<p className="origin-bridge">{text.bridge}</p><a className="text-link" href="#work">{text.cta}<span aria-hidden="true">↓</span></a></Reveal>
    </section>
  </BrickDivider>;
}

function CardVisual({ project }: { project: Project }) {
  if (project.media.src) return <div className="card-visual"><Image src={project.media.src} alt={project.media.alt} width={1600} height={1000} sizes="(max-width: 760px) 90vw, 560px" /></div>;
  return <div className="card-visual card-visual-steps" aria-hidden="true">{project.steps.map((step, i) => <span key={step}><b>{String(i + 1).padStart(2, "0")}</b>{step}</span>)}</div>;
}

function ProjectCard({ project, index, locale, text }: { project: Project; index: number; locale: Locale; text: Content["work"] }) {
  return <Reveal index={index} className="project-card">
    <CardVisual project={project} />
    <div className="card-top"><span className="badge">{project.badge}</span></div>
    <h3><a href={href(locale, `projects/${project.slug}`)}>{project.name}<span className="card-arrow" aria-hidden="true">↗</span></a></h3>
    <p className="card-summary">{project.summary}</p>
    <dl className="project-star">{project.star.map((step, i) => <div key={step}><dt>{text.starLabels[i]}</dt><dd>{step}</dd></div>)}</dl>
    {project.slug === "sistema-san" && <a className="research-bridge" href={href(locale, "projects/research")}><span className="micro">{text.researchStage}</span>{text.researchLink}<span aria-hidden="true"> ↗</span></a>}
    <Metrics items={project.metrics} />
    <ul className="tags" aria-label={locale === "en" ? "Technologies & methods" : "Tecnologias e métodos"}>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
    <a className="card-case-link" href={href(locale, `projects/${project.slug}`)}>{text.case}<span aria-hidden="true"> →</span><span className="sr-only"> — {project.name}</span></a>
  </Reveal>;
}

const featuredProjectSlugs = ["tsugrowth", "sistema-san", "inova", "soel"];

function featuredProjects(content: Content) {
  return featuredProjectSlugs.map((slug) => content.projects.find((project) => project.slug === slug)!);
}

function Explorations({ content }: { content: Content }) {
  const text = content.explorations;
  return <section className="section explorations-section"><div className="container">
    <Eyebrow>{text.eyebrow}</Eyebrow><h2>{text.title}</h2>
    <div className="exploration-grid">{text.items.map((item) => <article className="exploration-card" data-visual={item.image.src ? "" : undefined} key={item.name}>
      {item.image.src && <a className="exploration-image" href={item.image.src} target="_blank" rel="noopener noreferrer"><Image src={item.image.src} alt={item.image.alt} width={1600} height={1000} sizes="(max-width: 760px) 90vw, 560px" /><span className="sr-only">{text.mediaOpen}</span></a>}
      <p className="badge">{item.status}</p><h3>{item.name}</h3><p className="role">{item.role}</p><p className="exploration-text">{item.text}</p>
      <dl className="exploration-facts"><div><dt>{text.businessLabel}</dt><dd>{item.business}</dd></div><div><dt>{text.techLabel}</dt><dd>{item.tech}</dd></div></dl>
    </article>)}</div>
  </div></section>;
}

function Work({ content, locale }: { content: Content; locale: Locale }) {
  return <section id="work" className="section work-section">
    <div className="container">
      <Reveal className="section-heading">
        <div><Eyebrow>{content.work.eyebrow}</Eyebrow><h2>{content.work.title}</h2></div>
        <a className="text-link" href={href(locale, "work")}>{content.work.all}<span aria-hidden="true">→</span></a>
      </Reveal>
      <div className="project-grid">{featuredProjects(content).map((project, index) => <ProjectCard key={project.slug} project={project} index={index} locale={locale} text={content.work} />)}</div>
      <a className="supporting-project-link" href={href(locale, "projects/research")}>{content.work.supportingResearch}<span aria-hidden="true"> ↗</span></a>
    </div>
  </section>;
}

function Olympiads({ content }: { content: Content }) {
  return <section id="olympiads" className="section olympiads-section">
    <div className="container">
      <Reveal><h2 className="eyebrow">{content.olympiads.eyebrow}</h2></Reveal>
      <div className="olympiads-grid">{content.olympiads.items.map((item, index) => <Reveal key={item.name} index={index} className="olympiad">
        <p className="micro">{item.date}</p><h3>{item.name}</h3><p>{item.description}</p>
      </Reveal>)}</div>
    </div>
  </section>;
}

function Recognition({ content }: { content: Content }) {
  return <section id="recognition" className="section recognition-section"><div className="container">
    <Reveal><Eyebrow>{content.recognition.eyebrow}</Eyebrow><h2>{content.recognition.title}</h2></Reveal>
    <div className="recognition-grid">{content.recognition.items.map((item, index) => <Reveal className="recognition-card" key={item.name} index={index}>
      <p className="eyebrow">{item.label}</p><h3>{item.name}</h3><p>{item.description}</p>
    </Reveal>)}</div>
  </div></section>;
}

function Contact({ content }: { content: Content }) {
  return <section id="contact" className="contact-section"><div className="container"><Reveal className="contact-card">
    <Eyebrow>{content.contact.eyebrow}</Eyebrow><h2 className="preserve-lines">{content.contact.title}</h2><p>{content.contact.description}</p>
    <div className="button-row">
      <a className="button button-white" href={`mailto:${content.contact.email}`}>{content.contact.email}<span aria-hidden="true">↗</span></a>
      <a className="button button-outline" href={`https://${content.contact.linkedin}`} target="_blank" rel="noopener noreferrer">{content.contact.linkedin}<span aria-hidden="true">↗</span></a>
    </div>
  </Reveal></div></section>;
}

function Footer({ content }: { content: Content }) {
  return <footer className="site-footer"><div className="container footer-inner"><BrandMark /><p>{content.footer.credit}</p><p>{content.footer.study}</p><a href="#top" aria-label={content.footer.top}>↑</a></div></footer>;
}

function PageHero({ eyebrow, title, description, steps, children }: { eyebrow: string; title: string; description: string; steps?: string[]; children?: ReactNode }) {
  return <section className="page-hero dark"><div className="container">
    <div className="page-construction-mark" aria-hidden="true"><BrandMark /></div>
    <Eyebrow>{eyebrow}</Eyebrow><h1 className="preserve-lines">{title}</h1><p className="page-description">{description}</p>
    {children}
    {steps && <ol className="steps">{steps.map((step, index) => <li key={step}><span className="micro">{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol>}
  </div></section>;
}

function WorkPage({ content, locale }: { content: Content; locale: Locale }) {
  return <ConstructionSections>
    <PageHero eyebrow={content.work.pageEyebrow} title={content.work.pageTitle} description={content.work.pageDescription} steps={content.work.steps} />
    <Experience content={content} locale={locale} expanded />
    <section className="section project-index"><div className="container">
      <Reveal><Eyebrow>{content.work.eyebrow}</Eyebrow><h2>{content.work.listTitle}</h2></Reveal>
      <div className="project-grid">{featuredProjects(content).map((project, index) => <ProjectCard key={project.slug} project={project} index={index} locale={locale} text={content.work} />)}</div>
      <a className="supporting-project-link" href={href(locale, "projects/research")}>{content.work.supportingResearch}<span aria-hidden="true"> ↗</span></a>
    </div></section>
    <Explorations content={content} />
    <Contact content={content} />
  </ConstructionSections>;
}

function StoryPage({ content }: { content: Content }) {
  const { story } = content;
  return <ConstructionSections>
    <PageHero eyebrow={story.eyebrow} title={story.title} description={story.description} steps={story.steps} />
    <section className="section story-section"><div className="container">
      <div className="story-overview">
        {story.portrait.src && <figure className="story-portrait"><Image src={story.portrait.src} alt={story.portrait.alt} width={768} height={1151} sizes="(max-width: 760px) 220px, 260px" /><figcaption>{story.portrait.caption}</figcaption></figure>}
        <div className="story-summary"><Eyebrow>{story.overview.eyebrow}</Eyebrow><h2>{story.overview.title}</h2>{story.overview.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      </div>
      <div className="story-timeline" data-story-line>
        {story.chapters.map((chapter, index) => <article className="chapter" key={chapter.date}>
          <div className="chapter-date"><span className="micro">{chapter.date}</span><span className="timeline-marker" aria-hidden="true" /></div>
          <Reveal index={0} className="chapter-body"><Eyebrow>{chapter.label}</Eyebrow><h2>{chapter.title}</h2><p>{chapter.text}</p>{chapter.note && <p className={`chapter-note${index === 0 ? " editorial-note" : ""}`}>{chapter.note}</p>}
            {index === 2 && <figure className="story-school"><Image src={story.school.src} alt={story.school.alt} width={225} height={225} sizes="225px" /><figcaption>{story.school.caption}</figcaption></figure>}
          </Reveal>
        </article>)}
      </div>
    </div></section>
    <Contact content={content} />
  </ConstructionSections>;
}

function ProjectMedia({ project, text }: { project: Project; text: Content["work"] }) {
  if (!project.media.src) return null;
  return <figure className="project-media">
      <a href={project.media.src} target="_blank" rel="noopener noreferrer"><Image src={project.media.src} alt={project.media.alt} width={1600} height={1070} sizes="(max-width: 760px) 90vw, 540px" /><span className="media-open">{text.mediaOpen}<span aria-hidden="true"> ↗</span></span></a>
      <figcaption>{project.media.caption}</figcaption>
  </figure>;
}

function ProjectPage({ project, content, locale }: { project: Project; content: Content; locale: Locale }) {
  const { work } = content;
  const sequence = [...featuredProjects(content), ...content.projects.filter((item) => !featuredProjectSlugs.includes(item.slug))];
  const index = sequence.findIndex((item) => item.slug === project.slug);
  const next = sequence[(index + 1) % sequence.length];
  return <ConstructionSections>
    <Opening text={content.construction.intro} project={{ slug: project.slug, name: project.name, label: content.construction.projectOpening }} />
    <section className="page-hero project-hero dark"><div className="container">
      <div className="page-construction-mark" aria-hidden="true"><BrandMark /></div>
      <div className="case-top"><a href={href(locale, "work")} className="back-link">← {work.back}</a><span className="micro">{work.caseLabel} {String(index + 1).padStart(2, "0")}</span></div>
      <div className="case-overview">
        <div className="case-build">
          <h1>{project.name}</h1><p className="page-description">{project.subtitle}</p>
          <div className="case-built"><Eyebrow>{work.built}</Eyebrow><p className="executive-lead">{project.built}</p>{project.executive.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
        <div className="case-proof">
          <dl className="project-facts">
            {[{ label: work.role, value: project.role, status: false }, { label: work.status, value: project.status, status: true }].map((fact) => <div key={fact.label}><dt className="micro">{fact.label}</dt><dd>{fact.status ? <span className={`case-status${project.status.toLowerCase().includes("work in progress") || project.status.toLowerCase().includes("em desenvolvimento") ? " is-progress" : ""}`}>{fact.value}</span> : fact.value}</dd></div>)}
          </dl>
          {project.links.length > 0 && <div className="case-links" aria-label={work.links}>{project.links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<span aria-hidden="true"> ↗</span></a>)}</div>}
          <ProjectMedia project={project} text={work} />
        </div>
      </div>
      <ol className="steps">{project.steps.map((step, i) => <li key={step}><span className="micro">{String(i + 1).padStart(2, "0")}</span>{step}</li>)}</ol>
    </div></section>
    <section className="section problem-section"><div className="container split-layout"><Reveal><Eyebrow>{work.problem}</Eyebrow><h2 className="preserve-lines">{project.problemTitle}</h2></Reveal><Reveal><p className="lead-text">{project.problem}</p><p className="context-note">{project.caveat}</p></Reveal></div></section>
    <section className="section contribution-section"><div className="container">
      <Reveal><Eyebrow>{work.contribution}</Eyebrow><h2>{project.contributionTitle}</h2></Reveal>
      {project.workstreams.map((front, frontIndex) => <section className="case-workstream" key={front.title} aria-labelledby={`workstream-${frontIndex}`}>
        <Reveal className="workstream-intro"><h3 id={`workstream-${frontIndex}`}>{front.title}</h3><p className="workstream-status">{front.status}</p><p>{front.description}</p></Reveal>
        <div className="contribution-list">{front.contributions.map((item, i) => <Reveal className="contribution-item" key={item.title} index={i}><span className="micro blue">{String(i + 1).padStart(2, "0")}</span><h4>{item.title}</h4><p>{item.text}</p></Reveal>)}</div>
      </section>)}
      <div className="contribution-list">{project.contributions.map((item, i) => <Reveal className="contribution-item" key={item.title} index={i}><span className="micro blue">{String(i + 1).padStart(2, "0")}</span><h3>{item.title}</h3><p>{item.text}</p></Reveal>)}</div>
    </div></section>
    <Flows project={project} text={work} />
    {project.gallery.length > 0 && <section className="section gallery-section"><div className="container">
      <Reveal><Eyebrow>{work.gallery}</Eyebrow><h2>{work.galleryTitle}</h2></Reveal>
      <div className="gallery-grid" data-count={project.gallery.length}>{project.gallery.map((item, i) => <Reveal key={item.src} index={i}><figure className="gallery-item"><a href={item.src} target="_blank" rel="noopener noreferrer"><Image src={item.src} alt={item.alt} width={1600} height={1000} sizes="(max-width: 760px) 90vw, 560px" /><span className="media-open">{work.mediaOpen}<span aria-hidden="true"> ↗</span></span></a><figcaption>{item.caption}</figcaption></figure></Reveal>)}</div>
      <p className="context-note">{project.media.caption}</p>
    </div></section>}
    <section className="section project-numbers dark"><div className="container"><Reveal><Eyebrow>{work.numbers}</Eyebrow><Metrics items={project.metrics} /></Reveal></div></section>
    <section className="section stack-section"><div className="container split-layout"><Reveal><Eyebrow>{work.stack}</Eyebrow><h2>{work.stackTitle}</h2></Reveal><div>{project.stack.map((item, i) => <Reveal className="stack-item" key={item.title} index={i}><h3>{item.title}</h3><p>{item.text}</p></Reveal>)}</div></div></section>
    {project.business.length > 0 && <section className="section business-section"><div className="container"><Reveal><Eyebrow>{work.business}</Eyebrow><h2>{work.businessTitle}</h2></Reveal>
      <dl className="business-grid">{project.business.map((item, i) => <div key={work.businessLabels[i]}><dt>{work.businessLabels[i]}</dt><dd>{item}</dd></div>)}</dl>
    </div></section>}
    <section className="section evolution-section"><div className="container"><Reveal><Eyebrow>{project.business.length > 0 ? work.evolution : work.evolution.replace("06", "05")}</Eyebrow><h2>{work.evolutionTitle}</h2></Reveal>
      <div className="evolution-list">{project.timeline.map((item, i) => <Reveal className="evolution-item" key={item.title} index={i}><p className="micro blue">{item.date}</p><h3>{item.title}</h3><p>{item.text}</p></Reveal>)}</div>
    </div></section>
    <section className="next-project dark"><div className="container"><Eyebrow>{work.next}</Eyebrow><a href={href(locale, `projects/${next.slug}`)}><span>{next.name}</span><span aria-hidden="true">↗</span></a><p>{next.subtitle}</p></div></section>
  </ConstructionSections>;
}

type ResumeEntry = Content["resume"]["experience"][number];

function ResumeSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="cv-section" aria-labelledby={`cv-${id}`}><h2 id={`cv-${id}`}>{title}</h2><div>{children}</div></section>;
}

function ResumeEntries({ items, locale, linkLabel }: { items: ResumeEntry[]; locale: Locale; linkLabel: string }) {
  return <>{items.map((item) => <article className="cv-entry" key={item.name}>
    <div className="cv-entry-head"><h3>{item.name}</h3><p className="cv-date">{item.date}</p></div>
    <p className="cv-role">{item.role}</p>
    <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
    {item.link && <a className="text-link cv-link" href={href(locale, item.link)}>{linkLabel}<span className="sr-only">: {item.name}</span><span aria-hidden="true"> ↗</span></a>}
  </article>)}</>;
}

function ResumePage({ content, locale }: { content: Content; locale: Locale }) {
  const { resume, contact } = content;
  return <div className="resume-page">
    <PageHero eyebrow={resume.eyebrow} title={resume.title} description={resume.headline}>
      <ul className="cv-contact"><li>{resume.location}</li><li><a href={`mailto:${contact.email}`}>{contact.email}</a></li><li><a href={`https://${contact.linkedin}`}>{contact.linkedin}</a></li></ul>
      <div className="button-row"><a className="button button-blue" href={resume.file} download>{resume.download}<span aria-hidden="true">↓</span></a><PrintButton label={resume.print} /></div>
    </PageHero>
    <div className="container cv-body">
      <p className="cv-summary">{resume.summary}</p>
      <ResumeSection id="education" title={resume.labels.education}><ResumeEntries items={resume.education} locale={locale} linkLabel={resume.fullProject} /></ResumeSection>
      <ResumeSection id="experience" title={resume.labels.experience}><ResumeEntries items={resume.experience} locale={locale} linkLabel={resume.fullProject} /></ResumeSection>
      <ResumeSection id="awards" title={resume.labels.awards}><ul className="cv-awards">{resume.awards.map((award) => <li key={award.name}><span className="cv-date">{award.date}</span><div><h3>{award.name}</h3><p>{award.detail}</p></div></li>)}</ul></ResumeSection>
      <ResumeSection id="activities" title={resume.labels.activities}><ResumeEntries items={resume.activities} locale={locale} linkLabel={resume.fullProject} /></ResumeSection>
      <ResumeSection id="skills" title={resume.labels.skills}><dl className="cv-skills">{resume.skills.map((skill) => <div key={skill.label}><dt>{skill.label}</dt><dd>{skill.text}</dd></div>)}</dl></ResumeSection>
    </div>
  </div>;
}

export function Site({ locale, route }: { locale: Locale; route: Route }) {
  const content = getContent(locale);
  return <>
    <Header locale={locale} path={routePath(route)} text={content.nav} />
    <div className="reading-course" aria-hidden="true" />
    <main id="main" tabIndex={-1}>
      {route.page === "home" && <><Opening text={content.construction.intro} /><Hero text={content.hero} construction={content.construction} locale={locale} /><section className="stats-strip"><div className="container"><Metrics items={content.stats} /></div></section><StoryInvitation content={content} locale={locale} /><Experience content={content} locale={locale} expanded /><ConstructionOrigin text={content.construction.origin} /><Work content={content} locale={locale} /><Explorations content={content} /><Olympiads content={content} /><Recognition content={content} /><Contact content={content} /></>}
      {route.page === "work" && <WorkPage content={content} locale={locale} />}
      {route.page === "story" && <StoryPage content={content} />}
      {route.page === "resume" && <ResumePage content={content} locale={locale} />}
      {route.page === "project" && <ProjectPage project={content.projects.find((p) => p.slug === route.slug)!} content={content} locale={locale} />}
    </main>
    <Footer content={content} />
    <Motion key={`${locale}:${routePath(route)}`} />
  </>;
}
