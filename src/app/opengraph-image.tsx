import { readFile } from "node:fs/promises";
import { join } from "node:path";

// صورة المشاركة الافتراضية للموقع كامل — تُستخدم لأي صفحة ما بتحدد ogImage خاص فيها
// (الرئيسية، التصنيفات، الصفحات الثابتة). «المحل بالليل»: بطاقة بيضاء تحت لمبة على
// نبيذي (قرار المالك 26 ديسمبر 2026). مرسومة جاهزة بمتصفح (خط عربي صحيح وظلال ما
// يقدر عليها Satori) ومحفوظة بـ src/assets. عند تغييرها ارفع SITE_SHARE_IMAGE_VERSION
// بـ seo.ts عشان واتساب وغيره يجيبون الجديدة.
export const alt = "كوبون نور — وفر أكثر مع أكواد الخصم";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const dynamic = "force-static";

export default async function Image() {
  const file = await readFile(join(process.cwd(), "src/assets/site-share.jpg"));
  return new Response(new Uint8Array(file), { headers: { "Content-Type": contentType } });
}
