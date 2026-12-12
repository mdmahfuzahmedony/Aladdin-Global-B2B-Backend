import { Router } from "express";

import {
  changePassword,
  login,
  registerCustomer,
  requestPasswordReset,
  resetPassword,
} from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth-middleware";

const router = Router();

router.post("/register", registerCustomer);
router.post("/login", login);
router.post("/password-reset/request", requestPasswordReset);
router.post("/password-reset/confirm", resetPassword);
router.patch("/password", requireAuth, changePassword);

export default router;
