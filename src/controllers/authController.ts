import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";
import * as jwt from "jsonwebtoken";

const prisma = new PrismaClient();
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: false,
        message: "Email and password are required",
        statusCode: 400,
        result: null,
      });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({
        status: false,
        message: "Invalid email or password",
        statusCode: 401,
        result: null,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: false,
        message: "Invalid email or password",
        statusCode: 401,
        result: null,
      });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "8h" }
    );

    return res.status(200).json({
      status: true,
      message: "Admin login successful",
      statusCode: 200,
      result: {
        token,
        user: {
          id: user.id,
          email: user.email,
        },
      },
    });
  } catch (err) {
    console.error("Login error:", err);

    return res.status(500).json({
      status: false,
      message: "Internal server error: unable to login",
      statusCode: 500,
      result: null,
    });
  }
}

export async function createUser(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: false,
        message: "Email and password are required",
        statusCode: 400,
        result: null,
      });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(400).json({
        status: false,
        message: "User already exists with this email",
        statusCode: 400,
        result: null,
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: { email, password: hashed },
    });

    return res.status(201).json({
      status: true,
      message: "Admin created successfully",
      statusCode: 201,
      result: {
        id: newUser.id,
        email: newUser.email,
      },
    });
  } catch (err) {
    console.error("Create User Error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to create admin",
      statusCode: 500,
      result: null,
    });
  }
}
