import { Router } from "express";
import { login, createUser } from "../controllers/authController";

const router = Router();
router.post("/login", login);
router.post("/create-admin", createUser);
export default router;
