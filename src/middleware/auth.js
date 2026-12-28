import jwt from "jsonwebtoken";
import { jwtAccessSecret } from "../config/env.js";

export function requireAuth(req, res, next) {
    // Express stores incoming headers in lowercase, so authorization is
    // available as req.headers.authorization.
    const authHeader = req.headers.authorization;

    if (typeof authHeader !== "string") {
        return res.status(401).json({ error: "Invalid or expired token" });
    }

    // Accept the HTTP Bearer scheme regardless of letter casing.
    // The capture group contains the token without the scheme.
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }

    const token = match[1].trim();
    try {
        // Verify both the signature and the HS256 algorithm before trusting
        // any claims inside the token.
        const payload = jwt.verify(token, jwtAccessSecret, {
            algorithms: ["HS256"]
        });

        // Login signs the database UUID as the "sub" claim. Reject payloads
        // whose subject is missing or is not a UUID before using it in SQL.
        const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (typeof payload.sub !== "string" || !UUID_REGEX.test(payload.sub)) {
            return res.status(401).json({ error: "Invalid or expired token" });
        }

        // Make the authenticated user ID available to the protected route.
        req.user = { id: payload.sub };
        return next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}