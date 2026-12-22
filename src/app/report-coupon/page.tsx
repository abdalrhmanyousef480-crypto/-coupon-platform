import Link from "next/link";
import { StaticPage } from "@/components/public/StaticPage";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

const REPORT_EMAIL = "abdalrhmanyousef480@gmail.com";
const MAILTO = `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent("بلاغ كود خصم لا يعمل")}`;

export const metadata: Metadata = buildMetadata({
  title: "الإبلاغ عن كود خصم لا يعمل — كوبون نور",
  description: "كود الخصم لا يعمل معك؟ أرسل لنا اسم المتجر والكود ورسالة الخطأ لنراجعه ونحدّث الصفحة أو نزيل الكود إذا انتهى.",
  path: "/report-coupon",
  locale: "ar",
});

export default function ReportCouponPage() {
  return (
    <StaticPage title="الإبلاغ عن كود خصم لا يعمل">
      <p className="text-ink-muted leading-relaxed mb-4">
        إذا جرّبت كودًا من كوبون نور ولم يعمل رغم استيفائك لشروطه، أرسل لنا بلاغًا. نراجع الكود في المتجر، ثم نحدّث الصفحة أو نزيل الكود إذا انتهى.
      </p>
      <h2 className="text-lg mt-6 mb-2">ما الذي نحتاجه في البلاغ؟</h2>
      <p className="text-ink-muted leading-relaxed mb-4">
        اسم المتجر، والكود كما كتبته، ورابط صفحة الكود في كوبون نور، ورسالة الخطأ التي ظهرت لك أو لقطة شاشة لها، وهل جرّبت في التطبيق أم في الموقع. وإن كان الطلب لأول مرة أو من حساب قديم فاذكر ذلك لأن بعض الأكواد مخصصة للعملاء الجدد.
      </p>
      <h2 className="text-lg mt-6 mb-2">كيف ترسل البلاغ؟</h2>
      <p className="text-ink-muted leading-relaxed mb-4">
        أرسل رسالة إلى{" "}
        <a href={MAILTO} className="font-semibold text-accent underline-offset-2 hover:underline" dir="ltr">{REPORT_EMAIL}</a>
        ، أو استخدم{" "}
        <Link href="/contact" className="font-semibold text-accent underline-offset-2 hover:underline">نموذج التواصل</Link>
        . لا ترسل رقم بطاقتك أو كلمة المرور أو أي بيانات دفع أو رموز تحقق.
      </p>
      <h2 className="text-lg mt-6 mb-2">قبل أن ترسل البلاغ</h2>
      <p className="text-ink-muted leading-relaxed mb-4">
        تأكد من كتابة الكود دون مسافات، ومن أن المنتجات في سلتك مشمولة بالعرض وأن الحد الأدنى للطلب مستوفى. هذه أكثر أسباب رفض الأكواد شيوعًا. اطلع على{" "}
        <Link href="/blog/why-discount-code-not-working-saudi" className="font-semibold text-accent underline-offset-2 hover:underline">دليل لماذا لا يعمل كود الخصم</Link>
        {" "}و{" "}
        <Link href="/existing-customers-codes" className="font-semibold text-accent underline-offset-2 hover:underline">صفحة أكواد العملاء الحاليين</Link>
        {" "}و{" "}
        <Link href="/coupon-verification-policy" className="font-semibold text-accent underline-offset-2 hover:underline">سياسة التحقق من الكوبونات</Link>.
      </p>
      <h2 className="text-lg mt-6 mb-2">ماذا نفعل بعد البلاغ؟</h2>
      <p className="text-ink-muted leading-relaxed">
        نختبر الكود على موقع المتجر. إن كان منتهيًا نزيله، وإن تغيّرت شروطه نعدّل الصفحة. قد تختلف نتيجة الكود من عميل لآخر بحسب شروط المتجر، ولا يمكننا ضمان قبوله في كل طلب.
      </p>
    </StaticPage>
  );
}
