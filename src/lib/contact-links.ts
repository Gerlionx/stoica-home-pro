/** Build a WhatsApp click-to-chat URL from a UK (or E.164) phone number. */
export function whatsappHref(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  let e164 = digits;
  if (digits.startsWith("0") && digits.length >= 10) {
    e164 = `44${digits.slice(1)}`;
  } else if (!digits.startsWith("44") && digits.length === 10) {
    e164 = `44${digits}`;
  }
  if (e164.length < 11) return null;
  return `https://wa.me/${e164}`;
}

export function telHref(raw: string): string {
  return `tel:${raw.replace(/\s/g, "")}`;
}
