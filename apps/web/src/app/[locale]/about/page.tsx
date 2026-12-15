import type { Metadata } from "next";
import { ArrowUpRight, ChevronDown, Mail } from "lucide-react";
import { Link } from "@/i18n/routing";
import { BrandLockup } from "@/components/brand/BrandIdentity";
import { SHOP_CONTACT } from "@/lib/legal";
import { absoluteUrl, SITE_URL } from "@/lib/seo";
import {
  ABOUT_FACTS,
  ABOUT_SECTIONS,
  AUTHENTICITY_CHECKS,
  AUTHENTICITY_INTRO,
  AUTHENTICITY_NOTE,
  SHOP_FAQ,
  pick,
} from "@/lib/about";
import "@/app/legal.css";

type Props = { params: Promise<{ locale: string }> };

const copy = (en: boolean) => ({
  title: en
    ? "About Thiên Phúc · Agarwood from Huế"
    : "Giới thiệu Trầm Hương Thiên Phúc Huế",
  description: en
    ? "Thiên Phúc is an agarwood workshop in Huế founded in 2026 by Đoàn Thị Trí Hải. Natural agarwood from Huế, a family craft, nationwide delivery in 2–5 days."
    : "Thiên Phúc là cơ sở trầm hương tại Huế do bà Đoàn Thị Trí Hải sáng lập năm 2026. Trầm từ cây dó bầu Huế, nghề gia truyền, giao toàn quốc 2–5 ngày.",
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = copy(locale === "en");
  const url = absoluteUrl(`/${locale}/about`);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        vi: absoluteUrl("/vi/about"),
        en: absoluteUrl("/en/about"),
        "x-default": absoluteUrl("/vi/about"),
      },
    },
    openGraph: { title, description, url, type: "website" },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const en = locale === "en";
  const lang = en ? "en" : "vi";
  const { title, description } = copy(en);
  const url = absoluteUrl(`/${locale}/about`);
  const contents = [
    ...ABOUT_SECTIONS.map((s) => ({ id: s.id, label: pick(s.title, en) })),
    { id: "authenticity", label: en ? "Real vs fake agarwood" : "Phân biệt trầm thật, giả" },
    { id: "faq", label: en ? "Frequently asked questions" : "Câu hỏi thường gặp" },
    { id: "contact", label: en ? "Contact" : "Liên hệ" },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: lang,
        about: { "@id": `${SITE_URL}/#store` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: lang,
        mainEntity: SHOP_FAQ.map((item) => ({
          "@type": "Question",
          name: pick(item.q, en),
          acceptedAnswer: { "@type": "Answer", text: pick(item.a, en) },
        })),
      },
    ],
  };
  const facts = [
    { label: en ? "Founded" : "Thành lập", value: ABOUT_FACTS.founded },
    { label: en ? "Founder" : "Người sáng lập", value: ABOUT_FACTS.founder },
    { label: en ? "Based in" : "Địa điểm", value: en ? "Huế, Vietnam" : "Huế, Việt Nam" },
    { label: en ? "Delivery" : "Giao hàng", value: en ? `Nationwide, ${ABOUT_FACTS.deliveryDays} days` : `Toàn quốc, ${ABOUT_FACTS.deliveryDays} ngày` },
  ];
  let n = 0;
  const num = () => String(++n).padStart(2, "0");
  return (
    <div className="legal-policy-page" data-locale={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      {!en && (
        <header className="legal-masthead">
          <Link href="/" aria-label="Thiên Phúc · Về cửa hàng">
            <BrandLockup compact />
          </Link>
          <Link href="/" className="legal-store-link">
            Về cửa hàng
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </header>
      )}
      <main className="legal-policy-container">
        <nav aria-label={en ? "Breadcrumb" : "Đường dẫn"} className="legal-breadcrumb">
          <Link href="/">{en ? "The store" : "Cửa hàng"}</Link>
          <span aria-hidden="true">/</span>
          <span>{en ? "About us" : "Giới thiệu"}</span>
        </nav>
        <header className="legal-policy-hero">
          <div>
            <p className="legal-eyebrow">THIÊN PHÚC · {en ? "AGARWOOD FROM HUẾ" : "TRẦM HƯƠNG HUẾ"}</p>
            <h1>{en ? "About Thiên Phúc" : "Về Thiên Phúc"}</h1>
            <p className="legal-policy-intro">{description}</p>
          </div>
          <dl className="about-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </header>
        <div className="legal-policy-layout">
          <aside className="legal-policy-sidebar" aria-label={en ? "On this page" : "Nội dung trang"}>
            <div className="legal-policy-sticky">
              <p className="legal-side-label">{en ? "On this page" : "Nội dung trang"}</p>
              <nav className="legal-policy-nav">
                <ul>
                  {contents.map((item, index) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`}>
                        <span className="legal-policy-nav-number">{String(index + 1).padStart(2, "0")}</span>
                        <span>{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="legal-policy-help">
                <Mail size={20} strokeWidth={1.5} aria-hidden="true" />
                <h2>{en ? "Need advice?" : "Bạn cần tư vấn?"}</h2>
                <p>
                  {en
                    ? "We are happy to help you choose the right agarwood."
                    : "Thiên Phúc sẵn sàng giúp bạn chọn đúng loại trầm."}
                </p>
                <Link href="/contact">
                  {en ? "Contact the store" : "Liên hệ cửa hàng"}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
          <article className="legal-policy-article">
            {ABOUT_SECTIONS.map((section) => (
              <section key={section.id} id={section.id} className="legal-reading-section">
                <header>
                  <span aria-hidden="true">{num()}</span>
                  <h2>{pick(section.title, en)}</h2>
                </header>
                <div>
                  {section.paragraphs.map((p) => (
                    <p key={p.vi}>{pick(p, en)}</p>
                  ))}
                  {section.id === "commitment" && (
                    <p className="about-inline-links">
                      <Link href="/policies/shipping">{en ? "Delivery & payment" : "Giao hàng & thanh toán"}</Link>
                      <Link href="/policies/returns">{en ? "Returns policy" : "Chính sách đổi trả"}</Link>
                    </p>
                  )}
                </div>
              </section>
            ))}
            <section id="authenticity" className="legal-reading-section">
              <header>
                <span aria-hidden="true">{num()}</span>
                <h2>{en ? "Telling real agarwood from fake" : "Phân biệt trầm thật, giả"}</h2>
              </header>
              <div>
                <p>{pick(AUTHENTICITY_INTRO, en)}</p>
                <dl className="about-checks">
                  {AUTHENTICITY_CHECKS.map((check) => (
                    <div key={check.title.vi}>
                      <dt>{pick(check.title, en)}</dt>
                      <dd>{pick(check.body, en)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="about-note">{pick(AUTHENTICITY_NOTE, en)}</p>
              </div>
            </section>
            <section id="faq" className="legal-reading-section">
              <header>
                <span aria-hidden="true">{num()}</span>
                <h2>{en ? "Frequently asked questions" : "Câu hỏi thường gặp"}</h2>
              </header>
              <div className="about-faq">
                {SHOP_FAQ.map((item) => (
                  <details key={item.q.vi}>
                    <summary>
                      <span>{pick(item.q, en)}</span>
                      <ChevronDown size={18} aria-hidden="true" />
                    </summary>
                    <p>{pick(item.a, en)}</p>
                  </details>
                ))}
              </div>
            </section>
            <section id="contact" className="legal-reading-section">
              <header>
                <span aria-hidden="true">{num()}</span>
                <h2>{en ? "Contact" : "Liên hệ"}</h2>
              </header>
              <div>
                <dl className="about-contact">
                  <div><dt>{en ? "Address" : "Địa chỉ"}</dt><dd>{SHOP_CONTACT.address}</dd></div>
                  <div><dt>{en ? "Phone / Zalo" : "Điện thoại / Zalo"}</dt><dd><a href={`tel:${SHOP_CONTACT.phone}`}>{SHOP_CONTACT.phone}</a></dd></div>
                  <div><dt>Email</dt><dd><a href={`mailto:${SHOP_CONTACT.email}`}>{SHOP_CONTACT.email}</a></dd></div>
                  <div><dt>{en ? "Opening hours" : "Giờ mở cửa"}</dt><dd>{en ? "Daily, 08:00–21:00" : "Hằng ngày, 08:00–21:00"}</dd></div>
                </dl>
              </div>
            </section>
          </article>
        </div>
      </main>
      <footer className="legal-page-footer">
        <span>Thiên Phúc · {en ? "Vietnamese agarwood" : "Trầm hương Việt"}</span>
        <span>{en ? "Huế, Vietnam" : "Huế, Việt Nam"}</span>
      </footer>
    </div>
  );
}
