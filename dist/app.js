"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("./routes/auth"));
const category_1 = __importDefault(require("./routes/category"));
exports.app = (0, express_1.default)();
exports.app.use(express_1.default.json());
exports.app.use("/auth", auth_1.default);
exports.app.use("/", category_1.default);
exports.app.get("/health", (_req, res) => res.json({ ok: true }));
//# sourceMappingURL=app.js.map