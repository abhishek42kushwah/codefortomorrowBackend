import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: { userId: number; email: string };
}

export function authenticateJWT(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "Authorization header missing" });


  const parts = (authHeader as string).split(" ");
  if (parts.length !== 2) return res.status(401).json({ error: "Invalid authorization header" });

  const token = parts[1];
  const secret = process.env.JWT_SECRET || "secret";
  try {
    const payload = jwt.verify(token, secret) as any;
    req.user = { userId: payload.userId, email: payload.email };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
