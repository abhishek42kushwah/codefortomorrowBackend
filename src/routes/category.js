"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middlewares/auth");
const controller = __importStar(require("../controllers/categoryController"));
const router = (0, express_1.Router)();
router.post("/category", auth_1.authenticateJWT, controller.createCategory);
router.get("/categories", auth_1.authenticateJWT, controller.getCategories);
router.put("/category/:categoryId", auth_1.authenticateJWT, controller.updateCategory);
router.delete("/category/:categoryId", auth_1.authenticateJWT, controller.deleteCategory);
router.post("/category/:categoryId/service", auth_1.authenticateJWT, controller.createService);
router.get("/category/:categoryId/services", auth_1.authenticateJWT, controller.getServicesInCategory);
router.put("/category/:categoryId/service/:serviceId", auth_1.authenticateJWT, controller.updateService);
router.delete("/category/:categoryId/service/:serviceId", auth_1.authenticateJWT, controller.deleteService);
exports.default = router;
//# sourceMappingURL=category.js.map