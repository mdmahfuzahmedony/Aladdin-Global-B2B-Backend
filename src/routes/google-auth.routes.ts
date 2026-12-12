import { NextFunction, Request, Response, Router } from "express";
import {
  getGoogleAuthUrl,
  GOOGLE_AUTH_STATE_PREFIX,
  googleAuthCallback,
} from "../controllers/google-auth.controller";

const router = Router();

router.get("/google", getGoogleAuthUrl);
router.get(
  "/google/callback",
  (req: Request, res: Response, next: NextFunction) => {
    const state = typeof req.query.state === "string" ? req.query.state : "";

    if (!state.startsWith(GOOGLE_AUTH_STATE_PREFIX)) {
      return next();
    }

    return googleAuthCallback(req, res);
  },
);

export default router;
