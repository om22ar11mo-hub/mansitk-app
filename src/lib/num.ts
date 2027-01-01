/** أرقام عربية-هندية في كل الشاشات: ٠١٢٣٤٥٦٧٨٩ */
export const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const ar = (v: string | number) => String(v).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
