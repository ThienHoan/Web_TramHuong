import { ChevronDown, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { SHOP_FAQ, pick } from "@/lib/about";
import "./product-faq.css";

// Short shop-wide FAQ shown on product pages. The full list (with FAQPage JSON-LD) lives on /about.
export default function ProductFaq({ en }: { en: boolean }) {
  const items = SHOP_FAQ.filter((item) => item.product);
  return (
    <section className="pd-split" aria-labelledby="pd-faq-heading">
      <div className="pd-section-heading">
        <p className="pd-eyebrow">{en ? "Good to know" : "Bạn nên biết"}</p>
        <h2 id="pd-faq-heading">{en ? "Frequently asked questions" : "Câu hỏi thường gặp"}</h2>
      </div>
      <div className="pd-faq">
        {items.map((item) => (
          <details key={item.q.vi}>
            <summary>
              <span>{pick(item.q, en)}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <p>{pick(item.a, en)}</p>
          </details>
        ))}
        <Link href="/about#faq" className="pd-faq-more">
          {en ? "More about Thiên Phúc" : "Tìm hiểu thêm về Thiên Phúc"}
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
