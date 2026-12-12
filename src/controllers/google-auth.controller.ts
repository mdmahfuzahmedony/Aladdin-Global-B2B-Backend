import { randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { Request, Response } from "express";
import { google } from "googleapis";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";

export const GOOGLE_AUTH_STATE_PREFIX = "aladdin-auth:";

const STATE_COOKIE = "google_auth_state";
const ORIGIN_COOKIE = "google_auth_origin";
const GOOGLE_CALLBACK_PATH = "/api/google/callback";
const STATE_COOKIE_MAX_AGE = 10 * 60 * 1000;

function getOAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error("Google OAuth environment variables are not configured");
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

function getFrontendUrl() {
  const frontendUrl =
    process.env.FRONTEND_URL?.trim().replace(/\/+$/, "") ||
    "https://aladdinglobalb2b.com";

  return frontendUrl;
}

function isAllowedFrontendOrigin(candidate: string | undefined): string | null {
  if (!candidate) return null;
  const normalized = candidate.trim().replace(/\/+$/, "");

  const envOrigins = [process.env.FRONTEND_URL, process.env.FRONTEND_URLS]
    .filter((v): v is string => Boolean(v))
    .flatMap((v) => v.split(","))
    .map((v) => v.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const staticAllowed = new Set([
    ...envOrigins,
    "https://aladdinglobalb2b.com",
    "https://www.aladdinglobalb2b.com",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ]);

  if (staticAllowed.has(normalized)) {
    return normalized;
  }

  if (/^https:\/\/[a-z0-9-]*(aladd?in|b2b|frontend)[a-z0-9-]*\.vercel\.app$/i.test(normalized)) {
    return normalized;
  }

  return null;
}

function getNamedCookie(cookieHeader: string | undefined, name: string) {
  const cookie = cookieHeader
    ?.split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${name}=`));

  if (!cookie) return undefined;

  try {
    return decodeURIComponent(cookie.slice(name.length + 1));
  } catch {
    return undefined;
  }
}

function getStateCookie(cookieHeader: string | undefined) {
  return getNamedCookie(cookieHeader, STATE_COOKIE);
}

function isMatchingState(expected: string | undefined, actual: string) {
  if (!expected) return false;

  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);

  return (
    expectedBuffer.length === actualBuffer.length &&
    timingSafeEqual(expectedBuffer, actualBuffer)
  );
}

function clearStateCookie(res: Response) {
  res.clearCookie(STATE_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: GOOGLE_CALLBACK_PATH,
  });
  res.clearCookie(ORIGIN_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: GOOGLE_CALLBACK_PATH,
  });
}

function redirectToSignIn(res: Response, error: string, frontendOrigin?: string) {
  const url = new URL("/sign-in", frontendOrigin || getFrontendUrl());
  url.searchParams.set("error", error);
  return res.redirect(url.toString());
}

export async function getGoogleAuthUrl(req: Request, res: Response) {
  try {
    const oauth2Client = getOAuthClient();
    const state = randomBytes(32).toString("hex");
    const requestedOrigin =
      typeof req.query.origin === "string"
        ? req.query.origin
        : typeof req.headers.origin === "string"
          ? req.headers.origin
          : typeof req.headers.referer === "string"
            ? (() => {
                try {
                  return new URL(req.headers.referer).origin;
                } catch {
                  return undefined;
                }
              })()
            : undefined;
    const validOrigin = isAllowedFrontendOrigin(requestedOrigin);

    res.cookie(STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: STATE_COOKIE_MAX_AGE,
      path: GOOGLE_CALLBACK_PATH,
    });

    if (validOrigin) {
      res.cookie(ORIGIN_COOKIE, validOrigin, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: STATE_COOKIE_MAX_AGE,
        path: GOOGLE_CALLBACK_PATH,
      });
    }

    const authorizationUrl = oauth2Client.generateAuthUrl({
      access_type: "online",
      prompt: "select_account",
      scope: ["openid", "email", "profile"],
      state: `${GOOGLE_AUTH_STATE_PREFIX}${state}`,
    });

    return res.redirect(authorizationUrl);
  } catch (error: unknown) {
    console.error("Google OAuth URL Error:", error);
    return res.status(500).send("Unable to start Google sign-in.");
  }
}

export async function googleAuthCallback(req: Request, res: Response) {
  const state = typeof req.query.state === "string" ? req.query.state : "";
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const providerError =
    typeof req.query.error === "string" ? req.query.error : "";
  const cookieOrigin = isAllowedFrontendOrigin(
    getNamedCookie(req.headers.cookie, ORIGIN_COOKIE),
  );
  const frontendOrigin = cookieOrigin || getFrontendUrl();

  clearStateCookie(res);

  try {
    if (!state.startsWith(GOOGLE_AUTH_STATE_PREFIX)) {
      return redirectToSignIn(res, "invalid-oauth-state", frontendOrigin);
    }

    const stateFromCookie = getStateCookie(req.headers.cookie);
    const stateFromQuery = state.slice(GOOGLE_AUTH_STATE_PREFIX.length);

    if (!isMatchingState(stateFromCookie, stateFromQuery)) {
      return redirectToSignIn(res, "invalid-oauth-state", frontendOrigin);
    }

    if (providerError || !code) {
      return redirectToSignIn(res, "google-auth-cancelled", frontendOrigin);
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const oauth2Client = getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const { data: googleUser } = await oauth2.userinfo.get();
    const email = googleUser.email?.trim().toLowerCase();

    if (!email || googleUser.verified_email !== true) {
      return redirectToSignIn(res, "google-email-not-verified", frontendOrigin);
    }

    const fullName = googleUser.name?.trim();
    const user = await prisma.user.upsert({
      where: { email },
      update: fullName ? { fullName } : {},
      create: {
        id: randomUUID(),
        email,
        fullName: fullName || null,
        role: "CUSTOMER",
      },
    });

    if (user.status !== "ACTIVE") {
      return redirectToSignIn(res, "account-not-active", frontendOrigin);
    }

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        authProvider: "google",
      },
      jwtSecret,
      {
        algorithm: "HS256",
        expiresIn: "7d",
      },
    );
    const callbackUrl = new URL("/auth/callback", frontendOrigin);
    callbackUrl.searchParams.set("token", token);

    return res.redirect(callbackUrl.toString());
  } catch (error: unknown) {
    console.error("Google OAuth Callback Error:", error);

    try {
      return redirectToSignIn(res, "google-auth-failed", frontendOrigin);
    } catch (redirectError: unknown) {
      console.error("Google OAuth Error Redirect Failed:", redirectError);
      return res.status(500).send("Google sign-in failed.");
    }
  }
}
