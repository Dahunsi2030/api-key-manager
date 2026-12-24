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

## Explain it in your own words - Week 1
Add these answers to your README, without AI:
1. Why can't a hash be reversed, and how does login still work?
      Ans: hash cant be reversed because it's a random string data connected to user input credentials so login can still work because the hash is an identity.

2. What is a salt for?
      Ans: salt is used to generate a random string data to a password before it is created and dumped in the database.

3. Why must the query be parameterised?
      Ans: queries need to be parameterised in order to stop sql injection and make database execute faster and keep sql structure separate from user input.
