import Link from "next/link";
import { StaticPage } from "@/components/public/StaticPage";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "أكواد الخصم للعملاء الحاليين — هل تعمل مع حسابي القديم؟ — كوبون نور",
  description: "هل تعمل أكواد الخصم مع الحسابات القديمة وليس الطلب الأول فقط؟ نوضح ما جرّبناه فعليًا، وكيف تتأكد من الكود قبل الدفع، وماذا تفعل إذا رُفض.",
  path: "/existing-customers-codes",
  locale: "ar",
});

const link = "font-semibold text-accent underline-offset-2 hover:underline";

export default function ExistingCustomersCodesPage() {
  return (
    <StaticPage title="أكواد الخصم للعملاء الحاليين">
      <p className="text-ink-muted leading-relaxed mb-4">
        كثير من المتاجر تخصّص بعض الأكواد للطلب الأول فقط، فيسأل من لديه حساب قديم: هل سيعمل الكود معي؟ هذه الصفحة تجيب بما اختبرناه، وبما لا نستطيع ضمانه.
      </p>

      <h2 className="text-lg mt-6 mb-2">ما الذي جرّبناه؟</h2>
      <p className="text-ink-muted leading-relaxed mb-4">
        في 22 ديسمبر 2026 جرّب صاحب الموقع الأكواد المعروضة في كوبون نور على حساب قديم، وعلى طلب أول أيضًا، وقُبلت في الحالتين. هذا اختبار ليوم واحد: المتجر قد يغيّر شروطه في أي وقت، وقد تختلف النتيجة من حساب لآخر بحسب سجل الطلبات والسلة.
      </p>

      <h2 className="text-lg mt-6 mb-2">لماذا يُرفض الكود أحيانًا مع الحساب القديم؟</h2>
      <p className="text-ink-muted leading-relaxed mb-4">
        الأسباب الشائعة: عرض «للعملاء الجدد فقط» حسب بريدك أو رقم جوالك أو عنوانك، أو حد أدنى للطلب لم يتحقق، أو منتجات مستثناة من العرض، أو عرض آخر مفعّل في السلة لا يجتمع مع الكود. راجع شروط الكود في صفحة المتجر قبل الدفع.
      </p>

      <h2 className="text-lg mt-6 mb-2">كيف تتأكد قبل الدفع؟</h2>
      <p className="text-ink-muted leading-relaxed mb-4">
        أضف المنتجات إلى السلة، وأدخل الكود في خانة الخصم، وتأكد أن الخصم ظهر في الإجمالي قبل تأكيد الطلب. إن لم يظهر فلا تدفع على أمل أن يُحتسب لاحقًا. وإن كنت تقارن السعر النهائي مع الشحن فاقرأ{" "}
        <Link href="/blog/how-to-calculate-final-price-after-discount-and-shipping" className={link}>كيف تحسب السعر النهائي بعد الخصم والشحن</Link>.
      </p>

      <h2 className="text-lg mt-6 mb-2">إذا لم يعمل الكود معك</h2>
      <p className="text-ink-muted leading-relaxed mb-4">
        جرّب كتابة الكود دون مسافات، وتأكد من المنتجات والحد الأدنى. اطلع على{" "}
        <Link href="/blog/why-discount-code-not-working-saudi" className={link}>دليل لماذا لا يعمل كود الخصم</Link>
        {" "}ثم أرسل لنا بلاغًا عبر{" "}
        <Link href="/report-coupon" className={link}>صفحة الإبلاغ عن كود لا يعمل</Link>
        {" "}مع اسم المتجر وهل حسابك قديم أم جديد، لنراجع الكود ونحدّث الصفحة.
      </p>

      <h2 className="text-lg mt-6 mb-2">كيف نتحقق من الأكواد؟</h2>
      <p className="text-ink-muted leading-relaxed">
        اقرأ{" "}
        <Link href="/coupon-verification-policy" className={link}>سياسة التحقق من الكوبونات</Link>
        {" "}لمعرفة طريقتنا، وتصفّح{" "}
        <Link href="/coupons" className={link}>كل الكوبونات</Link>
        {" "}لاختيار متجرك.
      </p>
    </StaticPage>
  );
}
