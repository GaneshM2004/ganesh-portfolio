import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";
// Measure rendered sRGB text against the solid surface underneath it.
async function checkContrast(page) {
  const ratios = await page.evaluate(() => {
    function luminance(rgb) {
      const [r, g, b] = rgb.match(/\d+/g).map(n => {
        const c = Number(n) / 255;
        return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
      });
      return .2126 * r + .7152 * g + .0722 * b;
    }
    const css = selector => getComputedStyle(document.querySelector(selector));
    return [
      ["h1", "body"], [".summary", "body"], [".eyebrow", "body"], [".primary", ".primary"],
      [".metric-source", ".telemetry"], [".reading", ".telemetry"], [".metric-label", ".telemetry"],
      [".project-copy p", ".project"], [".flow-copy p", ".architecture"],
      [".flow-switch button[aria-pressed=true]", ".flow-switch button[aria-pressed=true]"],
      [".calendar-title p", ".calendar"], [".archive-bar button[aria-pressed=true]", ".archive-bar button[aria-pressed=true]"],
    ].map(([text, surface]) => {
      const a = luminance(css(text).color);
      const b = luminance(css(surface).backgroundColor);
      return {text, ratio:(Math.max(a,b) + .05) / (Math.min(a,b) + .05)};
    });
  });
  for (const {text, ratio} of ratios) assert.ok(ratio >= 4.5, text + " contrast was " + ratio);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
  const page = await browser.newPage({ permissions: ["clipboard-read", "clipboard-write"] });
  page.setDefaultTimeout(8000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", message => {
    if (["warning", "error"].includes(message.type()) && /hydrat/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  const button = name => page.getByRole("button", {name, exact:true});
  const count = async expected => assert.equal(await page.locator(".repository").count(), expected);
  let limited = true;
  await page.route("**/api/stacks", route => limited ? route.abort() : route.fulfill({json:{
    example: { languageBytes:{ Java: 35, Python: 105 }, tools:["FastAPI","Streamlit"] }
  }}));
  await page.route("https://api.github.com/users/GaneshM2004/repos?*", route => {
    if (limited) return route.fulfill({status: 403});
    return route.fulfill({json:[{
      name: "ganesh-portfolio", language: "TypeScript", fork: false, updated_at: "2026-12-03T00:00:00Z"
    }, {
      name: "example", description: "Test repository", language: "Python", fork: false,
      stargazers_count: 3, forks_count: 1, updated_at: "2026-12-01T00:00:00Z"
    }]});
  });
  // Record real CSS animation starts, including those before React has hydrated.
  await page.addInitScript(() => {
    window.animationStarts = [];
    document.addEventListener("animationstart", event => window.animationStarts.push(event.animationName));
  });
  const expectIntro = async () => {
    await page.waitForFunction(() => window.animationStarts.includes("uncover"));
    await page.waitForFunction(() => window.animationStarts.includes("headline"));
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".opening")).visibility === "hidden");
  };
  // Test both the reduced-motion default on public builds and the local animated preview.
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto(url);
  await button("Retry").waitFor();
  const motionSwitch = page.locator(".motion-switch");
  const root = page.locator("html");
  if (process.env.TEST_PRODUCTION) assert.equal(await root.getAttribute("data-motion"), "off");
  if (await root.getAttribute("data-motion") === "on") {
    await expectIntro();
    await motionSwitch.click();
  }
  await page.reload();
  await button("Retry").waitFor();
  assert.equal(await root.getAttribute("data-motion"), "off");
  const instrument = page.locator(".instrument-frame > div");
  await instrument.hover({position: {x: 30, y: 30}});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await instrument.evaluate(el => getComputedStyle(el).transform), "none");
  const backdrop = page.locator(".blueprint");
  assert.equal(await backdrop.evaluate(el => getComputedStyle(el).pointerEvents), "none");
  assert.equal(await backdrop.evaluate(el => el.getAnimations({subtree:true}).length), 0);
  assert.equal(await page.locator(".grid-focus").evaluate(el => getComputedStyle(el).opacity), "0");
  assert.equal(await page.locator("html").getAttribute("data-intro"), null);
  assert.deepEqual(errors, []);

  assert.equal(await page.evaluate(() => window.animationStarts.includes("uncover")), false);
  await motionSwitch.click();
  await expectIntro();
  await page.reload();
  await expectIntro();
  await button("Retry").waitFor();
  assert.equal(await root.getAttribute("data-motion"), "on");
  await count(4);
  assert.equal(await page.locator("html").getAttribute("data-intro"), "play");
  if (existsSync("public/Ganesh_Resume.pdf")) {
    const download = page.waitForEvent("download");
    await page.locator(".resume").click();
    const file = await download;
    assert.equal(file.suggestedFilename(), "Ganesh_Resume_2027.pdf");
    assert.deepEqual(await readFile(await file.path()), await readFile("public/Ganesh_Resume.pdf"));
  } else {
    assert.equal(await page.locator(".resume").count(), 0);
  }
  const phone = existsSync("contact-phone.txt") ? (await readFile("contact-phone.txt", "utf8")).trim() : "";
  const phoneLink = page.locator('a[href^="tel:"]');
  assert.equal(await phoneLink.count(), phone ? 1 : 0);
  if (phone) assert.equal(await phoneLink.getAttribute("href"), "tel:" + phone.replace(/\s/g, ""));
  await page.locator(".theme").click();
  await checkContrast(page);
  await page.reload();
  await button("Retry").waitFor();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "paper");
  await expectIntro();
  await checkContrast(page);
  const paperLevels = await page.locator(".legend i").evaluateAll(items => items.map(i => getComputedStyle(i).backgroundColor));
  assert.equal(new Set(paperLevels).size, 5);
  await page.locator(".theme").click();
  await checkContrast(page);
  await page.waitForSelector("html:not([data-switching-theme])");
  console.log("Light and dark text contrast, palette switching and paper calendar levels passed");
  await instrument.hover({position: {x: 30, y: 30}});
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".instrument-frame > div")).transform !== "none");
  assert.deepEqual(errors, []);
  console.log("Hydration and pointer tilt passed with both motion preferences");
  await page.waitForFunction(() => window.animationStarts.includes("digit-in"));
  const chipState = () => page.locator(".chip-scan").evaluate(el => getComputedStyle(el).animationPlayState);
  await button("Pause system animation").click();
  assert.equal(await chipState(), "paused");
  const processor = page.locator('[data-layer="api"]');
  assert.equal(await processor.evaluate(el => getComputedStyle(el).animationName), "separate");
  assert.equal(await processor.evaluate(el => getComputedStyle(el).animationPlayState), "paused");
  await button("Play system animation").click();
  assert.equal(await chipState(), "running");
  await button("Inspect api layer").click();
  assert.match(await page.locator(".detail").innerText(), /79 REST API operations/);
  await button("Close metric details").click();
  await button("Inspect rag engine").click();
  assert.match(await page.locator(".detail").innerText(), /232 chunks from 39 pages/);
  await page.locator(".metrics button").nth(2).click();
  assert.match(await page.locator(".detail").innerText(), /10-visit.*12 to 4.*68\.8%/);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".detail").count(), 0);
  console.log("Résumé, saved theme and telemetry passed");

  await page.mouse.move(512, 270);
  await page.waitForFunction(() => {
    const focus = document.querySelector(".grid-focus");
    return focus.style.getPropertyValue("--pointer-x") === "512px" && Number(getComputedStyle(focus).opacity) > 0;
  });
  assert.equal(await page.locator(".board-signal").first().evaluate(el => getComputedStyle(el).animationName), "transmit");
  const project = page.locator(".project").first();
  await project.evaluate(el => el.scrollIntoView({behavior:"instant", block:"center"}));
  await page.waitForFunction(() => window.animationStarts.includes("section-in"));
  await page.waitForFunction(() => {
    const offset = selector => new DOMMatrix(getComputedStyle(document.querySelector(selector)).transform).m42;
    return offset(".blueprint-grid") < offset(".edge-left") && offset(".edge-left") < 0;
  });
  console.log("Blueprint cursor, signals, parallax and static mode passed");
  await project.hover();
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".project")).translate.includes("-8px"));
  await page.evaluate(() => window.scrollTo({top:0, behavior:"instant"}));
  await page.waitForSelector(".project.reveal:not(.revealed)", {state: "attached"});
  await project.evaluate(el => el.scrollIntoView({behavior:"instant", block:"center"}));
  await page.waitForSelector(".project.revealed");
  console.log("Intro replay, saved motion switch, scroll reveals and card lift passed");

  await page.waitForFunction(() => window.animationStarts.includes("benchmark-reduce"));
  await page.getByRole("heading", {name:"MediCore HMS - AI-Powered Hospital Management System", exact:true}).waitFor();
  await page.getByRole("heading", {name:"AR based Campus Navigation System", exact:true}).waitFor();
  assert.match(await page.locator(".timeline").innerText(), /52 automated tests/);
  assert.doesNotMatch(await page.locator("main").textContent(), /250 ms|800 ms|100% grounding|300 tokens|80% latency|60% smaller/);

  const playFlow = project.getByRole("button", {name:"Play flow"});
  await playFlow.click();
  const selectedNode = project.locator(".flow button[aria-pressed=true]");
  assert.equal(await selectedNode.innerText(), "RBAC API");
  await project.locator(".flow button[aria-pressed=true]").filter({hasText:"JPA query"}).waitFor();
  assert.match(await project.locator(".flow-copy p[aria-hidden=false]").innerText(), /68\.8%/);
  await project.locator(".advancing").evaluate(el => el.getAnimations()[0].finish());
  await project.locator(".flow button[aria-pressed=true]").filter({hasText:"React UI"}).waitFor();
  await project.locator(".advancing").evaluate(el => el.getAnimations()[0].finish());
  await playFlow.waitFor();
  await playFlow.click();
  await button("JPA query").click();
  await playFlow.waitFor();
  assert.equal(await selectedNode.innerText(), "JPA query");
  await playFlow.click();
  console.log("Revised titles, benchmark animation, flow playback and manual selection passed");

  const calendar = page.locator(".calendar");
  await calendar.scrollIntoViewIfNeeded();
  await page.waitForSelector(".calendar.revealed");
  await playFlow.waitFor();
  const cells = calendar.locator(".day");
  const days = await cells.count();
  assert.ok(days >= 365 && days <= 372);
  const total = await cells.evaluateAll(elements => elements.reduce((sum, el) => sum + parseInt(el.getAttribute("aria-label")), 0));
  assert.equal(total, parseInt(await calendar.locator("h3").innerText()));
  await cells.last().click();
  await page.keyboard.press("ArrowLeft");
  const previousWeek = cells.nth(days - 8);
  assert.equal(await previousWeek.getAttribute("aria-pressed"), "true");
  assert.equal(await calendar.locator(".calendar-caption p").innerText(), await previousWeek.getAttribute("aria-label"));
  const colours = await calendar.locator(".legend i").evaluateAll(items => items.map(i => getComputedStyle(i).backgroundColor));
  assert.equal(new Set(colours).size, 5);
  console.log("Intro, scroll reveal, annual total, legend and keyboard navigation passed");

  await motionSwitch.click();
  assert.equal(await root.getAttribute("data-motion"), "off");
  await page.getByText("View projects", {exact:true}).click();
  await page.waitForURL("**/#projects");
  assert.equal(await page.locator(".flow-play").first().isVisible(), false);
  await button("JPA query").click();
  const details = page.locator(".flow-copy p[aria-hidden=false]");
  const detail = details.first();
  assert.match(await detail.innerText(), /68\.8%/);
  await button("AI services").click();
  await button("Triage").click();
  assert.match(await detail.innerText(), /urgency level/);
  await button("Dashboard").click();
  assert.match(await detail.innerText(), /asynchronously/);
  await button("A* routing").click();
  assert.match(await details.nth(1).innerText(), /stairs/);
  await button("Retrieval").click();
  assert.match(await details.last().innerText(), /ChromaDB/);
  console.log("Project controls passed");

  const toolsFor = name => page.locator(".repository").filter({hasText:name}).locator(".repo-stack");
  assert.match(await toolsFor("shadow-ai-gateway").innerText(), /Streamlit/);
  assert.match(await toolsFor("RVGL-Telemetry").innerText(), /NumPy/);
  assert.match(await toolsFor("CampusPe_assignments").innerText(), /Flask/);
  const languagesFor = name => page.locator(".repository").filter({hasText:name}).locator(".language-legend li");
  assert.deepEqual(await languagesFor("RVGL-Live-SessionScore").allTextContents(),
    ["HTML 62.8%", "Python 34.1%", "CSS 2.6%", "Batchfile 0.5%"]);
  assert.deepEqual(await languagesFor("shadow-ai-gateway").allTextContents(), ["Python 100%"]);
  assert.doesNotMatch(await toolsFor("RVGL-Live-SessionScore").innerText(), /Python|HTML|CSS|JavaScript/);
  await button("Python").click();
  await count(4);
  await button("Java").click();
  await count(2);
  await button("Kotlin").click();
  await count(1);
  await button("Original Only").click();
  await count(6);
  await button("All").click();
  await count(7);
  limited = false;
  await button("Retry").click();
  await page.getByRole("heading", {name:"example"}).waitFor();
  await count(1);
  assert.equal(await page.locator(".repository").filter({hasText:"ganesh-portfolio"}).count(), 0);
  await toolsFor("example").waitFor();
  assert.match(await toolsFor("example").innerText(), /FastAPI/);
  assert.deepEqual(await languagesFor("example").allTextContents(), ["Python 75.0%", "Java 25.0%"]);
  await button("Java").click();
  await count(1);
  console.log("Live and saved tech stacks and secondary language filters passed");
  await button("Copy email address").click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "ganeshmulgund05@gmail.com");
  console.log("GitHub fallback, filters, retry and email passed");

  for (const width of [1440,1280,1161,1024,981,800,781,768,430,390,360,320]) {
    await page.setViewportSize({width, height:900});
    const fits = await page.evaluate(() => {
      const lines = Array.from(document.querySelectorAll(".line > span"));
      return document.body.scrollWidth === window.innerWidth &&
        lines.every(line => line.offsetHeight < 1.3 * parseFloat(getComputedStyle(line).fontSize));
    });
    assert.ok(fits, "Overflow at " + width);
  }
  await calendar.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector(".calendar-scroll").scrollLeft > 0);
  const before = await page.locator(".calendar-scroll").evaluate(view => view.scrollLeft);
  await button("Earlier weeks").click();
  await page.waitForFunction(offset => document.querySelector(".calendar-scroll").scrollLeft < offset, before);
  await button("Navigation menu").click();
  await page.getByRole("link",{name:"Contact",exact:true}).click();
  await page.waitForURL("**/#contact");
  assert.equal(await page.locator(".playback").isVisible(), false);
  await page.evaluate(() => localStorage.removeItem("portfolio-motion"));
  await page.emulateMedia({reducedMotion: "no-preference"});
  await page.goto(url);
  await page.locator(".archive-list[aria-busy=false]").waitFor({state:"attached"});
  assert.equal(await root.getAttribute("data-motion"), "on");
  assert.deepEqual(errors, []);
  console.log("Responsive layout, reduced motion and mobile navigation passed");
} finally {
  await browser.close();
}
