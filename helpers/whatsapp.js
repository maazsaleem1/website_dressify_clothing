/** Digits only, Pakistan default: 923292176934 */
export function getWhatsAppNumber() {
  const raw = String(
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923292176934"
  ).replace(/\D/g, "");
  if (raw.startsWith("0") && raw.length === 11) {
    return `92${raw.slice(1)}`;
  }
  if (raw.length === 10 && raw.startsWith("3")) {
    return `92${raw}`;
  }
  return raw || "923292176934";
}

export function whatsAppUrl(text = "") {
  const n = getWhatsAppNumber();
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${n}${q}`;
}

export function productWhatsAppMessage({
  title,
  color,
  size,
  price,
  url,
}) {
  const lines = [
    "Hi Dressify,",
    "",
    "I want to buy this product:",
    "",
    `• Product: ${title || "Product"}`,
  ];
  if (color) lines.push(`• Colour: ${color}`);
  if (size) lines.push(`• Size: ${size}`);
  if (price) lines.push(`• Price: ${price}`);
  if (url) lines.push(`• Link: ${url}`);
  lines.push("", "Please confirm availability. Thanks.");
  return lines.join("\n");
}
