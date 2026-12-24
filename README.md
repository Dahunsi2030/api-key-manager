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
    A password hash is a one-way transformation that turns a password into a fixed-length result. It is designed so that you cannot realistically reverse the result to recover the original password. However, password hashing is not exactly the same as a normal deterministic hash because password hashing uses a random salt.

    You can't reverse it because the hashing process permanently throws information away when it squeezes any password down into that fixed size. Since the original details are gone and lots of different inputs could end up producing that same output, there's no way to work the math backward, so the only way to figure out a password is to keep guessing, hashing, and checking.

    When you actually go to log in, the server first uses your plain, unhashed email to look up your row in the database. From there, it grabs the random salt saved in your row, mixes it with the password you just typed in, and runs both through the exact same hash function. Finally, it compares that new result with the hash already saved in your row, and if they match, you're in.

2. What is a salt for?
     Actually, a salt is just a random string of characters that gets mixed into a password right before it gets hashed. Because every single user gets their own unique random salt, two people using the exact same password will still end up with totally different hashes in the database.

    This stops a few major attacks if the database ever gets leaked. First, hackers can't use pre-made cheat sheets of common password hashes, because the random salt completely scrambles the final result. It also keeps them from spotting users who share the same password, and it forces them to guess and crack every single account one by one instead of breaking them all in bulk.

3. Why must the query be parameterised?
    So basically, in an SQL injection attack, instead of typing a normal email into a login box, an attacker types in raw database commands like `' OR 1=1 --`. They are trying to trick your input box into speaking directly to your database.

    If you just glue their input straight into your SQL string, the database gets confused and treats their fake text as real instructions. Suddenly, that `' OR 1=1 --` changes the whole meaning of your query, making it return true for every row and letting the attacker walk right into someone else's account without knowing the password.

    Using a placeholder like `$1` completely stops this because it keeps the SQL command and the user's data totally separate. You send the query structure to the database first, and then pass whatever the attacker typed into `$1` strictly as plain text data, so the database just looks for a literal user with that weird name instead of running their commands.