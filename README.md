# API Key Manager

A small backend service to create, verify, limit and revoke API keys.
Stack: Node.js (JavaScript), Express, PostgreSQL.

## Weekly plan
| Week | Dates | Goal |
|---|---|---|
| 1 | 14 to 20 Dec 2026 | Register and login with hashed passwords |
| 2 | 21 to 27 Dec 2026 | Access tokens and refresh tokens |
| 3 | 28 Dec 2026 to 3 Jan 2027 | Create, list, verify and revoke API keys |
| 4 | 4 to 10 Jan 2027 | Rate limits, usage log, deploy |

A week is done when its checklist passes, not when the date arrives.

## Rules
1. Write the auth and key code yourself. Use AI to explain, not to generate it.
2. Never commit `.env` or any secret.
3. Small commits, at least one per working day.
4. Job applications come first if time is tight.

## Agent skills (for review and explanations)
    npx skills add https://github.com/wshobson/agents --skill nodejs-backend-patterns
    npx skills add https://github.com/supabase/agent-skills --skill supabase-postgres-best-practices
