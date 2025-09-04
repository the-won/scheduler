// lib/css-utils.js

// CSS 문자열 정규화 (주석 제거, 공백 정리)
function normalizeCSS(cssText) {
  return cssText
    .replace(/\/\*[\s\S]*?\*\//g, "") // 주석 제거
    .replace(/\s+/g, " ")             // 공백 최소화
    .replace(/\s*{\s*/g, "{")
    .replace(/\s*}\s*/g, "}")
    .replace(/\s*;\s*/g, ";")
    .replace(/\s*:\s*/g, ":")
    .trim();
}

// CSS 문자열 → { selector: {prop: value} }
function parseCSS(cssText) {
  const map = {};
  const regex = /([^{]+){([^}]+)}/g;
  let match;
  while ((match = regex.exec(cssText)) !== null) {
    const selector = match[1].trim();
    const body = match[2].trim();
    const props = {};
    body.split(";").forEach(rule => {
      if (!rule.trim()) return;
      const [prop, value] = rule.split(":");
      if (prop && value) {
        props[prop.trim()] = value.trim();
      }
    });
    map[selector] = props;
  }
  return map;
}

// normalize → parse
function normalizeCSSMap(cssText) {
  return parseCSS(normalizeCSS(cssText));
}

// 두 CSS Map 비교
function diffNormalizedMaps(mapA, mapB) {
  const changes = [];
  const allSelectors = new Set([...Object.keys(mapA), ...Object.keys(mapB)]);

  for (const sel of allSelectors) {
    const propsA = mapA[sel] || {};
    const propsB = mapB[sel] || {};

    if (!mapA[sel]) {
      changes.push({ type: "added-rule", key: sel, detail: propsB });
      continue;
    }
    if (!mapB[sel]) {
      changes.push({ type: "removed-rule", key: sel, detail: propsA });
      continue;
    }

    const propChanges = [];
    const allProps = new Set([...Object.keys(propsA), ...Object.keys(propsB)]);
    for (const prop of allProps) {
      if (!(prop in propsA)) {
        propChanges.push({ type: "added-prop", prop, after: propsB[prop] });
      } else if (!(prop in propsB)) {
        propChanges.push({ type: "removed-prop", prop, before: propsA[prop] });
      } else if (propsA[prop] !== propsB[prop]) {
        propChanges.push({ type: "changed-prop", prop, before: propsA[prop], after: propsB[prop] });
      }
    }
    if (propChanges.length > 0) {
      changes.push({ type: "changed-rule", key: sel, changes: propChanges });
    }
  }
  return changes;
}

module.exports = { normalizeCSSMap, diffNormalizedMaps };
