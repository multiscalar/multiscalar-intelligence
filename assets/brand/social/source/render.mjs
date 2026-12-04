// Renders the social banners (the economy design, variant "a") into the
// folder above, at 2x. Needs Playwright with a Chromium:
//   npx playwright install chromium && node assets/brand/social/source/render.mjs
// banner.html also draws the other proposals and variants: ?p=economy|sheet|mark|tape
// and, for the economy, ?v=a|closer|receipts|frame|dark|quiet.
import { chromium } from "playwright";
const dir = new URL(".", import.meta.url).pathname;
const out = new URL("..", import.meta.url).pathname;
const b = await chromium.launch();
for (const [net, w, h, name] of [["li", 1128, 191, "linkedin-cover-1128x191@2x.png"], ["x", 1500, 500, "x-header-1500x500@2x.png"]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto(`file://${dir}banner.html?p=economy&v=a&net=${net}&w=${w}&h=${h}`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: out + name });
  await p.close();
}
await b.close();
