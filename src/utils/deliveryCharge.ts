export function calculateProductDeliveryCharge(price: number): number {
  if (!Number.isFinite(price) || price < 0) {
    throw new RangeError(
      "Product price must be a finite non-negative amount."
    );
  }

  if (price < 500) return 20;
  if (price < 1000) return 25;
  return 30;
}