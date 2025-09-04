// lib/css-extractor.js
const { chromium } = require("playwright");

async function extractCSS(siteUrl, targetFiles, loginInfo) {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  if (loginInfo) {
    // 로그인 페이지 이동
    await page.goto(loginInfo.loginUrl, { waitUntil: "domcontentloaded" });

    // 아이디 / 비번 입력
    await page.fill(loginInfo.usernameSelector, loginInfo.username);
    await page.fill(loginInfo.passwordSelector, loginInfo.password);

    // 로그인 버튼 클릭
    await page.click(loginInfo.submitSelector);

    // 로그인 완료 대기
    await page.waitForLoadState("networkidle");

    // 로그인 후 대상 페이지로 이동
    await page.goto(siteUrl, { waitUntil: "domcontentloaded" });
  } else {
    await page.goto(siteUrl, { waitUntil: "domcontentloaded" });
  }

  const cssLinks = await page.$$eval("link[rel=stylesheet]", els =>
    els.map(el => el.href)
  );

  const results = {};
  for (const link of cssLinks) {
    if (targetFiles.some(file => link.includes(file))) {
      const cssText = await (await page.request.get(link)).text();
      results[link] = cssText;
    }
  }

  await browser.close();
  return results;
}

module.exports = { extractCSS };
