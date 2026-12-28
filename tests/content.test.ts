import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import en from "../docs/content/en.json";
import pt from "../docs/content/pt.json";
import { getContent, href, resolveRoute, routePath, staticRoutes } from "../src/lib/content";

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, child]) => [key, shape(child)]));
  }
  return typeof value;
}

test("English and Portuguese documents have identical keys and collection lengths", () => {
  assert.deepEqual(shape(pt), shape(en));
});

test("all 18 localized page URLs are unique and resolve to the original route", () => {
  const paths = new Set<string>();
  for (const { segments } of staticRoutes()) {
    const route = resolveRoute(segments);
    assert.ok(route);
    assert.equal(routePath(route), segments.join("/"));
    for (const locale of ["en", "pt"] as const) {
      const path = href(locale, routePath(route));
      assert.equal(paths.has(path), false);
      paths.add(path);
    }
  }
  assert.equal(paths.size, 18);
  assert.equal(href("en"), "/");
  assert.equal(href("pt"), "/pt/");
});

test("unknown and malformed routes do not resolve to a success page", () => {
  for (const segments of [["unknown"], ["projects"], ["projects", "missing"], ["work", "extra"], ["story", "extra"], ["projects", "soel", "extra"]]) {
    assert.equal(resolveRoute(segments), null);
  }
});

test("Tsugrowth separates its four fronts", () => {
  for (const locale of ["en", "pt"] as const) {
    const project = getContent(locale).projects.find(project => project.slug === "tsugrowth")!;
    assert.equal(project.name, "Tsugrowth");
    assert.equal(project.contributions.length, 0);
    assert.equal(project.workstreams.length, 4);
    const [cruise, retail, factory, website] = project.workstreams;
    assert.equal(cruise.contributions.length, 4);
    assert.equal(retail.contributions.length, 2);
    assert.match(cruise.description, /56.*261.*12/);
    assert.match(JSON.stringify(cruise.contributions), /ManyChat/);
    assert.doesNotMatch(JSON.stringify(cruise.contributions), /EVER/);
    assert.match(retail.title, /EVER/);
    assert.match(retail.status, /Work in Progress|Em desenvolvimento/);
    assert.match(retail.description, /14,000|14 mil/);
    assert.match(retail.status, /in pilot|em piloto/);
    assert.match(factory.title, /Proposal factory|Fábrica de propostas/);
    assert.match(website.title, /back-office|painel de gestão/);
    assert.equal(factory.contributions.length, 2);
    assert.equal(website.contributions.length, 2);
    assert.doesNotMatch(JSON.stringify(retail), /R\$30M|ManyChat|261/);
  }
});

test("project identities and metrics remain consistent across languages", () => {
  assert.deepEqual(pt.projects.map((project) => project.slug), en.projects.map((project) => project.slug));
  assert.deepEqual(pt.stats.map((stat) => stat.value), ["US$5 mi", "14 mil", "4 mil", "Top 20"]);
  assert.deepEqual(en.stats.map((stat) => stat.value), ["US$5M", "14K", "4K", "Top 20"]);
  assert.equal(new Set(en.projects.map((p) => p.slug)).size, 5);
  for (const locale of ["en", "pt"] as const) {
    const content = getContent(locale);
    assert.equal(content.hero.milestones.length, 5);
    assert.equal(content.experience.items.length, 6);
    assert.deepEqual(content.experience.items.map((item) => item.slug), ["tsugrowth", "sistema-san", "inova", "soel", "", ""]);
    for (const item of content.experience.items) assert.equal(item.bullets.length, 3);
    assert.equal(content.experience.items[1].related.bullets.length, 3);
    assert.equal(content.experience.items[1].related.link, "research");
    for (const project of content.projects) {
      assert.match(project.slug, /^[a-z0-9-]+$/);
      assert.equal(project.metrics.length, 3);
      assert.equal(project.contributions.length + project.workstreams.reduce((total, front) => total + front.contributions.length, 0), { "sistema-san": 5, soel: 5, tsugrowth: 10, research: 4, inova: 6 }[project.slug]);
      assert.ok(project.built.trim());
      assert.equal(project.executive.length, 3);
      assert.ok(project.status.trim());
      assert.equal("evidence" in project, false);
      assert.ok(project.links);
      for (const link of project.links) {
        assert.ok(link.label.trim());
        assert.ok(link.url.startsWith("https://"), `${locale}/${project.slug}: public links must use HTTPS`);
      }
      assert.ok(project.caveat.trim());
      if (project.media.src) {
        assert.ok(project.media.alt.trim());
        assert.ok(project.media.caption.trim());
        assert.match(project.media.src, /^\/images\/[a-z0-9._-]+\.(webp|png|jpg|jpeg|avif)$/);
        assert.ok(existsSync(join(process.cwd(), "public", project.media.src)));
      }
    }
    if (content.story.portrait.src) {
      assert.match(content.story.portrait.src, /^\/images\/[a-z0-9._-]+\.(webp|png|jpg|jpeg|avif)$/);
      assert.ok(existsSync(join(process.cwd(), "public", content.story.portrait.src)));
    }
  }
});

test("figures say what they measure, without self-deprecating disclaimers", () => {
  for (const content of [en, pt]) {
    const tsugrowth = content.projects[2];
    assert.equal(tsugrowth.metrics[0].value, "5");
    assert.match(tsugrowth.metrics[0].label, /compared with 1 before|contra 1 antes/);
    assert.match(tsugrowth.metrics[1].label, /planned users.*pilot started|usuários planejados.*piloto iniciado/);
    assert.match(tsugrowth.metrics[2].label, /total value of proposals|valor total das propostas/);
    assert.match(content.stats[0].label, /proposals|propostas/);
    assert.match(content.stats[1].label, /planned users|usuários planejados/);
    assert.doesNotMatch(JSON.stringify(content), /not active users|não usuários ativos|Submission is not|Submissão não é|not closed revenue|não receita|Honest about|Sem disfarçar|do not claim|not a claim|does not prove|não comprova/);
  }
  assert.match(en.olympiads.items[0].date, /goal/);
  assert.match(pt.olympiads.items[0].date, /objetivo/);
  assert.doesNotMatch(JSON.stringify(en.projects[3].metrics), /2 of 8|2nd/);
});

test("contact details are actionable and consistent in both languages", () => {
  assert.equal(en.contact.email, pt.contact.email);
  assert.match(en.contact.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.equal(en.contact.linkedin, pt.contact.linkedin);
  assert.match(en.contact.linkedin, /^linkedin\.com\/in\/[\w-]+$/);
});

test("construction copy, story photos and opening sequence are complete in both languages", () => {
  for (const locale of ["en", "pt"] as const) {
    const content = getContent(locale);
    assert.deepEqual(content.construction.intro.stages.map((stage) => stage.name), ["SOEL", "Sistema San", "Tsugrowth"]);
    assert.equal(content.construction.blocks.length, 3);
    for (const block of content.construction.blocks) {
      if (block.path.startsWith("#")) {
        assert.equal(block.path, "#olympiads");
      } else {
        assert.ok(resolveRoute(block.path.split("/")), `${locale}: ${block.path}`);
      }
    }
    assert.ok(content.construction.pause);
    assert.ok(content.construction.play);
    assert.equal(content.storyInvite.marquee.length, 3);
    assert.equal(content.storyInvite.photos.length, 3);
    for (const photo of content.storyInvite.photos) {
      assert.ok(photo.alt.trim());
      assert.ok(photo.caption.trim());
      assert.ok(photo.prompt.trim());
      if (photo.src) {
        assert.match(photo.src, /^\/images\/[a-z0-9._-]+\.(webp|png|jpg|jpeg|avif)$/);
        assert.ok(existsSync(join(process.cwd(), "public", photo.src)));
      }
    }
  }
});

test("the selected portfolio prioritizes four builds and flags unfinished products", () => {
  for (const locale of ["en", "pt"] as const) {
    const content = getContent(locale);
    assert.equal(content.work.caseLabel.length > 0, true);
    assert.equal(content.work.built.length > 0, true);
    assert.equal("evidence" in content.work, false);
    assert.equal(content.work.links.length > 0, true);
    assert.deepEqual(content.projects.filter((project) => project.slug !== "research").map((project) => project.slug).sort(), ["inova", "sistema-san", "soel", "tsugrowth"].sort());
    assert.ok(content.projects.find((project) => project.slug === "sistema-san")!.status.toLowerCase().includes(locale === "en" ? "work in progress" : "em desenvolvimento"));
    assert.ok(content.projects.find((project) => project.slug === "inova")!.status.toLowerCase().includes(locale === "en" ? "work in progress" : "em desenvolvimento"));
    assert.ok(content.projects.find((project) => project.slug === "tsugrowth")!.status.toLowerCase().includes(locale === "en" ? "work in progress" : "em desenvolvimento"));
    assert.ok(content.projects.find((project) => project.slug === "soel")!.status.toLowerCase().includes(locale === "en" ? "work in progress" : "em desenvolvimento"));
    assert.match(content.projects.find((project) => project.slug === "tsugrowth")!.caveat, /R\$30M|R\$ 30M/);
  }
});

test("latest corrections distinguish delivered work, reach, pipeline and future builds", () => {
  for (const content of [en, pt]) {
    // Python is a personal skill on the resume, never part of a project stack.
    assert.doesNotMatch(JSON.stringify({ ...content, resume: { ...content.resume, skills: [] } }), /Python/);
    assert.doesNotMatch(JSON.stringify(content), /15K|15\.000|Top 45|FastAPI|nonprofit|sem fins lucrativos|O Globo|70%\+/);
    assert.match(JSON.stringify(content.projects[1].executive), /Node\.js\/TypeScript/);
    assert.match(content.projects[1].contributions[1].text, /50/);
    assert.match(content.recognition.items[2].description, /90%/);
    assert.match(content.experience.items[1].related.date, /2025/);
    assert.match(content.experience.items[1].related.bullets[2], /FEBRACE.*Prêmio Jovem Cientista/);
    assert.equal(content.explorations.items.length, 4);
    assert.match(content.explorations.items[0].role, /Co-founder|Cofundador/);
    for (const item of content.explorations.items) {
      assert.match(item.status, /Work in Progress|Em desenvolvimento|Prototype|Protótipo|Personal use|Uso pessoal/);
      assert.ok(item.business.trim() && item.tech.trim());
      if (item.image.src) {
        assert.ok(item.image.alt.trim());
        assert.ok(statSync(join(process.cwd(), "public", item.image.src)).size < 350_000);
      }
    }
    assert.equal(content.explorations.items[0].image.src, "", "Smart Court screens are confidential");
    for (const project of content.projects.filter((project) => project.slug !== "research")) assert.equal(project.star.length, 4);
    assert.match(content.experience.items[0].bullets[1], /56.*261.*12/);
    assert.match(content.experience.items[5].bullets[1], /24.*000|24 mil/);
    assert.match(content.experience.items[5].bullets[2], /45.*20/);
  }
});

test("every product describes its business and shows only optimized, captioned screens", () => {
  for (const content of [en, pt]) {
    for (const project of content.projects) {
      assert.equal(project.business.length, project.slug === "research" ? 0 : content.work.businessLabels.length);
      for (const screen of project.gallery) {
        assert.ok(screen.alt.trim() && screen.caption.trim());
        assert.ok(statSync(join(process.cwd(), "public", screen.src)).size < 350_000);
      }
    }
    assert.equal(content.projects[2].gallery.length, 0, "Tsugrowth internal screens are confidential");
    const inova = content.projects[4];
    assert.match(inova.media.caption, /demonstration account|conta de demonstração/);
    assert.match(inova.business[2], /planned subscription|assinatura planejada/);
    assert.match(inova.caveat, /until a person reviews|até a revisão de uma pessoa/);
  }
});

test("selected photography and public San evidence replace placeholders without repository links", () => {
  for (const locale of ["en", "pt"] as const) {
    const content = getContent(locale);
    for (const photo of [...content.storyInvite.photos, content.story.portrait]) {
      assert.ok(photo.src, `${locale}: every selected photo is available`);
      assert.ok(photo.alt);
      assert.ok(statSync(join(process.cwd(), "public", photo.src)).size < 350_000);
    }
    for (const project of content.projects) {
      assert.doesNotMatch(JSON.stringify(project.links), /github|gitlab|bitbucket/i);
    }
    assert.equal(content.projects[0].links[0].url, "https://www.sistemasan.com.br/a16z-academy");
    assert.equal(content.projects[0].media.src, "/images/sistema-san-diretor.webp");
    assert.match(content.projects[0].media.caption, /demonstration data|dados demonstrativos/);
    assert.match(JSON.stringify(content.projects[1].contributions), /Cometa Olímpico/);
    assert.equal(content.projects[1].media.src, "");
    assert.deepEqual(content.projects[1].links.map(link => link.url), ["https://instagram.com/projetosoel", "https://www.youtube.com/@projetosoel/featured"]);
    assert.equal(content.projects[2].links.length, 0);
    assert.match(content.projects[3].links[0].url, /^https:\/\/docs.google.com\/document\//);
    assert.match(JSON.stringify(content.projects[1].executive), /241/);
    assert.match(JSON.stringify(content.projects[1].contributions), /MCP.*Granola/);
    assert.match(JSON.stringify(content.projects[2].executive), /pilot|piloto/);
    assert.match(JSON.stringify(content.projects[2].workstreams[0].contributions), /ManyChat/);
    assert.ok(existsSync(join(process.cwd(), "public", content.story.school.src)));
    assert.equal(content.story.overview.paragraphs.length, 3);
  }
});

test("internship details follow the STAR method and every project flow is complete", () => {
  for (const content of [en, pt]) {
    const { details } = content.experience;
    assert.ok(content.experience.items.some((item) => item.slug === details.slug));
    assert.equal(details.labels.length, 4);
    assert.equal(details.items.length, 6);
    for (const item of details.items) assert.equal(item.steps.filter((step) => step.trim()).length, 4);
    for (const project of content.projects) {
      assert.equal(project.flows.length > 0, project.slug !== "research");
      for (const flow of project.flows) {
        assert.ok(flow.kind.trim() && flow.title.trim() && flow.loop.trim());
        assert.ok(flow.steps.length >= 4 && flow.steps.length <= 6);
        for (const step of flow.steps) assert.ok(step.actor in content.work.flowActors && step.title.trim() && step.text.trim());
      }
    }
    assert.match(content.projects[0].metrics[1].label, /CRE/);
    assert.equal(content.projects[0].metrics[1].value, "4");
  }
});
