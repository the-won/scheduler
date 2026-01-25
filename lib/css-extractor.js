const { chromium } = require("playwright");

async function extractCSS(baseUrl, paths, targetFiles, loginInfo) {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  if (loginInfo) {
    await page.goto(loginInfo.loginUrl, { waitUntil: "domcontentloaded" });
    await page.fill(loginInfo.usernameSelector, loginInfo.username);
    await page.fill(loginInfo.passwordSelector, loginInfo.password);
    await page.click(loginInfo.submitSelector);
    await page.waitForLoadState("networkidle");
  }

  const results = {}; // { filename: cssText }

  for (const path of paths) {
    const url = baseUrl + path;
    await page.goto(url, { waitUntil: "domcontentloaded" });

    const cssLinks = await page.$$eval("link[rel=stylesheet]", els =>
      els.map(el => el.href)
    );

    for (const link of cssLinks) {
      for (const file of targetFiles) {
        if (link.includes(file) && !results[file]) {
          const cssText = await (await page.request.get(link)).text();
          results[file] = cssText;
        }
      }
    }
  }

  await browser.close();
  return results; // { "layout.css": "...", "contents.css": "..." }
}

module.exports = { extractCSS };
