// compare-css.js
// 로컬 css 폴더 안의 CSS 파일 2개를 비교하는 모듈

const fs = require("fs");
const path = require("path");
const postcss = require("postcss");

// ========== 1. CSS를 파싱해서 표준화 ==========
function normalizeCSS(cssText) {
  const root = postcss.parse(cssText, { from: undefined });
  const map = new Map();

  function walk(node, context = []) {
    node.each &&
      node.each(child => {
        if (child.type === "atrule") {
          const atCtx = `@${child.name} ${child.params || ""}`.trim();
          if (child.nodes && child.nodes.length) {
            walk(child, [...context, atCtx]);
          }
        } else if (child.type === "rule") {
          const selector = child.selector.trim();
          const key = (context.length ? context.join("|") : "") + "|" + selector;

          const decls = {};
          child.each(decl => {
            if (decl.type === "decl") {
              decls[decl.prop.trim()] = decl.value.trim();
            }
          });

          map.set(key, decls);
        }
      });
  }

  walk(root, []);
  return map;
}

// ========== 2. 두 CSS Map 비교 ==========
function diffNormalizedMaps(mapA, mapB) {
  const allKeys = new Set([...mapA.keys(), ...mapB.keys()]);
  const changes = [];

  for (const key of allKeys) {
    const a = mapA.get(key);
    const b = mapB.get(key);

    if (!a) {
      changes.push({ type: "added-rule", key, detail: b });
      continue;
    }
    if (!b) {
      changes.push({ type: "removed-rule", key, detail: a });
      continue;
    }

    const props = new Set([...Object.keys(a), ...Object.keys(b)]);
    const propChanges = [];

    for (const p of props) {
      if (!(p in a)) {
        propChanges.push({ type: "added-prop", prop: p, after: b[p] });
      } else if (!(p in b)) {
        propChanges.push({ type: "removed-prop", prop: p, before: a[p] });
      } else if (a[p] !== b[p]) {
        propChanges.push({ type: "changed-prop", prop: p, before: a[p], after: b[p] });
      }
    }

    if (propChanges.length) {
      changes.push({ type: "changed-rule", key, changes: propChanges });
    }
  }

  return changes;
}

// ========== 3. 결과 리포트 ==========
function renderReport(changes, beforePath, afterPath) {
  if (!changes.length) return "✅ 의미 있는 CSS 변경 없음";

  const lines = [];
  lines.push("🚨 CSS 변경 감지됨");
  lines.push(`비교: ${beforePath} ↔ ${afterPath}`);
  lines.push("");

  for (const c of changes) {
    if (c.type === "added-rule") {
      lines.push(`+ [규칙 추가] ${c.key}`);
      Object.entries(c.detail).forEach(([p, v]) => lines.push(`    ${p}: ${v};`));
    } else if (c.type === "removed-rule") {
      lines.push(`- [규칙 제거] ${c.key}`);
      Object.entries(c.detail).forEach(([p, v]) => lines.push(`    ${p}: ${v};`));
    } else if (c.type === "changed-rule") {
      lines.push(`~ [규칙 변경] ${c.key}`);
      c.changes.forEach(pc => {
        if (pc.type === "added-prop") {
          lines.push(`    + ${pc.prop}: ${pc.after};`);
        } else if (pc.type === "removed-prop") {
          lines.push(`    - ${pc.prop}: ${pc.before};`);
        } else {
          lines.push(`    ~ ${pc.prop}: ${pc.before} → ${pc.after};`);
        }
      });
    }
  }

  return lines.join("\n");
}

// ========== 4. compareCSS ==========
function compareCSS(beforeFile, afterFile) {
  // css 폴더를 기준으로 경로 고정
  const baseDir = path.resolve(__dirname, "css");
  const beforePath = path.join(baseDir, beforeFile);
  const afterPath = path.join(baseDir, afterFile);

  const a = fs.readFileSync(beforePath, "utf-8");
  const b = fs.readFileSync(afterPath, "utf-8");

  const normA = normalizeCSS(a);
  const normB = normalizeCSS(b);
  const changes = diffNormalizedMaps(normA, normB);

  const report = renderReport(changes, beforeFile, afterFile);
  return { changes, report };
}

module.exports = { compareCSS };
