import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";

import { chromium } from "playwright";

const dist = new URL("../dist/", import.meta.url).pathname;
const docs = new URL("../../../docs/", import.meta.url).pathname;
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const port = 4173;

spawnSync("npx", ["vite", "build"], { stdio: "inherit", cwd: new URL("..", import.meta.url).pathname });

const server = createServer(async (req, res) => {
  const path = req.url === "/" ? "/index.html" : (req.url ?? "/").split("?")[0];
  try {
    const body = await readFile(join(dist, path));
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(port, resolve));

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1000, height: 1700 }, deviceScaleFactor: 2 });
const problems = [];
page.on("pageerror", (error) => problems.push(error.message));
page.on("console", (message) => message.type() === "error" && problems.push(message.text()));

await page.goto(`http://localhost:${port}/`, { waitUntil: "networkidle" });
await page.waitForSelector("nav ol li");

const inspect = () =>
  page.evaluate(() => {
    const round = (value) => Math.round(value * 100) / 100;
    return [...document.querySelectorAll("[data-rung]")].map((rung) => {
      const nav = rung.querySelector("nav");
      const list = nav.querySelector("ol");
      return {
        label: nav.getAttribute("aria-label"),
        budget: round(rung.getBoundingClientRect().width - 10),
        row: round(list.getBoundingClientRect().width),
        shrinking: nav.getAttribute("data-breadcrumb-overflow") === "true",
        text: [...list.querySelectorAll("li")].map((item) => item.textContent.trim()).join(" "),
      };
    });
  });

const check = (rows) => {
  for (const row of rows) {
    if (row.row > row.budget + 0.01 && !row.shrinking) {
      problems.push(`${row.label}: the row is ${row.row}px in a ${row.budget}px box and would be clipped mid-glyph`);
    }
    if (/\.\.\.(\s*\/\s*)?\.\.\./.test(row.text)) {
      problems.push(`${row.label}: two ellipses in the same trail ("${row.text}")`);
    }
  }
};

check(await inspect());
await page.locator("main").screenshot({ path: join(docs, "five-skins.png") });

await page.selectOption("select", "long");
await page.waitForTimeout(300);
const long = await inspect();
check(long);
await page
  .locator("section")
  .first()
  .screenshot({ path: join(docs, "ladder.png") });

const byWidth = new Map(long.filter((row) => row.label.startsWith("vanilla")).map((row) => [row.budget, row.text]));
console.log(`${long.length} trails measured, ${byWidth.size} widths on the ladder:`);
for (const [budget, text] of byWidth) {
  console.log(`  ${String(budget).padStart(6)}px  ${text}`);
}

await browser.close();
server.close();

if (problems.length > 0) {
  console.error("the page logged problems:", problems);
  process.exit(1);
}
