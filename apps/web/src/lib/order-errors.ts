// Turns API errors from order/contact submissions into messages a shopper can act on.
const LEGAL_VERSION = /LEGAL_ACCEPTANCE|legalAcceptance\./;

export function friendlyOrderError(error: unknown, locale: "vi" | "en"): string {
  const en = locale === "en";
  const parts: string[] = [];
  if (error instanceof Error) parts.push(error.message);
  if (error && typeof error === "object") {
    const { message, errors } = error as { message?: unknown; errors?: unknown };
    if (typeof message === "string") parts.push(message);
    if (Array.isArray(errors))
      parts.push(...errors.filter((item): item is string => typeof item === "string"));
  }
  // Web and API policy versions differ: the page was opened before a policy update.
  if (parts.some((part) => LEGAL_VERSION.test(part)))
    return en
      ? "Our policies were just updated. Please reload the page (F5), tick the agreement box again and place your order."
      : "Chính sách cửa hàng vừa được cập nhật. Vui lòng tải lại trang (F5), tích lại ô đồng ý rồi đặt hàng.";
  const readable = parts.find((part) => part && part !== "Validation failed");
  return (
    readable ||
    (en ? "Failed to place order. Please try again." : "Đặt hàng thất bại. Vui lòng thử lại.")
  );
}
