"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
const requestLogger = (req, res, next) => {
    // Generate unique request ID
    req.requestId = generateRequestId();
    const startTime = Date.now();
    const { method, url, ip, headers } = req;
    // Log request start
    console.log(`[${new Date().toISOString()}] ${req.requestId} - ${method} ${url} - IP: ${ip}`);
    // Override res.json to log response
    const originalJson = res.json;
    res.json = function (body) {
        const duration = Date.now() - startTime;
        const { statusCode } = res;
        // Log response
        console.log(`[${new Date().toISOString()}] ${req.requestId} - ${method} ${url} - ${statusCode} - ${duration}ms`);
        // Log user info if available
        if (req.user) {
            console.log(`[${new Date().toISOString()}] ${req.requestId} - User: ${req.user.email} (${req.user.role})`);
        }
        // Log error responses in more detail
        if (statusCode >= 400) {
            console.error(`[${new Date().toISOString()}] ${req.requestId} - ERROR ${statusCode}: ${JSON.stringify(body, null, 2)}`);
        }
        return originalJson.call(this, body);
    };
    next();
};
exports.requestLogger = requestLogger;
const generateRequestId = () => {
    return Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
};
//# sourceMappingURL=requestLogger.js.map