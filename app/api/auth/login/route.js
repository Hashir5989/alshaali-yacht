import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { loginSchema } from "@/lib/validators/auth";
import {
  attachSessionCookie,
  signSessionToken,
} from "@/lib/auth/session";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  getClientIp,
  recordFailedLoginAttempt,
} from "@/lib/auth/rateLimit";
import { serializeAdminUser } from "@/lib/auth/rbac";

const GENERIC_LOGIN_ERROR = "Invalid email or password.";

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: GENERIC_LOGIN_ERROR },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const password = parsed.data.password;
    const ip = getClientIp(request);

    const rateCheck = checkLoginRateLimit(ip, email);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        email: { equals: email, mode: "insensitive" },
      },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            name: true,
            description: true,
            rolePermissions: {
              select: {
                permission: {
                  select: { key: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive || !user.role) {
      recordFailedLoginAttempt(ip, email);
      return NextResponse.json(
        { error: GENERIC_LOGIN_ERROR },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      recordFailedLoginAttempt(ip, email);
      return NextResponse.json(
        { error: GENERIC_LOGIN_ERROR },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    clearLoginAttempts(ip, email);

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            name: true,
            description: true,
            rolePermissions: {
              select: {
                permission: {
                  select: { key: true },
                },
              },
            },
          },
        },
      },
    });

    const token = await signSessionToken({
      userId: updatedUser.id,
      role: updatedUser.role.name,
    });

    const response = NextResponse.json(
      { user: serializeAdminUser(updatedUser) },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    attachSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error("Login error:", err?.message || "Unexpected error");
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
