ALTER TABLE "CustomerOrder"
ADD COLUMN "deliveryDate" DATE,
ADD COLUMN "deliveryTimeSlot" TEXT;

ALTER TABLE "VendorOrder"
ADD COLUMN "deliveryDate" DATE,
ADD COLUMN "deliveryTimeSlot" TEXT;
