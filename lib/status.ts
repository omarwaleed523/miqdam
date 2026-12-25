export const STATUS: Record<string, [string, string]> = {
  new: ["Received", "تم الاستلام"], confirmed: ["Confirmed", "مؤكد"], shipped: ["Shipped", "تم الشحن"], delivered: ["Delivered", "تم التسليم"], cancelled: ["Cancelled", "ملغي"],
  on_delivery: ["Pay on delivery", "الدفع عند الاستلام"], to_verify: ["Checking your transfer", "جاري مراجعة التحويل"], pending: ["Waiting for payment", "في انتظار الدفع"], paid: ["Paid", "مدفوع"], failed: ["Payment failed", "فشل الدفع"],
};
