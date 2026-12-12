import { randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { Request, Response } from "express";
import { google } from "googleapis";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";

export const GOOGLE_AUTH_STATE_PREFIX = "aladdin-auth:";

const STATE_COOKIE = "google_auth_state";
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
  const frontendUrl = process.env.FRONTEND_URL?.trim().replace(/\/+$/, "");

  if (!frontendUrl) {
    throw new Error("FRONTEND_URL is not configured");
  }

  return frontendUrl;
}

function getStateCookie(cookieHeader: string | undefined) {
  const cookie = cookieHeader
    ?.split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${STATE_COOKIE}=`));

  if (!cookie) return undefined;

  try {
    return decodeURIComponent(cookie.slice(STATE_COOKIE.length + 1));
  } catch {
    return undefined;
  }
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
}

function redirectToSignIn(res: Response, error: string) {
  const url = new URL("/sign-in", getFrontendUrl());
  url.searchParams.set("error", error);
  return res.redirect(url.toString());
}

export async function getGoogleAuthUrl(_req: Request, res: Response) {
  try {
    const oauth2Client = getOAuthClient();
    const state = randomBytes(32).toString("hex");

    res.cookie(STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: STATE_COOKIE_MAX_AGE,
      path: GOOGLE_CALLBACK_PATH,
    });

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

  clearStateCookie(res);

  try {
    if (!state.startsWith(GOOGLE_AUTH_STATE_PREFIX)) {
      return redirectToSignIn(res, "invalid-oauth-state");
    }

    const stateFromCookie = getStateCookie(req.headers.cookie);
    const stateFromQuery = state.slice(GOOGLE_AUTH_STATE_PREFIX.length);

    if (!isMatchingState(stateFromCookie, stateFromQuery)) {
      return redirectToSignIn(res, "invalid-oauth-state");
    }

    if (providerError || !code) {
      return redirectToSignIn(res, "google-auth-cancelled");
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
      return redirectToSignIn(res, "google-email-not-verified");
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

    const token = jwt.sign({ sub: user.id }, jwtSecret, {
      algorithm: "HS256",
      expiresIn: "7d",
    });
    const callbackUrl = new URL("/auth/callback", getFrontendUrl());
    callbackUrl.searchParams.set("token", token);

    return res.redirect(callbackUrl.toString());
  } catch (error: unknown) {
    console.error("Google OAuth Callback Error:", error);

    try {
      return redirectToSignIn(res, "google-auth-failed");
    } catch (redirectError: unknown) {
      console.error("Google OAuth Error Redirect Failed:", redirectError);
      return res.status(500).send("Google sign-in failed.");
    }
  }
}
