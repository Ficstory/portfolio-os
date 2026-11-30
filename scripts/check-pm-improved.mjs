import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Run against a production server: node scripts/check-pm-improved.mjs http://127.0.0.1:3211
const root = process.cwd();
const origin = new URL(process.argv[2] || "http://127.0.0.1:3211");
const hash = (data) => createHash("sha256").update(data).digest("hex");
const baseline = JSON.parse(await readFile(path.join(root, "docs/pm-improved/baseline.json"), "utf8"));
const manifest = await readFile(path.join(root, "docs/pm-improved/baseline-files.tsv"), "utf8");
assert.equal(hash(manifest), baseline.hashing.perFileRecordsSha256, "baseline manifest is intact");
const records = manifest.trim().split(/\r?\n/).map((line) => line.split("\t"));
for (const [file, expected] of records) {
  const currentFile = file === "src/app/page.tsx" ? "src/components/portfolio/PortfolioHome.tsx" : file;
  assert.equal(hash(await readFile(path.join(root, currentFile))), expected, `protected original changed: ${file}`);
}

const pmArchive = "/PM/archive/";
const originalSlugs = ["busan-eumgil", "aekkim", "smile-game", "play-pick"];
const slugs = ["ibosho", ...originalSlugs];
const routes = [pmArchive, ...slugs.map((slug) => `/PM/${slug}/`)];
const originals = ["/pm/", ...originalSlugs.map((slug) => `/pm/${slug}/`)];
const maintenanceRoutes = ["/", "/PM/"];
const pages = [...routes, ...originals, ...maintenanceRoutes, "/archive/", "/resume/", "/PM1/"];
const cache = new Map();
const targets = new Set();
const external = new Set();
async function read(route) {
  if (!cache.has(route)) cache.set(route, (async () => {
    const response = await fetch(new URL(route, origin));
    assert.equal(response.status, 200, `${route}: HTTP 200`);
    if (/text\/(html|plain)|application\/json/.test(response.headers.get("content-type") || "")) return response.text();
    await response.body?.cancel();
    return "";
  })());
  return cache.get(route);
}
for (const route of pages) {
  const html = await read(route);
  if (routes.includes(route) || originals.includes(route)) {
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${route}: one h1`);
    assert.ok(html.includes(`rel="canonical" href="https://ficstory.dev${route}"`), `${route}: canonical`);
    assert.ok(html.includes(`property="og:url" content="https://ficstory.dev${route}"`), `${route}: OG URL`);
    assert.ok(html.includes('content="noindex, nofollow"'), `${route}: existing robots policy`);
  }
  if (routes.includes(route)) {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
    const resultLabel = route === pmArchive ? "DECISION &amp; OUTPUT" : "RESULT";
    assert.ok(main.includes("MY ROLE") && main.includes(resultLabel), `${route}: role and result summary`);
    assert.ok(!/TODO|2026\.XX|v2 테스트|개선 실험/.test(main), `${route}: no editing placeholders`);
    const ids = [...main.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${route}: unique main IDs`);
    if (route !== pmArchive) {
      for (const section of ["problem", "evidence", "decision", "action", "collaboration", "result", "learning"]) {
        assert.ok(ids.includes(section), `${route}: ${section} section`);
      }
    } else {
      const articles = [...main.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
      assert.equal(articles.length, slugs.length, "one card per project");
      for (const [, article] of articles) {
        assert.ok(article.indexOf("MY ROLE") >= 0 && article.indexOf(resultLabel) > article.indexOf("MY ROLE"), "card role before result");
        if (article.includes("<figure")) assert.ok(article.indexOf(resultLabel) < article.indexOf("<figure"), "card result before media");
      }
    }
    for (const match of main.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
      assert.ok(!/^\/pm\/(?:$|#|(?:ibosho|smile-game|aekkim|busan-eumgil|play-pick)\/(?:#|$))/.test(match[1]), `${route}: project navigation stays uppercase`);
      assert.ok(!match[1].startsWith("/pm/sources/"), `${route}: unpublished source material is not linked`);
    }
    const resourceUrls = [...html.matchAll(/<(?:a|img|video|source|link|script)\b[^>]*(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
    resourceUrls.push(...[...html.matchAll(/<video\b[^>]*poster="([^"]+)"/g)].map((match) => match[1]));
    for (const raw of resourceUrls) {
      const url = new URL(raw.replaceAll("&amp;", "&"), new URL(route, origin));
      if (!url.protocol.startsWith("http")) continue;
      if (url.origin !== origin.origin) { external.add(url.href); continue; }
      const target = await read(url.pathname);
      if (url.hash) assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${route}: anchor ${url.pathname}${url.hash}`);
      targets.add(url.pathname + url.hash);
    }
  }
}
for (const route of maintenanceRoutes) {
  const html = await read(route);
  assert.match(html, /<h1>현재 포트폴리오 <span[^>]*>수정 중<\/span>에 있습니다\.<\/h1>/, `${route}: maintenance heading`);
  assert.ok(html.includes("좋은 모습으로 다시 찾아뵙겠습니다.<br/>감사합니다."), `${route}: maintenance message`);
  assert.ok(html.includes("이재호 드림"), `${route}: signature`);
  assert.ok(html.includes('src="/maintenance/under-construction.webp"'), `${route}: construction photo`);
  assert.ok(!/<main\b[^>]*(?:data-portfolio-root|id="pm-content")/.test(html), `${route}: archive content is absent`);
}
assert.match(await read("/archive/"), /<main\b[^>]*data-portfolio-root/, "/archive/: original portfolio renders");

const home = await read(pmArchive);
const archiveHeadline = "고객의 이야기에서 시작해,";
assert.ok(home.includes(archiveHeadline), "improved headline");
assert.ok((await read("/pm/")).includes("화면을 구현했습니다."), "original headline");
assert.ok(!(await read("/pm/")).includes(archiveHeadline), "improved content does not leak to original");
const mainHome = home.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
const positions = slugs.map((slug) => mainHome.indexOf(`id="${slug}"`));
assert.ok(positions.every((position, i) => position >= 0 && (i === 0 || position > positions[i - 1])), "project order");

const redirectChecks = [];
for (const route of ["/PM", pmArchive.slice(0, -1), ...slugs.map((slug) => `/PM/${slug}`)]) {
  const response = await fetch(new URL(`${route}?from=case-check`, origin), { redirect: "manual" });
  assert.ok([307, 308].includes(response.status), `${route}: slash redirect`);
  const location = new URL(response.headers.get("location"), origin);
  assert.equal(location.pathname, `${route}/`, `${route}: case preserved`);
  assert.equal(location.searchParams.get("from"), "case-check", `${route}: query preserved`);
  redirectChecks.push({ route, status: response.status, location: location.pathname + location.search });
}
for (const route of ["/PM/unknown-project/", "/PM/SMILE-GAME/", "/PM/Archive/"]) {
  assert.equal((await fetch(new URL(route, origin))).status, 404, `${route}: unknown slug is 404`);
}
// Client-side App Router navigation needs the same rewrite as a direct HTML request.
for (const route of routes) {
  const response = await fetch(new URL(`${route}?_rsc=case-check`, origin), { headers: { RSC: "1" } });
  assert.equal(response.status, 200, `${route}: RSC response`);
  assert.ok(response.headers.get("content-type")?.includes("text/x-component"), `${route}: RSC content type`);
  assert.ok((await response.text()).includes("MY ROLE"), `${route}: RSC renders PM content`);
}
const result = { result: "pass", checkedAt: new Date().toISOString(), origin: origin.origin,
  protectedFiles: records.length, pages,
  localTargets: targets.size, redirectChecks, rscRequests: routes.length,
  externalLinksNotFetched: [...external].sort() };
if (process.argv[3]) await writeFile(process.argv[3], JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
