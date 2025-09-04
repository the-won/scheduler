const { normalizeCSSMap, diffNormalizedMaps } = require("./lib/css-utils");
const { extractCSS } = require("./lib/css-extractor");
const { renderReport } = require("./lib/css-reporter");

async function compareSites(serviceName, siteA, siteB, targetFiles, loginInfo) {
  const cssA = await extractCSS(siteA, targetFiles, loginInfo);
  const cssB = await extractCSS(siteB, targetFiles, loginInfo);

  const reports = [];

  for (const file of targetFiles) {
    const fileA = Object.entries(cssA).find(([url]) => url.includes(file));
    const fileB = Object.entries(cssB).find(([url]) => url.includes(file));

    if (!fileA || !fileB) {
      reports.push(`⚠️ ${serviceName} / ${file} 한쪽 사이트에서 찾을 수 없음`);
      continue;
    }

    const normA = normalizeCSSMap(fileA[1]);
    const normB = normalizeCSSMap(fileB[1]);
    const changes = diffNormalizedMaps(normA, normB);

    reports.push(renderReport(serviceName, file, fileA[0], fileB[0], changes));
  }

  return reports.join("\n\n");
}

module.exports = { compareSites };
