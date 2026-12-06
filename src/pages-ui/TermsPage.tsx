import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { siteEmail, sitePhone } from "@/config/site";
import styles from "@/features/about/about.module.css";
import { bricolage } from "@/features/home/home-fonts";
import type { Locale } from "@/i18n/config";

const termsCopy = {
  en: {
    eyebrow: "AMAC GROUP · AKROMAX",
    title: "Terms & Quality Standards",
    intro: "General terms governing use of this website, export quotation requests, and product specifications.",
    sections: [
      {
        heading: "1. Company & Brand Overview",
        body: "AMAC Group (including the Akromax frozen food brand) is an Egyptian company specialized in the cultivation, processing, and global export of frozen fruits and vegetables. All produce is sourced from certified farms and carefully monitored to meet international customer expectations.",
      },
      {
        heading: "2. Processing & Quality Assurance",
        body: "Our fruits and vegetables are Individually Quick Frozen (IQF) to retain natural flavor, texture, and nutrients. Blast freezing is also available upon specific customer requirements and destination-country regulations. Strict quality control measures are applied at every stage of sorting, processing, and packaging.",
      },
      {
        heading: "3. Quotations & Export Orders",
        body: "Product details, pack sizes, and specifications displayed on this website are provided for general trade reference. Final pricing, Incoterms, packaging specifications, and delivery schedules are confirmed exclusively through official proforma invoices and written export agreements.",
      },
      {
        heading: "4. Website Use & Intellectual Property",
        body: "All trademarks, brand names (including AMAC Group and Akromax), photographs, and technical descriptions on this site remain the property of AMAC Group and may not be reproduced for commercial misrepresentation without prior written consent.",
      },
      {
        heading: "5. Contact",
        body: `For questions regarding these terms or export compliance documentation, please contact us at ${siteEmail} or ${sitePhone}.`,
      },
    ],
  },
  ar: {
    eyebrow: "مجموعة أماك · AKROMAX",
    title: "الشروط والأحكام ومعايير الجودة",
    intro: "الشروط العامة لاستخدام الموقع الإلكتروني وطلبات عروض الأسعار التصديرية ومواصفات المنتجات.",
    sections: [
      {
        heading: "1. نبذة عن الشركة والعلامة التجارية",
        body: "مجموعة أماك (AMAC Group)، بما في ذلك علامة Akromax للأغذية المجمدة، هي شركة مصرية متخصصة في زراعة وتجهيز وتصدير الفواكه والخضروات المجمدة عالمياً. يتم توريد المحاصيل من مزارع معتمدة وتحت رقابة دقيقة للحفاظ على أعلى مستويات الجودة.",
      },
      {
        heading: "2. التصنيع وضمان الجودة",
        body: "يتم تجميد الفواكه والخضروات بتقنية التجميد السريع المنفرد (IQF) للحفاظ على الطعم الطبيعي والقيمة الغذائية، كما يتوفر التجميد السريع بالهواء (Blast Freezing) وفق متطلبات العملاء ولوائح دول الاستيراد، مع تطبيق رقابة صارمة للجودة في جميع مراحل الفرز والتعبئة.",
      },
      {
        heading: "3. عروض الأسعار وطلبات التصدير",
        body: "البيانات والأحجام والمواصفات المعروضة على الموقع تُقدم كمرجع تجاري عام. يتم تأكيد الأسعار النهائية وشروط الشحن والتعبئة ومواعيد التسليم حصرياً عبر الفواتير المبدئية والعقود التصديرية الرسمية المكتوبة.",
      },
      {
        heading: "4. استخدام الموقع والملكية الفكرية",
        body: "جميع العلامات التجارية (بما في ذلك AMAC Group وAkromax) والصور والأوصاف الفنية الواردة في هذا الموقع مملوكة لمجموعة أماك، ولا يجوز إعادة استخدامها تجارياً بدون موافقة كتابية مسبقة.",
      },
      {
        heading: "5. التواصل",
        body: `لأي استفسارات حول هذه الشروط أو مستندات الجودة والتصدير، يرجى التواصل عبر البريد الإلكتروني ${siteEmail} أو الهاتف ${sitePhone}.`,
      },
    ],
  },
};

export function TermsPage({ locale }: { locale: Locale }) {
  const copy = locale === "ar" ? termsCopy.ar : termsCopy.en;
  return (
    <>
      <SiteHeader locale={locale} />
      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="terms-title">
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1 id="terms-title" className={locale === "en" ? bricolage.className : undefined} data-reveal>{copy.title}</h1>
          <p className={styles.intro} data-reveal>{copy.intro}</p>
        </section>

        <section className={styles.company} aria-label={copy.title}>
          <div className={styles.companyInner} data-reveal>
            {copy.sections.map((section) => (
              <div key={section.heading} style={{ marginBottom: "28px" }}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal />
    </>
  );
}
