export function calculateDeliveryCharge(subtotal: number): number {
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new RangeError(
      "Order subtotal must be a finite non-negative amount."
    );
  }

  if (subtotal < 500) return 20;
  if (subtotal < 1000) return 25;
  return 30;
}

export function allocateDeliveryCharge(
  totalCharge: number,
  weights: number[],
): number[] {
  if (!Number.isFinite(totalCharge) || totalCharge < 0) {
    throw new RangeError(
      "Delivery charge must be a finite non-negative amount."
    );
  }

  if (weights.some((weight) => !Number.isFinite(weight) || weight < 0)) {
    throw new RangeError(
      "Delivery charge weights must be finite non-negative amounts."
    );
  }

  if (weights.length === 0) {
    return [];
  }

  const totalCents = Math.round(totalCharge * 100);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  if (totalWeight === 0) {
    return weights.map((_, index) =>
      index === 0 ? totalCents / 100 : 0
    );
  }

  let allocatedCents = 0;
  return weights.map((weight, index) => {
    const cents =
      index === weights.length - 1
        ? totalCents - allocatedCents
        : Math.floor((totalCents * weight) / totalWeight);
    allocatedCents += cents;
    return cents / 100;
  });
}