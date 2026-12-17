import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { siteEmail, sitePhone } from "@/config/site";
import { getBaseHomeContent } from "@/data/home-localized";
import styles from "@/features/about/about.module.css";
import { bricolage } from "@/features/home/home-fonts";
import { termsPath, type Locale } from "@/i18n/config";
import { breadcrumbNode, webPageNode } from "@/lib/structured-data";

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
  fr: {
    eyebrow: "AMAC GROUP · AKROMAX",
    title: "Conditions & Normes de Qualité",
    intro: "Conditions générales régissant l’utilisation de ce site, les demandes de devis export et les fiches produits.",
    sections: [
      {
        heading: "1. Présentation de l’entreprise",
        body: "AMAC Group (incluant la marque Akromax) est une entreprise égyptienne spécialisée dans la culture, la transformation et l’exportation mondiale de fruits et légumes surgelés issus de fermes certifiées.",
      },
      {
        heading: "2. Procédés et assurance qualité",
        body: "Nos produits sont surgelés individuellement (IQF) ou par air pulsé (Blast Freezing) selon les besoins clients afin de préserver saveur, texture et nutriments sous contrôle qualité strict.",
      },
      {
        heading: "3. Devis et commandes export",
        body: "Les formats et spécifications affichés sur le site sont fournis à titre indicatif. Les prix finaux, Incoterms, emballages et délais sont confirmés uniquement par facture proforma et contrat écrit.",
      },
      {
        heading: "4. Propriété intellectuelle",
        body: "L’ensemble des marques (AMAC Group, Akromax), photographies et descriptions techniques restent la propriété exclusive d’AMAC Group.",
      },
      {
        heading: "5. Contact",
        body: `Pour toute question concernant ces conditions ou nos documents qualité, contactez-nous à ${siteEmail} ou au ${sitePhone}.`,
      },
    ],
  },
  de: {
    eyebrow: "AMAC GROUP · AKROMAX",
    title: "Bedingungen & Qualitätsstandards",
    intro: "Allgemeine Bedingungen für die Nutzung dieser Website, Exportanfragen und Produktspezifikationen.",
    sections: [
      {
        heading: "1. Unternehmen & Marke",
        body: "AMAC Group (einschließlich der Marke Akromax) ist ein ägyptisches Unternehmen für Anbau, Verarbeitung und weltweiten Export von Tiefkühlobst und -gemüse aus zertifizierten Betrieben.",
      },
      {
        heading: "2. Verarbeitung & Qualitätssicherung",
        body: "Unsere Produkte werden mittels IQF-Verfahren oder Schockfrostung (Blast Freezing) verarbeitet, um natürlichen Geschmack, Struktur und Nährwerte unter strengen Kontrollen zu bewahren.",
      },
      {
        heading: "3. Angebote & Exportaufträge",
        body: "Die auf dieser Website dargestellten Spezifikationen dienen als allgemeine Orientierung. Verbindliche Preise, Incoterms, Verpackungen und Liefertermine erfolgen ausschließlich per schriftlicher Proforma-Rechnung.",
      },
      {
        heading: "4. Nutzungsrechte",
        body: "Alle Marken (AMAC Group, Akromax), Produktfotos und technischen Beschreibungen bleiben Eigentum von AMAC Group.",
      },
      {
        heading: "5. Kontakt",
        body: `Bei Fragen zu diesen Bedingungen oder Exportzertifikaten erreichen Sie uns unter ${siteEmail} oder ${sitePhone}.`,
      },
    ],
  },
  it: {
    eyebrow: "AMAC GROUP · AKROMAX",
    title: "Termini e Standard di Qualità",
    intro: "Condizioni generali relative all’utilizzo del sito web, alle richieste di preventivo export e alle specifiche di prodotto.",
    sections: [
      {
        heading: "1. Azienda e marchio",
        body: "AMAC Group (con il marchio Akromax) è un’azienda egiziana specializzata nella coltivazione, lavorazione ed esportazione globale di frutta e verdura surgelate da aziende agricole certificate.",
      },
      {
        heading: "2. Lavorazione e controllo qualità",
        body: "I nostri prodotti vengono surgelati con tecnologia IQF o surgelazione rapida per preservare gusto, consistenza e valori nutrizionali sotto rigorosi controlli di qualità.",
      },
      {
        heading: "3. Preventivi e ordini export",
        body: "I formati e le specifiche presenti sul sito hanno scopo informativo commerciale. Prezzi finali, Incoterms, imballaggi e tempi di consegna sono confermati tramite fattura proforma ufficiale.",
      },
      {
        heading: "4. Proprietà intellettuale",
        body: "Tutti i marchi (AMAC Group, Akromax), le immagini e le descrizioni tecniche appartengono ad AMAC Group.",
      },
      {
        heading: "5. Contatti",
        body: `Per informazioni su questi termini o sulla documentazione export, scrivi a ${siteEmail} o chiama il ${sitePhone}.`,
      },
    ],
  },
  ru: {
    eyebrow: "AMAC GROUP · AKROMAX",
    title: "Условия и стандарты качества",
    intro: "Общие условия использования сайта, оформления экспортных запросов и спецификаций продукции.",
    sections: [
      {
        heading: "1. О компании и бренде",
        body: "AMAC Group (включая бренд Akromax) — египетская компания, специализирующаяся на выращивании, переработке и экспорте замороженных фруктов и овощей из сертифицированных хозяйств.",
      },
      {
        heading: "2. Переработка и контроль качества",
        body: "Продукция проходит индивидуальную шоковую заморозку (IQF) или воздушную заморозку (Blast Freezing) для сохранения вкуса, текстуры и питательных свойств под строгим контролем качества.",
      },
      {
        heading: "3. Коммерческие предложения и экспорт",
        body: "Данные на сайте носят справочный характер. Окончательные цены, условия Incoterms, упаковка и сроки поставки подтверждаются официальным счётом-проформой и письменным контрактом.",
      },
      {
        heading: "4. Интеллектуальная собственность",
        body: "Все товарные знаки (AMAC Group, Akromax), фотографии и технические описания принадлежат AMAC Group.",
      },
      {
        heading: "5. Контакты",
        body: `По вопросам условий поставки и экспортной документации обращайтесь по адресу ${siteEmail} или телефону ${sitePhone}.`,
      },
    ],
  },
  zh: {
    eyebrow: "AMAC GROUP · AKROMAX",
    title: "条款与质量标准",
    intro: "本网站使用、出口报价申请及产品规格说明的通用条款。",
    sections: [
      {
        heading: "1. 公司与品牌简介",
        body: "AMAC Group（包括旗下冷冻食品品牌 Akromax）是一家总部位于埃及的专业企业，专注于经认证农场的优质速冻水果与蔬菜的种植对接、加工及全球出口。每批原料均经过严格品控，以满足国际客户标准。",
      },
      {
        heading: "2. 加工工艺与质量保证",
        body: "我们的果蔬产品采用单体快速冷冻（IQF）工艺，完整保留天然风味、口感与营养价值，并可根据客户及目的国法规需求提供鼓风速冻（Blast Freezing）。分选、加工及包装全程执行严格质检。",
      },
      {
        heading: "3. 报价与出口订单",
        body: "本网站展示的产品规格、包装尺寸与说明仅作为一般贸易参考。最终成交价格、国际贸易术语（Incoterms）、定制包装规范及船期交货安排均以正式形式发票及书面出口合同为准。",
      },
      {
        heading: "4. 网站使用与知识产权",
        body: "本网站展示的所有商标及品牌名称（包括 AMAC Group 与 Akromax）、产品图片及技术参数均归 AMAC Group 所有，未经书面授权不得用于商业转载或误导性宣传。",
      },
      {
        heading: "5. 联系方式",
        body: `如对本条款或出口合规文件有任何疑问，请通过邮箱 ${siteEmail} 或电话 ${sitePhone} 与我们联系。`,
      },
    ],
  },
} satisfies Record<Locale, { eyebrow: string; title: string; intro: string; sections: { heading: string; body: string }[] }>;

export function TermsPage({ locale }: { locale: Locale }) {
  const copy = termsCopy[locale];
  const [homeLabel] = getBaseHomeContent(locale).header.navigation;
  return (
    <>
      <StructuredData data={{ "@graph": [
        webPageNode({ locale, path: termsPath(locale), title: copy.title, description: copy.intro }),
        breadcrumbNode(locale, homeLabel, [{ name: copy.title, path: termsPath(locale) }]),
      ] }} />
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
