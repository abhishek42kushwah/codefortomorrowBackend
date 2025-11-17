"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.badRequest = badRequest;
function badRequest(res, message = "Bad request") {
    return res.status(400).json({ error: message });
}
//# sourceMappingURL=errors.js.map