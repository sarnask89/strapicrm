"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ({ env }) => ({
    auth: {
        // Fallback secrets so Strapi can boot even if .env isn't loaded
        secret: env('ADMIN_JWT_SECRET', 'dev-admin-jwt-secret'),
        // Strapi v5+ session-based admin auth (also silences the Strapi 6 deprecation warning
        // about admin.auth.options.expiresIn).
        sessions: {
            // 30 minutes
            accessTokenLifespan: env.int('ADMIN_ACCESS_TOKEN_LIFESPAN', 30 * 60),
            // 30 days
            maxRefreshTokenLifespan: env.int('ADMIN_MAX_REFRESH_TOKEN_LIFESPAN', 30 * 24 * 60 * 60),
            // 14 days
            idleRefreshTokenLifespan: env.int('ADMIN_IDLE_REFRESH_TOKEN_LIFESPAN', 14 * 24 * 60 * 60),
            // 30 days
            maxSessionLifespan: env.int('ADMIN_MAX_SESSION_LIFESPAN', 30 * 24 * 60 * 60),
            // 2 hours
            idleSessionLifespan: env.int('ADMIN_IDLE_SESSION_LIFESPAN', 2 * 60 * 60),
        },
    },
    apiToken: {
        salt: env('API_TOKEN_SALT', 'dev-api-token-salt'),
    },
    transfer: {
        token: {
            salt: env('TRANSFER_TOKEN_SALT', 'dev-transfer-token-salt'),
        },
    },
    secrets: {
        encryptionKey: env('ENCRYPTION_KEY', 'dev-encryption-key'),
    },
    flags: {
        nps: env.bool('FLAG_NPS', true),
        promoteEE: env.bool('FLAG_PROMOTE_EE', true),
    },
});
