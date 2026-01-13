"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ({ env }) => ({
    host: env('HOST', '0.0.0.0'),
    port: env.int('PORT', 1337),
    app: {
        // Provide safe defaults so the app can start even if APP_KEYS are missing
        keys: env.array('APP_KEYS', [
            'dev-app-key-1',
            'dev-app-key-2',
        ]),
    },
});
