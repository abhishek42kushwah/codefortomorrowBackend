import { Router } from "express";
import { authenticateJWT } from "../middlewares/auth";
import * as controller from "../controllers/categoryController";

const router = Router();


router.post("/category", authenticateJWT, controller.createCategory);
router.get("/categories", authenticateJWT, controller.getCategories);
router.put("/category/:categoryId", authenticateJWT, controller.updateCategory);
router.delete("/category/:categoryId", authenticateJWT, controller.deleteCategory);


router.post("/category/:categoryId/service", authenticateJWT, controller.createService);
router.get("/category/:categoryId/services", authenticateJWT, controller.getServicesInCategory);
router.put("/category/:categoryId/service/:serviceId", authenticateJWT, controller.updateService);
router.delete("/category/:categoryId/service/:serviceId", authenticateJWT, controller.deleteService);

export default router;
