import {
  createHash,
  randomBytes,
  randomUUID,
} from "crypto";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth-middleware";
import { hashPassword, verifyPassword } from "../services/password.service";

const resetMailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

type AuthUser = {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string | null;
  role: string;
  status: string;
};

function toAuthUser(user: AuthUser) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    fullName: user.fullName,
    role: user.role,
    status: user.status,
  };
}

function createAccessToken(user: AuthUser, authProvider: "password" | "google") {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      role: user.role,
      authProvider,
    },
    jwtSecret,
    {
      algorithm: "HS256",
      expiresIn: "7d",
    },
  );
}

function normalizeEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function isValidPassword(password: string) {
  return password.length >= 8;
}

export async function registerCustomer(req: Request, res: Response) {
  try {
    const email = normalizeEmail(req.body.email);
    const fullName =
      typeof req.body.fullName === "string" ? req.body.fullName.trim() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";
    const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: "Valid email is required." });
    }

    if (!fullName) {
      return res.status(400).json({ success: false, error: "Full name is required." });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 8 characters.",
      });
    }

    if (!otp) {
      return res.status(400).json({ success: false, error: "Email verification code is required." });
    }

    const [existingUser, otpRecord] = await Promise.all([
      prisma.user.findUnique({ where: { email } }),
      prisma.otpVerification.findUnique({ where: { email } }),
    ]);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: "An account with this email already exists.",
      });
    }

    if (!otpRecord || otpRecord.expiresAt <= new Date() || otpRecord.otp !== otp) {
      return res.status(400).json({
        success: false,
        error: "The verification code is invalid or expired.",
      });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          id: randomUUID(),
          email,
          fullName,
          password: passwordHash,
          role: "CUSTOMER",
          status: "ACTIVE",
        },
        select: {
          id: true,
          email: true,
          phone: true,
          fullName: true,
          role: true,
          status: true,
        },
      });

      await tx.otpVerification.delete({ where: { email } });
      return createdUser;
    });

    const authUser = toAuthUser(user);
    return res.status(201).json({
      success: true,
      token: createAccessToken(authUser, "password"),
      user: authUser,
    });
  } catch (error: unknown) {
    console.error("Customer Registration Error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        error: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      error: "Unable to create the account.",
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const email = normalizeEmail(req.body.email);
    const phone = typeof req.body.phone === "string" ? req.body.phone.trim() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if ((!email && !phone) || !password) {
      return res.status(400).json({
        success: false,
        error: "Email or phone and password are required.",
      });
    }

    const user = email
      ? await prisma.user.findUnique({ where: { email } })
      : await prisma.user.findUnique({ where: { phone } });

    if (!user?.password || !(await verifyPassword(password, user.password))) {
      return res.status(401).json({
        success: false,
        error: "Invalid email/phone or password.",
      });
    }

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        error: "This account is not active.",
      });
    }

    const authUser = toAuthUser(user);
    return res.status(200).json({
      success: true,
      token: createAccessToken(authUser, "password"),
      user: authUser,
    });
  } catch (error: unknown) {
    console.error("Login Error:", error);
    return res.status(500).json({
      success: false,
      error: "Unable to sign in.",
    });
  }
}

export async function requestPasswordReset(req: Request, res: Response) {
  try {
    const email = normalizeEmail(req.body.email);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: "Valid email is required." });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (user?.email) {
      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      const frontendUrl = process.env.FRONTEND_URL?.trim().replace(/\/+$/, "");

      if (!frontendUrl) {
        throw new Error("FRONTEND_URL is not configured");
      }

      await prisma.$transaction([
        prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
        prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt: new Date(Date.now() + 30 * 60 * 1000),
          },
        }),
      ]);

      const resetUrl = new URL("/reset-password", frontendUrl);
      resetUrl.searchParams.set("token", token);

      await resetMailer.sendMail({
        from: `"Aladdin B2B" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: "Reset your Aladdin B2B password",
        text: `Use this link to reset your password. It expires in 30 minutes:\n\n${resetUrl.toString()}`,
        html: `<p>Use this link to reset your password. It expires in 30 minutes:</p><p><a href="${resetUrl.toString()}">Reset password</a></p>`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "If an account exists for that email, a reset link has been sent.",
    });
  } catch (error: unknown) {
    console.error("Password Reset Request Error:", error);
    return res.status(500).json({
      success: false,
      error: "Unable to send a password reset link.",
    });
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const token = typeof req.body.token === "string" ? req.body.token : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (!token || !isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        error: "A valid reset token and password of at least 8 characters are required.",
      });
    }

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const resetRecord = await prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        expiresAt: { gt: new Date() },
      },
      select: { id: true, userId: true },
    });

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        error: "The password reset link is invalid or expired.",
      });
    }

    const passwordHash = await hashPassword(password);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { password: passwordHash },
      }),
      prisma.passwordResetToken.deleteMany({
        where: { userId: resetRecord.userId },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error: unknown) {
    console.error("Password Reset Error:", error);
    return res.status(500).json({
      success: false,
      error: "Unable to update the password.",
    });
  }
}

export async function changePassword(req: AuthRequest, res: Response) {
  try {
    const currentPassword =
      typeof req.body.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword =
      typeof req.body.newPassword === "string" ? req.body.newPassword : "";

    if (!req.user?.id || !currentPassword || !isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        error: "Current password and a new password of at least 8 characters are required.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, password: true },
    });

    if (!user?.password || !(await verifyPassword(currentPassword, user.password))) {
      return res.status(401).json({
        success: false,
        error: "Current password is incorrect.",
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { password: await hashPassword(newPassword) },
    });

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error: unknown) {
    console.error("Change Password Error:", error);
    return res.status(500).json({
      success: false,
      error: "Unable to change the password.",
    });
  }
}
