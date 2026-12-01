// Generate SOLUTIONS.md at repo root from the same data the /solutions page uses.
const fs = require('fs');
const path = require('path');
const { SOLUTIONS } = require('../src/routes/solutions');

const flagForKey = {}; // group header note
let md = `# VulnBank — Attack & Fix Cheat-Sheet (SOLUTIONS.md)

> ⚠ **INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY.**
> This file is your private reference. Each vulnerability has an **insecure** mode
> (its toggle OFF, the default) and a **fixed** mode (toggle ON) you flip live in
> the Admin → Security Settings panel (or \`POST /api/admin/security\`).

Base URL: \`http://127.0.0.1:4000\` (API) · \`http://127.0.0.1:5173\` (UI)

| # | Vulnerability | Flag key |
|---|---|---|
${SOLUTIONS.map((s, i) => `| ${i + 1} | ${s.name} | \`${s.key}\` |`).join('\n')}

---

`;

SOLUTIONS.forEach((s, i) => {
  md += `## ${i + 1}. ${s.name}  \`[${s.key}]\`

- **Endpoint:** \`${s.endpoint}\`
- **Payload:**
  \`\`\`
  ${s.payload}
  \`\`\`
- **Proves:** ${s.proves}
- **Fix (toggle ON):** ${s.fix}

`;
});

md += `---

## Toggling via API

\`\`\`bash
# Log in as admin first (saves cookie), then flip a flag:
curl -s -c jar.txt -H 'Content-Type: application/json' -X POST \\
  http://127.0.0.1:4000/api/auth/login \\
  --data-binary '{"email":"admin@vulnbank.local","password":"admin123"}'

curl -s -b jar.txt -H 'Content-Type: application/json' -X POST \\
  http://127.0.0.1:4000/api/admin/security \\
  --data-binary '{"key":"sqli","enabled":true}'
\`\`\`

> **Note:** turning the \`jwt\` flag ON changes the signing secret, so any session
> created while it was OFF becomes invalid — just log in again after flipping it.
`;

const out = path.join(__dirname, '..', '..', 'SOLUTIONS.md');
fs.writeFileSync(out, md);
console.log('✓ wrote', out);
