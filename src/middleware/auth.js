import jwt from "jsonwebtoken";

const PLACEHOLDER_SECRET = new Set(["replace-with-a-long-random-secret"]);

function getJwtAccessSecret() {
    const jwtAccessSecret = process.env.JWT_ACCESS_SECRET;

    if (!jwtAccessSecret || PLACEHOLDER_SECRET.has(jwtAccessSecret) || jwtAccessSecret.length < 32) {
        throw new Error("Invalid JWT_ACCESS_SECRET");
    }

    return jwtAccessSecret;
}

export function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }

    try {
        const secret = getJwtAccessSecret();
        const payload = jwt.verify(token, secret, {
            algorithms: ["HS256"]
        });

        req.user = { id: payload.sub };
        return next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}