# Week 1: Register and login

**Time:** 1 to 2 hours a day, 5 days.
**Goal:** a user can create an account and log in, and no plain password is ever stored.

## Learn this first
**Hashing is one way.** You cannot "unhash". At login you check the typed password against the stored hash.

| Thing | What it is | How the server keeps it |
|---|---|---|
| Password | Chosen by the user | Slow salted hash (Argon2id) |
| Access token | Short lived pass issued after login | Week 2 |
| Refresh token | Longer lived, gets new access tokens | Week 2 |
| API key | Long random string for programs | Hash only, shown once (Week 3) |
| OTP | The short digits sent to a phone | A different feature, not in this project |

## Tasks
- [ ] **Day 1:** Create the GitHub repo. Run `npm init`, install Express, add `GET /health`.
      Guide: https://expressjs.com/en/starter/hello-world
- [ ] **Day 2:** Install PostgreSQL. Create a `users` table: `id`, `email` (unique), `password_hash`, `created_at`.
      Guide: https://theodinproject.com/lessons/nodejs-using-postgresql
- [ ] **Day 3:** Connect with `pg`. Read `DATABASE_URL` from `.env`. Use parameterised queries only.
      Guide: https://node-postgres.com/features/queries
- [ ] **Day 4:** `POST /register`. Validate input, hash with `argon2`, save the user.
      Guides: https://github.com/ranisalt/node-argon2
      https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- [ ] **Day 5:** `POST /login`. Verify the password against the hash. No tokens yet.

## Done when
- [ ] `/register` works and the database shows a hash, not the password
- [ ] Registering the same email twice returns 409
- [ ] Correct password returns 200
- [ ] Wrong password and unknown email return the same 401 message
- [ ] No secrets are on GitHub

## Explain it in your own words
Add these answers to your README, without AI:
1. Why can't a hash be reversed, and how does login still work?
      Ans: hash cant be reversed because it's a random string data connected to user input credentials so login can still work because the hash is an identity.

2. What is a salt for?
      Ans: salt is used to generate a random string data to a password before it is created and dumped in the database.

3. Why must the query be parameterised?
      Ans: queries need to be parameterised in order to stop sql injection and make database execute faster and keep sql structure separate from user input.

## Send for review
Paste your register and login code, your table SQL and your three answers.