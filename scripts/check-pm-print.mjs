import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// Production usage: node scripts/check-pm-print.mjs http://127.0.0.1:3216
// Playwright may come from the local project or the bundled Codex runtime.
const localRequire = createRequire(import.meta.url);
let playwright;
try { playwright = localRequire("playwright"); } catch {
  const bundledRequire = createRequire(path.join(os.homedir(), ".cache/codex-runtimes/codex-primary-runtime/dependencies/node/package.json"));
  playwright = bundledRequire("playwright");
}
const origin = process.argv[2] || "http://127.0.0.1:3216";
const pmHome = "/PM/";
const output = process.env.PM_PRINT_OUTPUT || "output/pdf";
const channel = process.env.PM_PRINT_BROWSER || "msedge";
await mkdir(path.join(output, "qa"), { recursive: true });
const browser = await playwright.chromium.launch({ channel, headless: true });
const report = { origin, browser: `${channel} ${browser.version()}`, checks: [], routes: [], errors: [] };
const check = (condition, label) => { assert.ok(condition, label); report.checks.push(label); };
const normalize = (text) => text.replace(/\s+/g, " ").trim();
// The authorized resume edit removed this exact GPA suffix; keep every other baseline character strict.
const normalizeBaselineText = (text) => normalize(text).replace(" · 평점 3.74/4.5", "");
const expectedIds = [
  "pm-print-cover", "pm-print-ibosho-intro", "pm-print-ibosho-research", "pm-print-ibosho-implementation",
  "pm-print-jos-intro", "pm-print-jos-memory", "pm-print-jos-execution",
  "pm-print-busan-intro", "pm-print-busan-planning", "pm-print-busan-map",
  "pm-print-aekkim-intro", "pm-print-aekkim-interface", "pm-print-experience-contact",
];
const expected = [null, "이보쇼", "이보쇼", "이보쇼", "J-OS", "J-OS", "J-OS", "부산이음길", "부산이음길", "부산이음길", "애낌", "애낌", null];
const expectedImages = [
  [], [/^\/_next\/static\/media\/ibosho-barcode-result\.[^/]+\.webp$/, "/pm-fnda/ibosho-conversation.png"],
  [], ["/pm-fnda/ibosho-recommendations.png"], ["/pm-improved/evidence/jos-report-fixture.png"], [], [],
  ["/pm-improved/evidence/busan-route-map.png", "/pm/busan-low-vision.png"],
  ["/pm-improved/evidence/busan-mvp-meeting.png"], ["/pm-improved/evidence/busan-route-map.png"],
  ["/pm-improved/evidence/aekkim-dashboard-original.jpg", "/pm-improved/evidence/aekkim-promotion-original.jpg"],
  ["/pm-improved/evidence/aekkim-candidate-list-demo.png"], [],
];
const approvedReport = process.env.PM_PRINT_APPROVED_REPORT
  ? JSON.parse(await readFile(process.env.PM_PRINT_APPROVED_REPORT, "utf8")) : null;
const approvedSlides = approvedReport?.routes?.find(entry => entry.slides?.length === expectedIds.length)?.slides;
if (approvedReport) assert.ok(approvedSlides, "approved report must contain the 13-page DOM snapshot");
report.approvedBaseline = process.env.PM_PRINT_APPROVED_REPORT || "not supplied; cross-route content and fixed asset/section assertions only";
const signature = slides => slides.map(slide => ({
  id: slide.id, text: normalize(slide.textContent ?? slide.text), footer: normalize(slide.footer),
  images: slide.images.map(({ src, alt, caption, sha256 }) => ({src, alt, caption, sha256})),
}));
async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.fonts.load('500 20px "Pm Print Sans"');
    await Promise.all([...document.querySelectorAll("[data-pm-print] img")].map(image => image.decode()));
  });
}
try {
  let reference;
  for (const [route, filename] of [[pmHome, "lee-jaeho-pm-portfolio.pdf"], ["/PM/print/", "lee-jaeho-pm-portfolio-preview.pdf"]]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
    page.on("pageerror", error => report.errors.push(error.message));
    const response = await page.goto(new URL(route, origin).href, { waitUntil: "networkidle" });
    check(response.status() === 200, `${route}: direct HTTP 200`);
    const source = await response.text();
    check((source.match(/data-pm-slide(?:=|\s|>)/g) || []).length === expectedIds.length, `${route}: all 13 slides server-rendered`);
    await ready(page);
    check(await page.evaluate(() => window.scrollY === 0), `${route}: print prepared without scrolling`);
    if (route === pmHome) {
      check(!(await page.locator("[data-pm-print]").isVisible()), "normal screen hides the print deck");
      const main = page.locator("#pm-content");
      const before = await main.evaluate(element => ({ text: element.innerText, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }));
      try {
        const baseline = JSON.parse(await readFile(".codex_tmp/pm-print-baseline/report.json", "utf8"));
        check(normalizeBaselineText(before.text) === normalizeBaselineText(baseline.screens[0].text), "desktop main text matches pre-change baseline");
        report.desktopBaseline = {before:baseline.screens[0].height, after:before.height, width:before.width};
        if (!process.env.PM_PRINT_LAYOUT_DIAGNOSTICS) check(Math.abs(before.width - baseline.screens[0].width) < 1 && Math.abs(before.height - baseline.screens[0].height) < 1, "desktop main dimensions match pre-change baseline");
      } catch (error) { if (error.code !== "ENOENT") throw error; }
      await page.screenshot({ path: path.join(output, "qa/desktop.png") });
    } else {
      check(await page.locator("[data-pm-print]").isVisible(), "preview displays the shared deck");
      await page.screenshot({ path: path.join(output, "qa/preview.png") });
      check((await page.reload({waitUntil:"networkidle"})).status() === 200, "preview refresh HTTP 200");
      await ready(page);
    }
    await page.emulateMedia({ media: "print" });
    await ready(page);
    const slides = await page.locator("[data-pm-slide]").evaluateAll(elements => elements.map((slide) => {
      const rect = slide.getBoundingClientRect();
      const bounds = [...slide.querySelectorAll("h2,h3,p,li,dt,dd,figure,figcaption,table,footer,img")].flatMap(element => {
        const box = element.getBoundingClientRect();
        if (!box.width || !box.height) return [];
        return box.left < rect.left - 1 || box.top < rect.top - 1 || box.right > rect.right + 1 || box.bottom > rect.bottom + 1
          ? [{ tag: element.tagName, text: (element.textContent || "").slice(0, 100), x: box.x - rect.x, y: box.y - rect.y, width: box.width, height: box.height }] : [];
      });
      return { id: slide.id, title: slide.querySelector("h2")?.textContent, text: slide.innerText, textContent: slide.textContent, footer: slide.querySelector("footer")?.textContent, width: rect.width, height: rect.height,
        scrollWidth: slide.scrollWidth, scrollHeight: slide.scrollHeight, bounds,
        contentBottom: slide.querySelector('[data-pm-slide-content]')?.getBoundingClientRect().bottom - rect.top,
        footerTop: slide.querySelector('footer')?.getBoundingClientRect().top - rect.top,
        images: [...slide.querySelectorAll("img")].map(image => ({src: new URL(image.src).pathname, width:image.naturalWidth, height:image.naturalHeight, loading:image.loading, alt:image.alt, caption:image.closest("figure")?.querySelector("figcaption")?.textContent || ""})),
        bodyFonts: [...slide.querySelectorAll("p,li,dd,td")].map(element => ({text: element.textContent.slice(0, 60), size: parseFloat(getComputedStyle(element).fontSize)})) };
    }));
    report.routes.push({ route, slides });
    check(slides.length === expectedIds.length, `${route}: 13 DOM slides`);
    check(JSON.stringify(slides.map(slide => slide.id)) === JSON.stringify(expectedIds), `${route}: exact approved slide order`);
    check(!slides.some(slide => /Play Pick|웃지마게임/.test(slide.text)), `${route}: excluded projects absent from print deck`);
    const iboshoText = normalize(slides.slice(1, 4).map(slide => slide.text).join(" "));
    check(["80.3", "51.8", "137명 중 110명", "110명 중 57명", "Android 시제품"].every(text => iboshoText.includes(text)), `${route}: Ibosho survey evidence and prototype preserved`);
    const josText = normalize(slides.slice(4, 7).map(slide => slide.text).join(" "));
    check(["옵시디언", "공동 기억 저장소", "중복 실행", "백업"].every(text => josText.includes(text)), `${route}: J-OS approved orchestration and recovery content`);
    const busanText = normalize(slides.slice(7, 10).map(slide => slide.text).join(" "));
    check(busanText.includes("애자일") && busanText.includes("본인 문서 변경 커밋") && /29\s*건/.test(busanText) && busanText.includes("Docs/ 기준"), `${route}: Busan verified documentation metric`);
    const aekkimText = normalize(slides.slice(10, 12).map(slide => slide.text).join(" "));
    check(["확인 후 등록", "구독이 아닌 결제는 제외", "수동 확인"].every(text => aekkimText.includes(text)), `${route}: Aekkim candidate-state implementation preserved`);
    check(["AWARDS", "FNDA 2차 프로젝트 우수상", "SSAFY 빅데이터 특화프로젝트 우수상", "1,628시간", "400시간", "dlwo4367@gmail.com"].every(text => slides[12].text.includes(text)), `${route}: summary education, awards and contact preserved`);
    for (const [index, slide] of slides.entries()) {
      check(slide.images.length === expectedImages[index].length && slide.images.every((image, position) => {
        const expected = expectedImages[index][position];
        return typeof expected === "string" ? image.src === expected : expected.test(image.src);
      }), `${route}: page ${index + 1} approved image paths and order`);
      check(slide.images.every(image => image.alt && image.caption), `${route}: page ${index + 1} image descriptions and captions retained`);
      const project = index >= 1 && index <= 3 ? "01" : index <= 6 && index >= 4 ? "02" : index <= 9 && index >= 7 ? "03" : index <= 11 && index >= 10 ? "04" : null;
      const footerLabel = project ? `Project ${project}` : index === 0 ? "Product manager portfolio" : "Experience";
      check(normalize(slide.footer) === `${footerLabel}${String(index + 1).padStart(2, "0")}/13`, `${route}: page ${index + 1} footer label and numbering`);
      for (const image of slide.images) {
        const asset = await page.request.get(new URL(image.src, origin).href);
        check(asset.ok() && (asset.headers()["content-type"] || "").startsWith("image/"), `${route}: page ${index + 1} asset HTTP/image response`);
        image.sha256 = createHash("sha256").update(await asset.body()).digest("hex");
      }
    }
    if (approvedSlides) {
      const textField = approvedSlides.every(slide => typeof slide.textContent === "string") ? "textContent" : "text";
      check(JSON.stringify(slides.map(slide => normalize(slide[textField]))) === JSON.stringify(approvedSlides.map(slide => normalize(slide[textField]))), `${route}: full normalized ${textField} matches approved 13-page snapshot`);
      check(JSON.stringify(slides.map(slide => slide.images.map(({src}) => src))) === JSON.stringify(approvedSlides.map(slide => slide.images.map(({src}) => src))), `${route}: assets match approved snapshot`);
      if (approvedSlides.every(slide => slide.images.every(image => image.sha256))) {
        check(JSON.stringify(slides.map(slide => slide.images.map(image => image.sha256))) === JSON.stringify(approvedSlides.map(slide => slide.images.map(image => image.sha256))), `${route}: image bytes match approved snapshot`);
      }
    }
    for (const [index, slide] of slides.entries()) {
      check(!expected[index] || slide.text.includes(expected[index]), `${route}: project order on page ${index+1}`);
      check(Math.abs(slide.width - 320 / 25.4 * 96) < 1 && Math.abs(slide.height - 180 / 25.4 * 96) < 1, `${route}: page ${index+1} is 320 × 180 mm`);
      if (!process.env.PM_PRINT_LAYOUT_DIAGNOSTICS) check(slide.bounds.length === 0 && slide.scrollWidth <= Math.ceil(slide.width) + 1 && slide.scrollHeight <= Math.ceil(slide.height) + 1, `${route}: page ${index+1} has no boundary overflow`);
      if (!process.env.PM_PRINT_LAYOUT_DIAGNOSTICS) check(slide.contentBottom <= slide.footerTop - 8, `${route}: page ${index+1} keeps content clear of footer`);
      check(slide.images.every(image => image.width > 0 && image.height > 0 && image.loading !== "lazy"), `${route}: page ${index+1} images loaded eagerly`);
    }
    check(await page.locator("[data-pm-print] button,[data-pm-print] video,[data-pm-print] nav").count() === 0, `${route}: no player or navigation controls in deck`);
    const visibleChrome = await page.locator('a[href="#pm-content"], header nav, [data-pm-print-toolbar]').evaluateAll(elements => elements.filter(element => element.getClientRects().length && getComputedStyle(element).visibility !== "hidden").map(element => element.textContent));
    check(visibleChrome.length === 0, `${route}: web navigation and skip link hidden in print`);
    const text = signature(slides);
    if (reference) check(JSON.stringify(text) === JSON.stringify(reference), "both print routes have identical complete text, asset bytes, captions and footers");
    reference = text;
    await page.pdf({ path: path.join(output, filename), preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false, scale: 1 });
    await page.emulateMedia({ media: "screen" });
    if (route === pmHome) {
      check(await page.locator("#pm-content").isVisible(), "home restores after leaving print media");
      check(!(await page.locator("[data-pm-print]").isVisible()), "deck hides again after leaving print media");
      await page.bringToFront();
      const skip = page.locator('a[href="#pm-content"]').first();
      await skip.focus();
      await page.waitForFunction(() => {
        const element = document.querySelector('a[href="#pm-content"]');
        return element === document.activeElement && element.getBoundingClientRect().top >= 0;
      });
      report.skipFocus = await skip.evaluate(element => ({active:document.activeElement?.tagName,top:element.getBoundingClientRect().top,transform:getComputedStyle(element).transform,display:getComputedStyle(element).display}));
      await page.screenshot({path:path.join(output,"qa/skip-focus.png")});
      check(await skip.evaluate(element => document.activeElement === element && element.getBoundingClientRect().top >= 0), "keyboard skip link remains available on web");
      await skip.press("Enter");
      check(await page.locator("#pm-content").evaluate(element => document.activeElement === element), "skip link moves focus to main");
    }
    await page.close();
  }
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await mobile.goto(new URL(pmHome, origin).href, {waitUntil:"networkidle"});
  await ready(mobile);
  check(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "ordinary mobile page has no horizontal overflow");
  try {
    const baseline = JSON.parse(await readFile(".codex_tmp/pm-print-baseline/report.json", "utf8"));
    const main = await mobile.locator("#pm-content").evaluate(element => ({text:element.innerText,height:element.getBoundingClientRect().height}));
    report.mobileBaseline = {before:baseline.screens[1].height,after:main.height};
    if (!process.env.PM_PRINT_LAYOUT_DIAGNOSTICS) check(normalizeBaselineText(main.text) === normalizeBaselineText(baseline.screens[1].text) && Math.abs(main.height-baseline.screens[1].height) < 1, "mobile main content and dimensions match baseline");
  } catch (error) { if (error.code !== "ENOENT") throw error; }
  await mobile.screenshot({path:path.join(output,"qa/mobile.png")});
  const menu = mobile.locator('summary[aria-label="메뉴"]');
  await menu.click();
  check(await mobile.getByRole("link", {name:"인쇄 미리보기", exact:true}).last().isVisible(), "mobile menu exposes print preview");
  await menu.press("Escape");
  check(!(await menu.locator("..").evaluate(element => element.open)), "mobile menu Escape closes menu");
  await mobile.close();
  for (const suffix of ["", "?source=legacy&label=FNDA%20portfolio"]) {
    const response = await fetch(new URL(`/PM/print-fnda/${suffix}`, origin), { redirect: "manual" });
    check(response.status === 308, `legacy print route${suffix}: HTTP 308`);
    const destination = new URL(response.headers.get("location"), origin);
    check(destination.origin === new URL(origin).origin && destination.pathname === "/PM/print/", `legacy print route${suffix}: canonical destination`);
    assert.deepEqual([...destination.searchParams], [...new URLSearchParams(suffix)], "preserves query parameters");
    await response.body?.cancel();
  }
  for (const [route, status] of [["/PM/Print/",404],["/PM/unknown/",404],["/pm/",200], ...["smile-game","aekkim","busan-eumgil","play-pick"].map(slug => [`/PM/${slug}/`,200])]) {
    const response = await fetch(new URL(route,origin));
    check(response.status === status, `${route}: HTTP ${status}`);
    await response.body?.cancel();
  }
  check(report.errors.length === 0, "no browser runtime errors");
  report.diagnosticOnly = Boolean(process.env.PM_PRINT_LAYOUT_DIAGNOSTICS);
  console.log(`${report.diagnosticOnly ? 'DIAGNOSTIC RUN (bounds/baseline assertions skipped)' : 'PASS'}: ${report.checks.length} checks; ${report.browser}; PDFs: ${output}`);
} catch(error) {
  report.failure = error.stack;
  throw error;
} finally {
  await writeFile(path.join(output,"qa/dom-report.json"), JSON.stringify(report,null,2));
  await browser.close();
}
