-- CreateEnum
DO $$
BEGIN
    CREATE TYPE "ChatConversationType" AS ENUM ('CUSTOMER_VENDOR', 'CUSTOMER_ADMIN_COMPLAINT', 'VENDOR_ADMIN');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- CreateEnum
DO $$
BEGIN
    CREATE TYPE "ChatSenderRole" AS ENUM ('CUSTOMER', 'VENDOR', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "chat_conversations" (
    "id" TEXT NOT NULL,
    "type" "ChatConversationType" NOT NULL DEFAULT 'CUSTOMER_VENDOR',
    "customerId" TEXT,
    "customerName" TEXT NOT NULL,
    "vendorId" TEXT,
    "vendorName" TEXT NOT NULL,
    "productId" TEXT,
    "productTitle" TEXT,
    "productSku" TEXT,
    "productPrice" TEXT,
    "productImage" TEXT,
    "hasSuspiciousActivity" BOOLEAN NOT NULL DEFAULT false,
    "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "chat_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT,
    "senderRole" "ChatSenderRole" NOT NULL,
    "senderName" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "rawText" TEXT,
    "hasSensitiveData" BOOLEAN NOT NULL DEFAULT false,
    "isSuspicious" BOOLEAN NOT NULL DEFAULT false,
    "suspiciousReasons" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isComplaint" BOOLEAN NOT NULL DEFAULT false,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
DO $$
BEGIN
    ALTER TABLE "chat_messages"
        ADD CONSTRAINT "chat_messages_conversationId_fkey"
        FOREIGN KEY ("conversationId") REFERENCES "chat_conversations"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "chat_conversations_customerId_idx" ON "chat_conversations"("customerId");
CREATE INDEX IF NOT EXISTS "chat_conversations_vendorId_idx" ON "chat_conversations"("vendorId");
CREATE INDEX IF NOT EXISTS "chat_conversations_lastMessageAt_idx" ON "chat_conversations"("lastMessageAt");
CREATE INDEX IF NOT EXISTS "chat_messages_conversationId_createdAt_idx" ON "chat_messages"("conversationId", "createdAt");
