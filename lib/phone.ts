/** Arabic keyboards type ٠١٢ (or ۰۱۲): store every phone number in 012 form, without spaces or dashes. */
export const cleanPhone = (v: unknown) => String(v ?? "")
  .replace(/[٠-٩۰-۹]/g, (d) => String((d.charCodeAt(0) & 0xf)))
  .replace(/[\s-]/g, "");
