import express from "express";
import { hash, verify } from "argon2";
import { query } from "./config/db.js";

// Create the Express app and choose the port for the server.
const app = express();
const port = 3000;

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
    const { email, password } = req.body ?? {};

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

    const normalizedEmail = email.trim().toLowerCase();

    try {
        const sql = `
            SELECT id, email, password_hash
            FROM users
            WHERE email = $1
        `;

        const result = await query(sql, [normalizedEmail]);
        const user = result.rows[0];

        const isValid = user
            ? await verify(user.password_hash, password)
            : false;

        if (!user || !isValid) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user.id,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Error during login:", error);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

// Allow the configured Express app to be imported by tests or other modules.
export default app;

app.use((err, req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ error: "Invalid JSON payload" });
    }

    console.error("Unhandled error:", err.stack);
    return res.status(500).json({ error: "Internal Server Error" });
});

// Start listening for HTTP requests on the configured port.
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});