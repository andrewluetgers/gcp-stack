import { compare, hash } from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb, users } from "@repo/db";
import { eq, and } from "drizzle-orm";
import { getRequest } from "@tanstack/react-start/server";

const JWT_SECRET = process.env.AUTH_SECRET || "dev-secret-change-in-production";
const JWT_EXPIRES_IN = "7d";

export interface Session {
  user: {
    id: string;
    tenantId: string;
    email: string;
    name?: string | null;
    image?: string | null;
    role: "admin" | "member" | "viewer";
  };
}

interface JWTPayload {
  sub: string;
  tenantId: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role: "admin" | "member" | "viewer";
  iat: number;
  exp: number;
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return compare(password, hashedPassword);
}

export function createToken(session: Session): string {
  return jwt.sign(
    {
      sub: session.user.id,
      tenantId: session.user.tenantId,
      email: session.user.email,
      name: session.user.name,
      image: session.user.image,
      role: session.user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function verifyToken(token: string): Session | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return {
      user: {
        id: payload.sub,
        tenantId: payload.tenantId,
        email: payload.email,
        name: payload.name,
        image: payload.image,
        role: payload.role,
      },
    };
  } catch {
    return null;
  }
}

export async function authenticateUser(
  email: string,
  password: string,
  tenantId: string
): Promise<{ session: Session; token: string } | null> {
  const db = await getDb();

  const user = await db.query.users.findFirst({
    where: and(eq(users.email, email), eq(users.tenantId, tenantId)),
  });

  if (!user || !user.passwordHash) {
    return null;
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  // Update last login
  await db
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, user.id));

  const session: Session = {
    user: {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      name: user.name,
      image: user.image,
      role: user.role as "admin" | "member" | "viewer",
    },
  };

  return {
    session,
    token: createToken(session),
  };
}

// Get session from request cookie
export function getSessionFromCookie(cookieHeader?: string): Session | null {
  if (!cookieHeader) return null;

  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((c) => {
      const [key, ...val] = c.trim().split("=");
      return [key, val.join("=")];
    })
  );

  const token = cookies["auth-token"];
  if (!token) return null;

  return verifyToken(token);
}

// Fixed UUIDs for development (these get seeded in the database)
const DEV_TENANT_ID = "00000000-0000-0000-0000-000000000001";
const DEV_USER_ID = "00000000-0000-0000-0000-000000000002";

// For server functions - get session from current request
export async function getSession(): Promise<Session | null> {
  // In development without a real request, return mock session
  if (process.env.NODE_ENV === "development" && !process.env.AUTH_SECRET) {
    return {
      user: {
        id: DEV_USER_ID,
        tenantId: DEV_TENANT_ID,
        email: "dev@example.com",
        name: "Dev User",
        image: null,
        role: "admin",
      },
    };
  }

  try {
    const request = getRequest();
    const cookieHeader = request?.headers.get("cookie") || undefined;
    return getSessionFromCookie(cookieHeader);
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<Session> {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}
