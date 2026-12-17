ALTER TABLE "Product"
ADD COLUMN "deliveryCharge" DECIMAL(10,2) NOT NULL DEFAULT 0;

UPDATE "Product" AS product
SET "deliveryCharge" = COALESCE(
  delivery."nationwideCharge",
  CASE
    WHEN COALESCE(pricing."customerSalePrice", pricing."customerRegularPrice") >= 999 THEN 30
    WHEN COALESCE(pricing."customerSalePrice", pricing."customerRegularPrice") >= 500 THEN 25
    WHEN COALESCE(pricing."customerSalePrice", pricing."customerRegularPrice") >= 100 THEN 20
    ELSE 0
  END
)
FROM "ProductPricing" AS pricing
LEFT JOIN "ProductDelivery" AS delivery
  ON delivery."productId" = pricing."productId"
WHERE product.id = pricing."productId";
