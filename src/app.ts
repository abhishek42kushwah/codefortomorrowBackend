import express from "express";
import authRoutes from "./routes/auth";
import categoryRoutes from "./routes/category";


export const app = express();

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/", categoryRoutes);

app.get("/health", (_req, res) => res.json({ ok: true }));
