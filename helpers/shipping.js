export const FREE_SHIPPING_MIN = 2999;
export const SHIPPING_FEE = 249;

export function getShippingFee(subtotal) {
  const n = Number(subtotal) || 0;
  return n >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
}

export function amountToFreeShipping(subtotal) {
  const n = Number(subtotal) || 0;
  if (n >= FREE_SHIPPING_MIN) return 0;
  return Math.max(0, FREE_SHIPPING_MIN - n);
}
