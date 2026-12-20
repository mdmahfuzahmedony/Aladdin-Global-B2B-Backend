import { Router } from "express";
import {
  startOrGetConversation,
  getConversations,
  sendMessage,
  getMessagesByConversation,
  markConversationAsRead,
  sendAdminWarning,
} from "../controllers/chat.controller";
import { requireAuth, requireRole } from "../middleware/auth-middleware";

const router = Router();

// All chat endpoints require authentication
router.use(requireAuth);

// Initialize or retrieve a conversation
router.post("/start-or-get", startOrGetConversation);

// Fetch conversations (scoped automatically by authenticated user role)
router.get("/conversations", getConversations);

// Send message (auto-creates conversation if needed)
router.post("/messages", sendMessage);

// Get messages for a conversation
router.get("/conversations/:conversationId/messages", getMessagesByConversation);

// Mark messages in a conversation as read
router.post("/conversations/:conversationId/read", markConversationAsRead);

// Admin warning (admin/manager only)
router.post(
  "/admin-warning",
  requireRole("SUPER_ADMIN", "MANAGER", "ADMIN"),
  sendAdminWarning
);

export default router;
