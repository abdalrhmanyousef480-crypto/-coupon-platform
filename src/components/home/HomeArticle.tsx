import Image from "next/image";
import Link from "next/link";
import { cn, formatDate, readingTime } from "@/lib/utils";

interface Props {
  article: { slug: string; titleAr: string; excerptAr: string; featuredImage: string; publishedAt: Date | null; contentAr: string };
  /** The newest article gets the wide column. */
  lead: boolean;
  categoryName?: string | null;
  /** Heading level: h3 under a section heading, h2 when it sits right under the page title. */
  as?: "h2" | "h3";
  /** The cover is in the first screen: load it first. */
  priority?: boolean;
}

export function HomeArticle({ article, lead, categoryName, as: Heading = "h3", priority = false }: Props) {
  const isLogo = /\/storage\/v1\/object\/public\/store-logos\/stores\//.test(article.featuredImage);
  return (
    <article data-reveal="article" className={cn(lead && "md:row-span-2")}>
      <Link href={`/blog/${article.slug}`} prefetch={false} className={cn("group", lead ? "block" : "flex items-start gap-4 md:gap-6")}>
        <div data-part="image" className={cn("relative shrink-0 overflow-hidden rounded-sm bg-surface-alt", lead ? "aspect-[16/10] w-full" : "aspect-square w-28 md:w-40")}>
          {isLogo ? (
            // Store-logo cover → small noimageindex copy (never competes with coupon images).
            <img src={`/images/logo?w=192&src=${encodeURIComponent(article.featuredImage)}`} alt={article.titleAr} loading="lazy" decoding="async"
              className="absolute inset-0 m-auto h-1/2 w-1/2 object-contain" />
          ) : (
            <Image src={article.featuredImage} alt={article.titleAr} fill priority={priority} sizes={lead ? "(min-width: 768px) 680px, 100vw" : "160px"} className="object-cover" />
          )}
        </div>
        <div className={cn("min-w-0", lead && "mt-5")}>
          <Heading className={cn("font-extrabold transition-colors group-hover:text-accent", lead ? "text-2xl leading-snug md:text-[27px] md:leading-snug" : "text-[17px] leading-snug md:text-xl md:leading-snug")}>{article.titleAr}</Heading>
          <p className={cn("mt-2 line-clamp-2 leading-relaxed text-ink-muted", lead ? "text-[15px] md:text-base" : "text-[13.5px]")}>{article.excerptAr}</p>
          <p className="mt-2 flex flex-wrap gap-x-3 text-[13px] text-ink-faint">
            {categoryName && <span className="font-bold text-accent">{categoryName}</span>}
            {article.publishedAt && <span>{formatDate(article.publishedAt, "ar")}</span>}
            <span>{readingTime(article.contentAr, "ar")}</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
