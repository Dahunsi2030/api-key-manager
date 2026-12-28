import dotenv from "dotenv";

dotenv.config();



const PLACEHOLDER_SECRETS = new Set([
    "replace-with-a-long-random-secret"
]);

export const jwtAccessSecret = process.env.JWT_ACCESS_SECRET;

if (
    !jwtAccessSecret ||
    PLACEHOLDER_SECRETS.has(jwtAccessSecret) ||
    jwtAccessSecret.length < 32
) {
    throw new Error(
        "Invalid JWT_ACCESS_SECRET: must be at least 32 characters and not a placeholder"
    );
}
