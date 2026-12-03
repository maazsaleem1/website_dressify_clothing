export const getDefaultSize = (product) => {
  if (product?.sizeOptions?.length) {
    const available = product.sizeOptions.find(
      (o) => o.available && !o.disabled
    );
    return available?.size || product.sizeOptions[0]?.size || "One Size";
  }
  if (!product?.variants?.length) return "One Size";
  const withStock = product.variants.find((v) => (v.quantity || 0) > 0);
  return (withStock || product.variants[0]).size || "One Size";
};

export const getUnitPrice = (product) => {
  if (!product) return 0;
  if (product.unitPrice != null) return parseFloat(product.unitPrice) || 0;
  if (product.priceAfter != null) return parseFloat(product.priceAfter) || 0;
  if (product.onlinePrice != null) return parseFloat(product.onlinePrice) || 0;
  const price = parseFloat(product.price) || 0;
  const discount = parseFloat(product.discount) || 0;
  return price - (price * discount) / 100;
};
