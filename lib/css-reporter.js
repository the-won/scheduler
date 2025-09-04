// lib/css-reporter.js

function renderReport(serviceName, fileName, urlA, urlB, changes) {
  const lines = [];

  lines.push(`==================================================`);
  lines.push(`📌 서비스: ${serviceName}`);
  lines.push(`📄 파일: ${fileName}`);
  lines.push(`비교 경로:`);
  lines.push(`- ${urlA}`);
  lines.push(`- ${urlB}`);
  lines.push(`==================================================`);

  if (!changes.length) {
    lines.push(`✅ 변경 없음`);
    return lines.join("\n");
  }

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

module.exports = { renderReport };
