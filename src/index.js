import express from "express";
import { hash, verify } from "argon2";
import { query } from "./config/db.js";
import { jwtAccessSecret } from "./config/env.js";
import jwt from "jsonwebtoken";
import { requireAuth } from "./middleware/auth.js";
import { createRefreshToken } from "./utils/tokens.js";

// Create the Express app and choose the port for the server.
const app = express();
const port = 3000;

// Generate one fixed Argon2 hash at startup so unknown emails still perform
// the same password verification work as known users.
const dummyPasswordHash = await hash("dummy-password-for-timing");

// Parse incoming JSON request bodies so req.body contains the submitted data.
app.use(express.json());

// Confirm that the API is running.
app.get("/", (req, res) => {
    res.status(200).json({
        message: "API Key Manager is running"
    });
});

// Report application status and basic runtime information.
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

app.post("/register", async (req, res) => {
    // Read the submitted credentials, or use an empty object if no body exists.
    const { email, password } = req.body ?? {};

    // Reject values that are not strings before applying string operations.
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({
            error: "Email and password must be strings"
        });
    }

    // Remove surrounding spaces and lowercase the email for consistent account lookup.
    const normalizedEmail = email.trim().toLowerCase();

    // Keep stored email values within the supported database length.
    if (normalizedEmail.length > 255) {
        return res.status(400).json({
            error: "Email must be 255 characters or fewer"
        });
    }

    // Require a basic email shape with a local part, @, domain, and dot.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
            error: "Invalid email format"
        });
    }

    // Reject passwords that exceed the supported length.
    if (password.length < 8 || password.length > 128) {
        return res.status(400).json({
            error: "Password must be between 8 and 128 characters"
        });
    }

    try {
        // Argon2 creates a secure random salt and includes it in the returned hash.
        const hashedPassword = await hash(password);

        // Use placeholders so values are passed separately from the SQL text.
        const sql = `
            INSERT INTO users (email, password_hash)
            VALUES ($1, $2)
            RETURNING id, email, created_at
        `;

        // Send the normalized email and hash to PostgreSQL as query parameters.
        const result = await query(sql, [normalizedEmail, hashedPassword]);

        // Return 201 with the inserted user fields; password_hash is not returned.
        return res.status(201).json(result.rows[0]);
    } catch (error) {
        // PostgreSQL uses 23505 when a unique constraint, such as email, is violated.
        if (error.code === "23505" && error.constraint === "users_email_lower_idx") {
            return res.status(409).json({
                error: "Email already exists"
            });
        }

        // Log unexpected failures, but do not expose internal details to the client.
        console.error("Error during registration:", error);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

app.post("/login", async (req, res) => {
    // Read credentials from the request body, with a safe fallback for missing data.
    const { email, password } = req.body ?? {};

    // Check the required fields before normalizing or querying the database.
    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        email.trim() === "" ||
        password.length === 0
    ) {
        return res.status(400).json({
            error: "Email and password required"
        });
    }

    // Normalize the email in the same way as registration for a consistent lookup.
    const normalizedEmail = email.trim().toLowerCase();

    try {
        // Retrieve only the fields needed to verify the user's password.
        const sql = `
            SELECT id, email, password_hash
            FROM users
            WHERE LOWER(email) = $1 
        `;

        const result = await query(sql, [normalizedEmail]);
        const user = result.rows[0];

        // Always run Argon2 verification so unknown emails have the same timing
        // cost as known users.
        const isValid = await verify(
            user ? user.password_hash : dummyPasswordHash,
            password
        );

        // Keep the failure response generic so an attacker cannot tell whether
        // the email exists or the password was incorrect.
        if (!user || !isValid) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        // "sub" identifies the authenticated user. The middleware reads this
        // claim from the token and attaches its value to req.user.
        const accessToken = jwt.sign(
            { sub: String(user.id) },
            jwtAccessSecret,
            { expiresIn: "15m" }
        );

        const { rawToken, tokenHash } = createRefreshToken();
        const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;
        const refreshTokenExpiresAt = new Date(Date.now() + SEVEN_DAYS_IN_MS); // 7 days in milliseconds

        res.cookie ("refreshToken", rawToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            expires: refreshTokenExpiresAt,
            maxAge: SEVEN_DAYS_IN_MS,
            path: "/"
        });
        
        await query(
            `
            INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
            VALUES ($1, $2, $3)
        `,
            [user.id, tokenHash, refreshTokenExpiresAt]
        );  

        return res.status(200).json({
            message: "Login successful", accessToken,

            user: {
                id: user.id, email: user.email
            }
        });
    } catch (error) {
        console.error("Error during login:", error);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

app.get("/me", requireAuth, async (req, res) => {
    // Express runs requireAuth before this handler. It attaches the user ID
    // to req.user only when the Bearer token is valid.
    try {
        const result = await query(
            "SELECT id, email, created_at FROM users WHERE id = $1",
            [req.user.id]
        );

        const user = result.rows[0];
        if (!user) {
            return res.status(401).json({ error: "Invalid or expired token" });
        }

        return res.status(200).json({ user });
    } catch (error) {
        if (error.code === "22P02") {
            // PostgreSQL uses 22P02 when a UUID is malformed. This can happen if
            // the token's "sub" claim was tampered with or is not a UUID.
            return res.status(401).json({ error: "Invalid or expired token" });
        }

        console.error("Error fetching user details:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// Allow the configured Express app to be imported by tests or other modules.
export default app;

app.use((err, req, res, _next) => {
    // Express passes malformed JSON to this middleware as a SyntaxError.
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ error: "Invalid JSON payload" });
    }

    // Preserve Express's status for a request body that exceeds the size limit.
    if (err.status === 413) {
        return res.status(413).json({ error: "Request body too large" });
    }

    // Log the full error on the server while returning a safe generic response.
    console.error("Unhandled error:", err.stack);
    return res.status(500).json({ error: "Internal Server Error" });
});

// Start listening for HTTP requests on the configured port.
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});