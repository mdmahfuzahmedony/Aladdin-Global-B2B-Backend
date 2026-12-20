import { Response } from "express";
import { ChatConversationType, ChatSenderRole } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth-middleware";
import { inspectAndSanitizeMessage } from "../utils/chatSecurity";
import { createNotification, notifyAdmins } from "../services/notification-service";

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN", "MANAGER"]);
const VALID_CONV_TYPES = new Set<string>([
  "CUSTOMER_VENDOR",
  "CUSTOMER_ADMIN_COMPLAINT",
  "VENDOR_ADMIN",
]);

function isAdminUser(role?: string): boolean {
  return Boolean(role && ADMIN_ROLES.has(role.toUpperCase()));
}

function getEffectiveChatRole(userRole: string): ChatSenderRole {
  const upper = userRole.toUpperCase();
  if (ADMIN_ROLES.has(upper)) return "ADMIN";
  if (upper === "VENDOR" || upper === "SELLER") return "VENDOR";
  return "CUSTOMER";
}

function sanitizeConversationForRole(conv: any, isAdmin: boolean) {
  if (isAdmin) return conv;
  return {
    ...conv,
    messages: Array.isArray(conv.messages)
      ? conv.messages.map((m: any) => ({
          ...m,
          rawText: undefined,
        }))
      : [],
  };
}

async function findVendorForUser(userId: string) {
  return prisma.vendor.findUnique({
    where: { userId },
    select: {
      id: true,
      userId: true,
      storeName: true,
    },
  });
}

async function resolveVendorFromProductOrInput(params: {
  productId?: string | null;
  productSku?: string | null;
  vendorId?: string | null;
  vendorName?: string | null;
}) {
  let vendorId = params.vendorId ? String(params.vendorId).trim() : null;
  let vendorName = params.vendorName ? String(params.vendorName).trim() : null;
  let productTitle: string | null = null;
  let productSku = params.productSku ? String(params.productSku).trim() : null;
  let productImage: string | null = null;

  if (params.productId || productSku) {
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          ...(params.productId ? [{ id: String(params.productId).trim() }] : []),
          ...(productSku ? [{ sku: productSku }] : []),
        ],
      },
      select: {
        id: true,
        title: true,
        sku: true,
        images: true,
        vendorId: true,
        vendor: {
          select: {
            id: true,
            userId: true,
            storeName: true,
          },
        },
      },
    });

    if (product) {
      productTitle = product.title;
      productSku = product.sku;
      productImage = product.images?.[0] ?? null;
      if (product.vendor) {
        vendorId = product.vendor.id;
        vendorName = product.vendor.storeName;
      } else if (product.vendorId) {
        vendorId = product.vendorId;
      }
    }
  }

  // If vendorId was passed without vendorName (or might be a userId), normalize it
  if (vendorId && (!vendorName || vendorName === "ভেন্ডর" || vendorName === "সেলার")) {
    const vendor = await prisma.vendor.findFirst({
      where: {
        OR: [{ id: vendorId }, { userId: vendorId }],
      },
      select: {
        id: true,
        storeName: true,
      },
    });
    if (vendor) {
      vendorId = vendor.id;
      vendorName = vendor.storeName;
    }
  }

  return {
    vendorId,
    vendorName: vendorName || "ভেন্ডর",
    productTitle,
    productSku,
    productImage,
  };
}

function canUserAccessConversation(
  conv: {
    customerId: string | null;
    vendorId: string | null;
    vendorName: string;
  },
  user: { id: string; role: string },
  vendorProfile: { id: string; userId: string; storeName: string } | null
): boolean {
  if (isAdminUser(user.role)) return true;
  if (conv.customerId && conv.customerId === user.id) return true;
  if (vendorProfile) {
    if (
      conv.vendorId &&
      (conv.vendorId === vendorProfile.id || conv.vendorId === vendorProfile.userId)
    ) {
      return true;
    }
    if (
      vendorProfile.storeName &&
      conv.vendorName &&
      conv.vendorName.trim().toLowerCase() === vendorProfile.storeName.trim().toLowerCase()
    ) {
      return true;
    }
  }
  return false;
}

async function resolveVendorUserId(vendorIdOrUserId?: string | null, vendorName?: string | null) {
  if (vendorIdOrUserId) {
    const vendor = await prisma.vendor.findFirst({
      where: {
        OR: [{ id: vendorIdOrUserId }, { userId: vendorIdOrUserId }],
      },
      select: { userId: true },
    });
    if (vendor?.userId) return vendor.userId;
  }

  if (vendorName && vendorName.trim()) {
    const vendor = await prisma.vendor.findFirst({
      where: {
        storeName: { equals: vendorName.trim(), mode: "insensitive" },
      },
      select: { userId: true },
    });
    if (vendor?.userId) return vendor.userId;
  }

  return null;
}

// 1. Start or Get an Existing Conversation
export const startOrGetConversation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const {
      type = "CUSTOMER_VENDOR",
      customerName,
      vendorId,
      vendorName,
      productId,
      productTitle,
      productSku,
      productPrice,
      productImage,
    } = req.body;

    const convType = (
      VALID_CONV_TYPES.has(String(type)) ? String(type) : "CUSTOMER_VENDOR"
    ) as ChatConversationType;

    const resolvedCustomerId = req.user.id;
    const resolvedCustomerName =
      String(customerName || "").trim() ||
      req.user.fullName ||
      req.user.email?.split("@")[0] ||
      "Customer";

    const resolved = await resolveVendorFromProductOrInput({
      productId,
      productSku,
      vendorId,
      vendorName,
    });

    const finalVendorName =
      convType === "CUSTOMER_ADMIN_COMPLAINT" && !resolved.vendorName
        ? "Aladdin Admin Support"
        : resolved.vendorName || "ভেন্ডর";

    const whereClause: any = {
      type: convType,
      customerId: resolvedCustomerId,
    };

    if (productId) {
      whereClause.productId = String(productId).trim();
    } else if (resolved.productSku) {
      whereClause.productSku = resolved.productSku;
    } else if (convType === "CUSTOMER_VENDOR") {
      if (resolved.vendorId) {
        whereClause.vendorId = resolved.vendorId;
      } else {
        whereClause.vendorName = finalVendorName;
      }
    }

    let conversation = await prisma.chatConversation.findFirst({
      where: whereClause,
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!conversation) {
      conversation = await prisma.chatConversation.create({
        data: {
          type: convType,
          customerId: resolvedCustomerId,
          customerName: resolvedCustomerName,
          vendorId: resolved.vendorId,
          vendorName: finalVendorName,
          productId: productId ? String(productId).trim() : null,
          productTitle: String(productTitle || resolved.productTitle || "").trim() || null,
          productSku: resolved.productSku || null,
          productPrice: productPrice !== undefined && productPrice !== null ? String(productPrice) : null,
          productImage: String(productImage || resolved.productImage || "").trim() || null,
        },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      });
    }

    const adminFlag = isAdminUser(req.user.role);
    return res.status(200).json({
      success: true,
      data: sanitizeConversationForRole(conversation, adminFlag),
    });
  } catch (error: any) {
    console.error("Error in startOrGetConversation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to initialize conversation",
      error: error.message,
    });
  }
};

// 2. Fetch Conversations based on Authenticated User Role (Customer / Vendor / Admin)
export const getConversations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const requestedRole = String(req.query.role || "").toUpperCase();
    const filter = String(req.query.filter || "").toUpperCase();
    const userIsAdmin = isAdminUser(req.user.role);
    const vendorProfile = await findVendorForUser(req.user.id);

    const whereClause: any = {};

    if (userIsAdmin && requestedRole !== "CUSTOMER" && requestedRole !== "VENDOR") {
      // Admin audit view: sees ALL conversations
      if (filter === "SUSPICIOUS") {
        whereClause.hasSuspiciousActivity = true;
      } else if (filter === "COMPLAINT") {
        whereClause.type = "CUSTOMER_ADMIN_COMPLAINT";
      } else if (filter === "VENDOR") {
        whereClause.type = "CUSTOMER_VENDOR";
      }
    } else if (
      vendorProfile &&
      (requestedRole === "VENDOR" ||
        (!requestedRole && getEffectiveChatRole(req.user.role) === "VENDOR"))
    ) {
      const orConditions: any[] = [
        { vendorId: vendorProfile.id },
        { vendorId: vendorProfile.userId },
      ];
      if (vendorProfile.storeName?.trim()) {
        orConditions.push({
          vendorName: {
            equals: vendorProfile.storeName.trim(),
            mode: "insensitive",
          },
        });
      }
      whereClause.OR = orConditions;
    } else {
      // Customer view (scoped strictly to the logged-in user)
      whereClause.customerId = req.user.id;
    }

    const conversations = await prisma.chatConversation.findMany({
      where: whereClause,
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: {
        lastMessageAt: "desc",
      },
    });

    const data = conversations.map((conv) =>
      sanitizeConversationForRole(conv, userIsAdmin)
    );

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Error in getConversations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversations",
      error: error.message,
    });
  }
};

// 3. Send a Message with Security Inspection (auto-creates conversation if needed)
export const sendMessage = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const {
      conversationId,
      messageId,
      senderRole,
      senderName,
      text,
      isComplaint = false,
      type,
      productId,
      productTitle,
      productSku,
      productPrice,
      productImage,
      vendorId,
      vendorName,
      customerName,
    } = req.body;

    const cleanInputText = String(text || "").trim();
    if (!cleanInputText) {
      return res.status(400).json({
        success: false,
        message: "Message text is required",
      });
    }

    const userIsAdmin = isAdminUser(req.user.role);
    const vendorProfile = await findVendorForUser(req.user.id);
    const requestedSenderRole = String(senderRole || "").toUpperCase();

    const desiredConvType: ChatConversationType = (
      type && VALID_CONV_TYPES.has(String(type))
        ? String(type)
        : isComplaint
        ? "CUSTOMER_ADMIN_COMPLAINT"
        : "CUSTOMER_VENDOR"
    ) as ChatConversationType;

    // 1. Find existing conversation (by ID first, then by customer + product/type)
    let conversation = conversationId
      ? await prisma.chatConversation.findUnique({
          where: { id: String(conversationId) },
        })
      : null;

    // Derive senderRole strictly from verified JWT + DB relationship (never trust client body)
    let finalSenderRole: ChatSenderRole = getEffectiveChatRole(req.user.role);

    if (conversation) {
      // Verify access rights to this conversation
      if (!canUserAccessConversation(conversation, req.user, vendorProfile)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to send messages in this conversation",
        });
      }

      const isConversationCustomer = Boolean(
        conversation.customerId && conversation.customerId === req.user.id
      );
      const isConversationVendor = Boolean(
        vendorProfile &&
          ((conversation.vendorId &&
            (conversation.vendorId === vendorProfile.id ||
              conversation.vendorId === vendorProfile.userId)) ||
            (vendorProfile.storeName &&
              conversation.vendorName &&
              conversation.vendorName.trim().toLowerCase() ===
                vendorProfile.storeName.trim().toLowerCase()))
      );

      if (userIsAdmin) {
        finalSenderRole =
          isConversationCustomer && requestedSenderRole === "CUSTOMER"
            ? "CUSTOMER"
            : "ADMIN";
      } else if (isConversationVendor) {
        finalSenderRole = "VENDOR";
      } else {
        finalSenderRole = "CUSTOMER";
      }
    } else {
      // Auto-start a new conversation for the authenticated customer
      const resolved = await resolveVendorFromProductOrInput({
        productId,
        productSku,
        vendorId,
        vendorName,
      });

      const whereLookup: any = {
        type: desiredConvType,
        customerId: req.user.id,
      };
      if (productId) {
        whereLookup.productId = String(productId).trim();
      } else if (resolved.productSku) {
        whereLookup.productSku = resolved.productSku;
      } else if (desiredConvType === "CUSTOMER_VENDOR" && resolved.vendorId) {
        whereLookup.vendorId = resolved.vendorId;
      }

      if (productId || resolved.productSku || resolved.vendorId || desiredConvType === "CUSTOMER_ADMIN_COMPLAINT") {
        conversation = await prisma.chatConversation.findFirst({
          where: whereLookup,
        });
      }

      if (!conversation) {
        const finalVendorName =
          desiredConvType === "CUSTOMER_ADMIN_COMPLAINT" && !resolved.vendorName
            ? "Aladdin Admin Support"
            : resolved.vendorName || "ভেন্ডর";

        const initialCustomerName =
          String(customerName || "").trim() ||
          String(senderName || "").trim() ||
          req.user.fullName ||
          req.user.email?.split("@")[0] ||
          "Customer";

        conversation = await prisma.chatConversation.create({
          data: {
            ...(conversationId && String(conversationId).length > 20
              ? { id: String(conversationId) }
              : {}),
            type: desiredConvType,
            customerId: req.user.id,
            customerName: initialCustomerName,
            vendorId: resolved.vendorId,
            vendorName: finalVendorName,
            productId: productId ? String(productId).trim() : null,
            productTitle: String(productTitle || resolved.productTitle || "").trim() || null,
            productSku: resolved.productSku || null,
            productPrice:
              productPrice !== undefined && productPrice !== null
                ? String(productPrice)
                : null,
            productImage: String(productImage || resolved.productImage || "").trim() || null,
          },
        });
      }

      finalSenderRole =
        userIsAdmin && requestedSenderRole === "ADMIN" ? "ADMIN" : "CUSTOMER";
    }

    const finalSenderName =
      String(senderName || "").trim() ||
      (finalSenderRole === "VENDOR" && vendorProfile?.storeName) ||
      (finalSenderRole === "ADMIN" ? "Aladdin Official Admin" : "") ||
      req.user.fullName ||
      req.user.email?.split("@")[0] ||
      "User";

    // 2. Inspect and sanitize message text
    const inspection = inspectAndSanitizeMessage(cleanInputText);

    // 3. Create the message in DB (idempotent check if messageId provided)
    let message = messageId
      ? await prisma.chatMessage.findUnique({ where: { id: String(messageId) } })
      : null;

    if (message && message.conversationId !== conversation.id) {
      return res.status(409).json({
        success: false,
        message: "Message ID already exists in another conversation",
      });
    }

    if (!message) {
      message = await prisma.chatMessage.create({
        data: {
          ...(messageId && String(messageId).length > 20 ? { id: String(messageId) } : {}),
          conversationId: conversation.id,
          senderId: req.user.id,
          senderRole: finalSenderRole,
          senderName: finalSenderName,
          text: inspection.cleanText,
          rawText: inspection.rawText || null,
          hasSensitiveData: inspection.hasSensitiveData,
          isSuspicious: inspection.isSuspicious,
          suspiciousReasons: inspection.suspiciousReasons,
          isComplaint: Boolean(isComplaint || conversation.type === "CUSTOMER_ADMIN_COMPLAINT"),
          isRead: false,
        },
      });
    }

    // 4. Update conversation timestamp & suspicious flag
    const updatedConv = await prisma.chatConversation.update({
      where: { id: conversation.id },
      data: {
        lastMessageAt: new Date(),
        ...(inspection.isSuspicious ? { hasSuspiciousActivity: true } : {}),
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    // 5. Create notifications for recipients (non-blocking)
    try {
      const preview = inspection.cleanText.slice(0, 150);
      if (finalSenderRole === "VENDOR" && updatedConv.customerId) {
        await createNotification({
          userId: updatedConv.customerId,
          type: "CHAT_MESSAGE",
          title: `${finalSenderName || "ভেন্ডর"} থেকে নতুন মেসেজ`,
          message: preview,
          entityId: updatedConv.id,
          entityType: "CHAT_CONVERSATION",
        });
      } else if (finalSenderRole === "CUSTOMER") {
        if (updatedConv.type === "CUSTOMER_ADMIN_COMPLAINT") {
          await notifyAdmins({
            type: "CHAT_COMPLAINT",
            title: `${finalSenderName} একটি অভিযোগ পাঠিয়েছেন`,
            message: preview,
            entityId: updatedConv.id,
            entityType: "CHAT_CONVERSATION",
          });
        } else {
          const vendorUserId = await resolveVendorUserId(
            updatedConv.vendorId,
            updatedConv.vendorName
          );
          if (vendorUserId) {
            await createNotification({
              userId: vendorUserId,
              type: "CHAT_MESSAGE",
              title: `${finalSenderName} থেকে নতুন ইনকোয়ারি`,
              message: preview,
              entityId: updatedConv.id,
              entityType: "CHAT_CONVERSATION",
            });
          }
        }
      } else if (finalSenderRole === "ADMIN") {
        if (updatedConv.customerId) {
          await createNotification({
            userId: updatedConv.customerId,
            type: "CHAT_ADMIN_MESSAGE",
            title: "Aladdin সাপোর্ট থেকে নতুন বার্তা",
            message: preview,
            entityId: updatedConv.id,
            entityType: "CHAT_CONVERSATION",
          });
        }
        const vendorUserId = await resolveVendorUserId(
          updatedConv.vendorId,
          updatedConv.vendorName
        );
        if (vendorUserId && updatedConv.type !== "CUSTOMER_ADMIN_COMPLAINT") {
          await createNotification({
            userId: vendorUserId,
            type: "CHAT_ADMIN_NOTICE",
            title: "Aladdin অ্যাডমিন থেকে অফিশিয়াল নোটিশ",
            message: preview,
            entityId: updatedConv.id,
            entityType: "CHAT_CONVERSATION",
          });
        }
      }

      if (inspection.isSuspicious) {
        await notifyAdmins({
          type: "CHAT_SUSPICIOUS",
          title: `সন্দেহজনক চ্যাট ফ্ল্যাগ: ${updatedConv.customerName} ↔ ${updatedConv.vendorName}`,
          message: inspection.suspiciousReasons.join(", ").slice(0, 150) || preview,
          entityId: updatedConv.id,
          entityType: "CHAT_CONVERSATION",
        });
      }
    } catch (notifErr) {
      console.warn("Chat notification warning:", notifErr);
    }

    return res.status(201).json({
      success: true,
      data: userIsAdmin ? message : { ...message, rawText: undefined },
      conversation: sanitizeConversationForRole(updatedConv, userIsAdmin),
    });
  } catch (error: any) {
    console.error("Error in sendMessage:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send message",
      error: error.message,
    });
  }
};

// 4. Get Messages for a specific conversation
export const getMessagesByConversation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const conversationId = String(req.params.conversationId || "");
    const conversation = await prisma.chatConversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }

    const vendorProfile = await findVendorForUser(req.user.id);
    if (!canUserAccessConversation(conversation, req.user, vendorProfile)) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const messages = await prisma.chatMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
    });

    const userIsAdmin = isAdminUser(req.user.role);
    return res.status(200).json({
      success: true,
      data: userIsAdmin
        ? messages
        : messages.map((m) => ({ ...m, rawText: undefined })),
    });
  } catch (error: any) {
    console.error("Error in getMessagesByConversation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
      error: error.message,
    });
  }
};

// 5. Mark messages as read in a conversation
export const markConversationAsRead = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const conversationId = String(req.params.conversationId || "");
    const conversation = await prisma.chatConversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }

    const vendorProfile = await findVendorForUser(req.user.id);
    if (!canUserAccessConversation(conversation, req.user, vendorProfile)) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const requestedRole = String(req.body?.role || "").toUpperCase();
    const myRole: ChatSenderRole =
      isAdminUser(req.user.role) && requestedRole !== "CUSTOMER" && requestedRole !== "VENDOR"
        ? "ADMIN"
        : vendorProfile && requestedRole === "VENDOR"
        ? "VENDOR"
        : "CUSTOMER";

    await prisma.chatMessage.updateMany({
      where: {
        conversationId,
        senderRole: { not: myRole },
        isRead: false,
      },
      data: { isRead: true },
    });

    return res.status(200).json({ success: true });
  } catch (error: any) {
    console.error("Error in markConversationAsRead:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to mark conversation as read",
      error: error.message,
    });
  }
};

// 6. Send Admin Official Warning
export const sendAdminWarning = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const { conversationId, warningText } = req.body;

    if (!conversationId || !warningText) {
      return res.status(400).json({
        success: false,
        message: "conversationId and warningText are required",
      });
    }

    const existingConv = await prisma.chatConversation.findUnique({
      where: { id: String(conversationId) },
    });

    if (!existingConv) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const message = await prisma.chatMessage.create({
      data: {
        conversationId: existingConv.id,
        senderId: req.user.id,
        senderRole: "ADMIN",
        senderName: "Aladdin Security Team",
        text: `⚠️ [অফিসিয়াল সতর্কবার্তা]: ${warningText}`,
        hasSensitiveData: false,
        isSuspicious: false,
      },
    });

    await prisma.chatConversation.update({
      where: { id: existingConv.id },
      data: {
        lastMessageAt: new Date(),
        hasSuspiciousActivity: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error: any) {
    console.error("Error in sendAdminWarning:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to issue warning",
      error: error.message,
    });
  }
};
