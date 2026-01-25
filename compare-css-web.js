const { normalizeCSSMap, diffNormalizedMaps } = require("./lib/css-utils");
const { extractCSS } = require("./lib/css-extractor");
const { renderReport } = require("./lib/css-reporter");

async function compareSites(service) {
  const { name, siteA, siteB, targetFiles, login } = service;

  const cssA = await extractCSS(siteA.baseUrl, siteA.paths, targetFiles, null);
  const cssB = await extractCSS(siteB.baseUrl, siteB.paths, targetFiles, login);

  const reports = [];

  for (const file of targetFiles) {
    const cssTextA = cssA[file];
    const cssTextB = cssB[file];

    if (!cssTextA || !cssTextB) {
      reports.push(`⚠️ ${name} / ${file} → 한쪽 사이트에서만 발견됨`);
      continue;
    }

    const normA = normalizeCSSMap(cssTextA);
    const normB = normalizeCSSMap(cssTextB);
    const changes = diffNormalizedMaps(normA, normB);

    reports.push(renderReport(`${name}`, file, "siteA", "siteB", changes));
  }

  return reports.join("\n\n");
}

module.exports = { compareSites };
