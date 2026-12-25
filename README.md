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
1. Why can't a hash be reversed, and how does login still work?
    A hash cant be reversed because it is created for you not to be able reverse the result it displays permanently is a string value, including a random salt value stored. So for the login, it starts with the login check via email used to confirm access credential from the db, then it checks the salt found in the hash stored in the email row columns, and trys to sync it with the password the user inputs together and confirm if there's a match, if there's a match then the access is confirmed and granted. For that, a hash throws information away, which is why many input could lead to the same output, and for that, the only way to find a password is to guess it, hash it and, compare it.

2. What is a salt for?
    Salt are string characters that syncs with the password used and once the input button is clicked, the hash values are stored and it's unique each user on a platform. If a scenario of two users accessing a platform uses the same password, the attacker cant go through one process to execute penetration on two users at the same time, it will need to get in one user at a time. So if there's any leakage in the db, it makes getting in much harder because the attacker will have to guess the passwords one user at a time offline.

3. Why must the query be parameterised?
    
    when queries are setup to be parameterized, the sql maintains structure in such a way that, initially, when a user types this command `' OR 1=1 --` it creates a deception on the db. but when $1 is added when parameterizing the query, even though someone input the command it creates a separation between the sql command and the customer data very separate to make it secure. If the input is glued into the SQL, ' OR 1=1 makes the condition true for every row, so the attacker gets in without the password. With $1, the database treats it as plain data and just looks for a user with that strange name.