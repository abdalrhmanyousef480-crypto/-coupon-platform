import Link from "next/link";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { UserCheck, ShieldCheck, ListChecks, MessageSquareWarning, BadgeCheck, TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "أكواد الخصم للعملاء الحاليين — هل تعمل مع حسابي القديم؟ — كوبون نور",
  description: "هل تعمل أكواد الخصم مع الحسابات القديمة وليس الطلب الأول فقط؟ نوضح ما جرّبناه فعليًا، وكيف تتأكد من الكود قبل الدفع، وماذا تفعل إذا رُفض.",
  path: "/existing-customers-codes",
  locale: "ar",
});

export const revalidate = 3600;

const REASONS: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: UserCheck, title: "عرض للعملاء الجدد فقط", description: "بعض المتاجر تربط العرض ببريدك أو رقم جوالك أو عنوانك، فيُرفض الكود إذا سبق أن طلبت منها." },
  { icon: ListChecks, title: "شروط السلة", description: "حد أدنى للطلب لم يتحقق، أو منتجات مستثناة من العرض." },
  { icon: TriangleAlert, title: "عرض آخر مفعّل", description: "بعض الخصومات لا تجتمع مع الكود، فيُلغي أحدهما الآخر." },
];

const STEPS: { title: string; description: string }[] = [
  { title: "أضف المنتجات", description: "ضع ما تريد شراءه في السلة وراجع الحد الأدنى للطلب." },
  { title: "أدخل الكود", description: "اكتبه في خانة الخصم كما هو، دون مسافات." },
  { title: "تأكد من الإجمالي", description: "لا تدفع قبل أن يظهر الخصم في الإجمالي." },
];

export default function ExistingCustomersCodesPage() {
  const locale = "ar" as const;
  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <div className="max-w-container mx-auto px-5 pt-6">
          <nav className="flex items-center gap-1.5 text-[13px] text-ink-muted">
            <Link href="/" className="transition-colors hover:text-primary">الرئيسية</Link>
            <span className="text-ink-faint">‹</span>
            <span aria-current="page" className="text-ink">أكواد الخصم للعملاء الحاليين</span>
          </nav>
        </div>

        <section className="relative overflow-hidden py-14 text-center md:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgb(var(--c-primary-fg) / 0.07) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
            <div className="absolute top-4 end-[8%] h-64 w-64 rounded-full bg-accent/[0.10] blur-3xl" />
            <div className="absolute -bottom-16 start-[6%] h-56 w-56 rounded-full bg-primary/[0.05] blur-3xl" />
          </div>
          <div className="max-w-container mx-auto px-5">
            <span className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-4 py-1.5 text-xs font-bold text-accent ring-1 ring-inset ring-accent/15">
              <UserCheck className="h-3.5 w-3.5" /> للعملاء الحاليين
            </span>
            <h1 className="mx-auto mb-4 max-w-3xl text-[30px] font-extrabold leading-[1.2] tracking-tight sm:text-4xl md:text-5xl">
              أكواد الخصم للعملاء الحاليين
            </h1>
            <p className="mx-auto max-w-xl text-base leading-relaxed text-ink-muted md:text-lg">
              عندك حساب قديم في المتجر؟ نوضح لك ما جرّبناه فعليًا، وكيف تتأكد من الكود قبل الدفع، وماذا تفعل إذا رُفض.
            </p>
          </div>
        </section>

        <section className="pb-12">
          <div className="max-w-container mx-auto px-5">
            <div className="mx-auto flex max-w-3xl items-start gap-4 rounded-lg border border-success/20 bg-success-soft/40 p-5 shadow-sm md:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-success-soft text-success">
                <BadgeCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="mb-1.5 text-base font-bold text-primary">ما الذي جرّبناه؟</h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  في 22 ديسمبر 2026 جرّب صاحب الموقع الأكواد المعروضة في كوبون نور على حساب قديم وعلى طلب أول، وقُبلت في الحالتين. هذا اختبار ليوم واحد: المتجر قد يغيّر شروطه في أي وقت، وقد تختلف النتيجة من حساب لآخر، فلا نضمن قبول الكود في كل طلب.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-surface-alt py-14">
          <div className="max-w-container mx-auto px-5">
            <div className="mx-auto mb-9 max-w-xl text-center">
              <h2 className="text-[26px] font-extrabold leading-tight tracking-tight md:text-[30px]">لماذا يُرفض الكود أحيانًا؟</h2>
            </div>
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-3">
              {REASONS.map((r) => (
                <div key={r.title} className="card card-hover group h-full p-6">
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-inset ring-accent/15 transition-colors duration-300 group-hover:bg-accent group-hover:text-white">
                    <r.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mb-2 font-bold text-primary">{r.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{r.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="max-w-container mx-auto px-5">
            <div className="mx-auto mb-9 max-w-xl text-center">
              <h2 className="text-[26px] font-extrabold leading-tight tracking-tight md:text-[30px]">كيف تتأكد قبل الدفع؟</h2>
            </div>
            <div className="mx-auto grid max-w-3xl grid-cols-1 gap-8 md:grid-cols-3">
              {STEPS.map((st, i) => (
                <div key={st.title} className="flex flex-col items-center text-center">
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-base font-extrabold text-white ring-4 ring-bg">{i + 1}</span>
                  <h3 className="mb-1.5 font-bold text-primary">{st.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{st.description}</p>
                </div>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-ink-muted">
              لحساب السعر النهائي مع الشحن اقرأ{" "}
              <Link href="/blog/how-to-calculate-final-price-after-discount-and-shipping" className="font-semibold text-accent underline-offset-2 hover:underline">كيف تحسب السعر النهائي بعد الخصم والشحن</Link>.
            </p>
          </div>
        </section>

        <section className="pb-20">
          <div className="max-w-container mx-auto px-5">
            <div className="mx-auto max-w-3xl rounded-lg bg-primary p-8 text-center text-white shadow-md md:p-10">
              <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-white/10">
                <MessageSquareWarning className="h-5 w-5" />
              </span>
              <h2 className="mb-2 text-xl font-extrabold">لم يعمل الكود معك؟</h2>
              <p className="mx-auto mb-6 max-w-lg text-sm leading-relaxed text-white/75">
                أرسل لنا اسم المتجر وهل حسابك قديم أم جديد، لنراجع الكود ونحدّث الصفحة. وللمزيد اطلع على{" "}
                <Link href="/blog/why-discount-code-not-working-saudi" className="font-semibold text-white underline underline-offset-2">دليل لماذا لا يعمل كود الخصم</Link>.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link href="/report-coupon" className="btn-primary btn-lg">أبلغ عن كود لا يعمل</Link>
                <Link href="/coupons" className="btn btn-lg border border-white/30 bg-transparent text-white hover:bg-white/10">تصفح الكوبونات</Link>
              </div>
              <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-white/60">
                <ShieldCheck className="h-3.5 w-3.5" />
                <Link href="/coupon-verification-policy" className="underline underline-offset-2">كيف نتحقق من الأكواد</Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
