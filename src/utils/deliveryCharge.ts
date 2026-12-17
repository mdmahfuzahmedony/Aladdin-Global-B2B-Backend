export function getProductDeliveryCharge(deliveryCharge: number): number {
  if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) {
    throw new RangeError(
      "Product delivery charge must be a finite non-negative amount."
    );
  }

  return Number(deliveryCharge.toFixed(2));
}