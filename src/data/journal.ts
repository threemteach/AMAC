import { journalIds, languageNames, type Locale } from "@/i18n/config";
import { contentText, getCms } from "@/services/content.service";
import { isArticleBlockComplete, normalizeArticleBlock, type ArticleBlock } from "@/types/cms";

type ArticleCopy = { title: string; sections: [string, string][] };

export type JournalCopy = {
  title: string; intro: string; heading: string;
  all: string; company: string; season: string; sort: string; featured: string;
  summary: string; read: string; more: string; back: string;
  articles: [ArticleCopy, ArticleCopy, ArticleCopy];
};

const journalCopy: Record<Locale, JournalCopy> = {
  en: {
    title: "Ideas, insights & ingredients.",
    intro: "A closer look at frozen produce and the conversations behind a supply partnership.",
    heading: "From our journal.",
    all: "View all",
    company: "Company articles",
    season: "Season",
    sort: "Sort articles",
    featured: "Featured",
    summary: "A closer look at products and supply.",
    read: "Read the article",
    more: "Load more articles",
    back: "Back to the journal",
    articles: [
      {
        title: "From Farm to Freezer: The Journey of Frozen Produce",
        sections: [
          [
            "It starts in the field",
            "The journey starts with selecting, sorting and preparing the harvest. The intended use helps determine which pieces, cuts and formats are a good fit."
          ],
          [
            "Plan the next step",
            "Ask about freezing, packaging and cold-chain handling early. Share your preferred format, volume and destination so the supplier can confirm what’s available."
          ]
        ]
      },
      {
        title: "What Is IQF Freezing, and Why Does It Matter?",
        sections: [
          [
            "A format for every conversation",
            "Whole, halved and diced formats can suit different applications. When starting an enquiry, describe your intended use and the shape you have in mind."
          ],
          [
            "Compare the details",
            "Ask about the available size range, packaging and documentation. A clear specification helps both teams understand the requirement."
          ]
        ]
      },
      {
        title: "What to Look for in a Frozen Produce Export Partner",
        sections: [
          [
            "Start with the product specification",
            "Share the crop, cut, size, packaging and destination you need. Ask what can be confirmed for the shipment and which documents apply to your order."
          ],
          [
            "Agree on the shipping details",
            "Discuss timing, cold-chain responsibilities and the information both teams need before shipment. A clear point of contact makes it easier to resolve questions."
          ]
        ]
      }
    ]
  },
  ar: {
    title: "أفكار ورؤى ومكوّنات.",
    intro: "نظرة أقرب على المنتجات المجمّدة وعلى التفاصيل اللي بتبدأ منها شراكة التوريد.",
    heading: "من مجلتنا.",
    all: "عرض الكل",
    company: "مقالات الشركة",
    season: "الموسم",
    sort: "ترتيب المقالات",
    featured: "مختارات",
    summary: "نظرة أقرب على المنتجات والتوريد.",
    read: "اقرأ المقال",
    more: "عرض المزيد من المقالات",
    back: "العودة إلى المجلة",
    articles: [
      {
        title: "من الحقل إلى المجمّد: رحلة المنتجات المجمّدة",
        sections: [
          [
            "البداية من الحقل",
            "تبدأ الرحلة باختيار المحصول وفرزه وتجهيزه. والاستخدام المطلوب بيساعد في تحديد القطع والأشكال المناسبة."
          ],
          [
            "خطّط للخطوة الجاية",
            "اسأل بدري عن التجميد والتعبئة وسلسلة التبريد. شارك الشكل والكمية والوجهة المطلوبة عشان المورّد يأكد المتاح."
          ]
        ]
      },
      {
        title: "يعني إيه التجميد السريع الفردي IQF وليه هو مهم؟",
        sections: [
          [
            "شكل لكل استخدام",
            "الأشكال الكاملة والأنصاف والمكعبات بتناسب استخدامات مختلفة. لما تبدأ الاستفسار، وضّح الاستخدام والشكل اللي في بالك."
          ],
          [
            "قارن التفاصيل",
            "اسأل عن المقاسات المتاحة والتعبئة والمستندات. المواصفات الواضحة بتساعد الفريقين يفهموا المطلوب."
          ]
        ]
      },
      {
        title: "إيه اللي تدور عليه في شريك لتصدير المنتجات المجمّدة؟",
        sections: [
          [
            "ابدأ بمواصفات المنتج",
            "حدّد المحصول والتقطيع والمقاس والتعبئة والوجهة. اسأل إيه اللي ممكن يتأكد للشحنة والمستندات المطلوبة لطلبك."
          ],
          [
            "اتفقوا على تفاصيل الشحن",
            "ناقشوا المواعيد ومسؤوليات سلسلة التبريد والمعلومات المطلوبة قبل الشحن. وجود جهة اتصال واضحة بيسهّل حل الاستفسارات."
          ]
        ]
      }
    ]
  },
  fr: {
    title: "Idées, perspectives et ingrédients.",
    intro: "Un regard sur les produits surgelés et les échanges qui font naître un partenariat.",
    heading: "Notre journal.",
    all: "Tout voir",
    company: "Articles de l’entreprise",
    season: "Saison",
    sort: "Trier les articles",
    featured: "À la une",
    summary: "Un regard sur les produits et l’approvisionnement.",
    read: "Lire l’article",
    more: "Charger plus d’articles",
    back: "Retour au journal",
    articles: [
      {
        title: "Du champ au congélateur : le parcours des produits surgelés",
        sections: [
          [
            "Tout commence au champ",
            "La récolte est sélectionnée, triée et préparée. L’usage prévu aide à choisir la découpe et le format."
          ],
          [
            "Préparer la suite",
            "Abordez tôt la surgélation, le conditionnement et la chaîne du froid. Indiquez le format, le volume et la destination."
          ]
        ]
      },
      {
        title: "Qu’est-ce que la surgélation IQF et pourquoi est-elle importante ?",
        sections: [
          [
            "Un format pour chaque besoin",
            "Les produits entiers, en moitiés ou en dés conviennent à différents usages. Précisez l’utilisation et la forme souhaitées dès votre demande."
          ],
          [
            "Comparer les détails",
            "Demandez les calibres, les conditionnements et les documents disponibles. Des spécifications claires facilitent les échanges."
          ]
        ]
      },
      {
        title: "Comment choisir un partenaire d’exportation de produits surgelés ?",
        sections: [
          [
            "Partir des spécifications",
            "Indiquez le produit, la découpe, le calibre, le conditionnement et la destination. Demandez ce qui peut être confirmé pour votre commande."
          ],
          [
            "Convenir des modalités d’expédition",
            "Discutez des délais, des responsabilités liées à la chaîne du froid et des informations à confirmer avant l’envoi."
          ]
        ]
      }
    ]
  },
  de: {
    title: "Ideen, Einblicke und Zutaten.",
    intro: "Ein Blick auf Tiefkühlprodukte und die Gespräche hinter einer Lieferpartnerschaft.",
    heading: "Aus unserem Magazin.",
    all: "Alles anzeigen",
    company: "Unternehmensartikel",
    season: "Saison",
    sort: "Artikel sortieren",
    featured: "Empfohlen",
    summary: "Ein genauerer Blick auf Produkte und Beschaffung.",
    read: "Artikel lesen",
    more: "Weitere Artikel laden",
    back: "Zurück zum Magazin",
    articles: [
      {
        title: "Vom Feld in die Tiefkühlung: Der Weg von Tiefkühlprodukten",
        sections: [
          [
            "Es beginnt auf dem Feld",
            "Die Ernte wird ausgewählt, sortiert und vorbereitet. Der Verwendungszweck hilft bei der Wahl der Schnittform."
          ],
          [
            "Den nächsten Schritt planen",
            "Klären Sie frühzeitig Tiefkühlung, Verpackung und Kühlkette. Geben Sie Format, Menge und Ziel an."
          ]
        ]
      },
      {
        title: "Was ist IQF-Tiefkühlung und warum ist sie wichtig?",
        sections: [
          [
            "Ein Format für jeden Bedarf",
            "Ganze, halbierte und gewürfelte Produkte eignen sich für unterschiedliche Anwendungen. Nennen Sie den Einsatzzweck und die gewünschte Form."
          ],
          [
            "Details vergleichen",
            "Fragen Sie nach Größen, Verpackung und Unterlagen. Klare Spezifikationen helfen beiden Seiten."
          ]
        ]
      },
      {
        title: "Worauf Sie bei einem Exportpartner für Tiefkühlprodukte achten sollten",
        sections: [
          [
            "Mit der Produktspezifikation beginnen",
            "Nennen Sie Produkt, Schnitt, Größe, Verpackung und Ziel. Fragen Sie, was für die Lieferung bestätigt werden kann."
          ],
          [
            "Versanddetails abstimmen",
            "Besprechen Sie Termine, Zuständigkeiten in der Kühlkette und offene Fragen vor dem Versand."
          ]
        ]
      }
    ]
  },
  it: {
    title: "Idee, approfondimenti e ingredienti.",
    intro: "Uno sguardo ai prodotti surgelati e ai dialoghi da cui nasce una collaborazione.",
    heading: "Dal nostro giornale.",
    all: "Mostra tutto",
    company: "Articoli aziendali",
    season: "Stagione",
    sort: "Ordina gli articoli",
    featured: "In evidenza",
    summary: "Uno sguardo ai prodotti e all’approvvigionamento.",
    read: "Leggi l’articolo",
    more: "Carica altri articoli",
    back: "Torna al giornale",
    articles: [
      {
        title: "Dal campo al freezer: il viaggio dei prodotti surgelati",
        sections: [
          [
            "Si comincia nel campo",
            "Il raccolto viene selezionato, suddiviso e preparato. L’uso previsto aiuta a scegliere il taglio e il formato."
          ],
          [
            "Pianifica la fase successiva",
            "Parla in anticipo di surgelazione, confezionamento e catena del freddo. Specifica formato, quantità e destinazione."
          ]
        ]
      },
      {
        title: "Che cos’è la surgelazione IQF e perché è importante?",
        sections: [
          [
            "Un formato per ogni esigenza",
            "I formati interi, a metà e a cubetti sono adatti a usi diversi. Nella richiesta indica l’uso previsto e il formato desiderato."
          ],
          [
            "Confronta i dettagli",
            "Chiedi quali calibri, confezioni e documenti sono disponibili. Specifiche chiare aiutano entrambe le parti."
          ]
        ]
      },
      {
        title: "Come scegliere un partner per l’export di prodotti surgelati",
        sections: [
          [
            "Parti dalle specifiche",
            "Indica prodotto, taglio, calibro, confezionamento e destinazione. Chiedi quali aspetti si possono confermare per l’ordine."
          ],
          [
            "Concorda i dettagli della spedizione",
            "Discuti tempi, responsabilità per la catena del freddo e informazioni richieste prima della spedizione."
          ]
        ]
      }
    ]
  },
  ru: {
    title: "Идеи, опыт и ингредиенты.",
    intro: "Ближе к замороженным продуктам и к диалогу, с которого начинается сотрудничество.",
    heading: "Из нашего журнала.",
    all: "Все статьи",
    company: "Статьи компании",
    season: "Сезон",
    sort: "Сортировать статьи",
    featured: "Рекомендуемые",
    summary: "Подробнее о продукции и поставках.",
    read: "Читать статью",
    more: "Загрузить ещё статьи",
    back: "Вернуться в журнал",
    articles: [
      {
        title: "От поля до морозильной камеры: путь замороженных продуктов",
        sections: [
          [
            "Всё начинается в поле",
            "Урожай отбирают, сортируют и подготавливают. Назначение продукта помогает выбрать подходящий формат."
          ],
          [
            "Спланируйте следующий этап",
            "Заранее обсудите заморозку, упаковку и холодовую цепь. Укажите нужный формат, объём и пункт назначения."
          ]
        ]
      },
      {
        title: "Что такое заморозка IQF и почему она важна?",
        sections: [
          [
            "Формат для каждой задачи",
            "Целые плоды, половинки и кубики подходят для разных задач. В запросе опишите назначение продукта и нужную форму."
          ],
          [
            "Сравните детали",
            "Уточните доступные размеры, упаковку и документацию. Понятная спецификация помогает обеим сторонам."
          ]
        ]
      },
      {
        title: "Как выбрать экспортного партнёра для замороженной продукции",
        sections: [
          [
            "Начните со спецификации",
            "Укажите продукт, нарезку, размер, упаковку и пункт назначения. Уточните, какие условия поставки можно подтвердить."
          ],
          [
            "Согласуйте условия перевозки",
            "Обсудите сроки, ответственность за холодовую цепь и сведения, которые нужно подтвердить до отправки."
          ]
        ]
      }
    ]
  },
  zh: {
    title: "行业洞察与原料指南。",
    intro: "深入了解速冻果蔬原料及开启稳固出口合作的专业沟通。",
    heading: "企业期刊与资讯。",
    all: "查看全部",
    company: "企业动态",
    season: "当季采收",
    sort: "文章筛选",
    featured: "精选推荐",
    summary: "深入了解速冻产品与全球供应链。",
    read: "阅读全文",
    more: "加载更多文章",
    back: "返回资讯列表",
    articles: [
      {
        title: "从农田到冷库：速冻果蔬的出口之旅",
        sections: [
          [
            "一切始于田间源头",
            "新鲜采收的原料经过严格筛选、分级与预处理。您的具体用途决定了最匹配的切型与加工规格。",
          ],
          [
            "提前规划冷链阶段",
            "尽早确认速冻工艺、包装规格与全程冷链运输方案，并告知我们所需形式、采购量及目的港。",
          ],
        ],
      },
      {
        title: "什么是 IQF 单体速冻？为什么它至关重要",
        sections: [
          [
            "多种规格匹配不同需求",
            "整颗、半切与切丁等不同规格服务于差异化的终端应用。询价时请说明预期用途与所需规格。",
          ],
          [
            "核对产品核心参数",
            "详询可供尺寸、包装形式及质量检测文件。清晰的产品参数能让出口对接更顺畅高效。",
          ],
        ],
      },
      {
        title: "如何选择可靠的速冻食品出口合作伙伴",
        sections: [
          [
            "以清晰规格为基础",
            "明确产品名称、切型、尺寸、包装方式与目的市场，并核实每个订单批次的可确认交付条件。",
          ],
          [
            "明确物流与冷链分工",
            "提前沟通交期安排、冷链温控责任划分以及发运前所需的全套出口随附单证。",
          ],
        ],
      },
    ],
  }
};

const categories = ["season", "product", "company"] as const;
const covers = ["farm-to-freezer.webp", "iqf-cover.webp", "export-partner.webp"] as const;

export function getBaseJournal(locale: Locale) {
  const { articles, ...copy } = journalCopy[locale];
  return {
    copy,
    articles: articles.map((article, i) => ({
      ...article,
      id: journalIds[i],
      category: categories[i],
      image: "/images/journal/" + covers[i],
    })),
  };
}

export function getJournal(locale: Locale) {
  const base = getBaseJournal(locale);
  const cms = getCms();
  if (!cms) return {
    ...base, articles: base.articles.map((article) => ({
      ...article,
      blocks: article.sections.map((section): ArticleBlock => normalizeArticleBlock(section)),
      summary: "", imageAlt: "", seoTitle: "", seoDescription: "",
      locales: Object.keys(languageNames) as Locale[],
    })),
  };
  const articles = cms.articles.filter((article) => article.published).flatMap((article) => {
    const locales = (Object.keys(languageNames) as Locale[]).filter((lang) => {
      const sections = article.body[lang];
      return article.title[lang] && sections?.length && sections.every(isArticleBlockComplete);
    });
    const title = article.title[locale];
    const sections = article.body[locale];
    if (!title || !sections || !locales.includes(locale)) return [];
    const blocks = sections.map(normalizeArticleBlock);
    const firstText = blocks.find((b) => b.type === "text" || b.type === "split")?.body?.trim() ?? "";
    const autoSummary = firstText.length <= 100 ? firstText : firstText.slice(0, 100).replace(/\s+\S*$/, "") + "…";
    return [{
      id: article.slug, category: article.category, image: article.image, title, sections, blocks,
      summary: article.summary[locale]?.trim() || autoSummary,
      imageAlt: article.imageAlt[locale] ?? "",
      seoTitle: article.seoTitle[locale] ?? "", seoDescription: article.seoDescription[locale] ?? "",
      locales,
    }];
  });
  return {
    copy: {
      ...base.copy, title: contentText(cms.copy.journalTitle, locale, base.copy.title),
      intro: contentText(cms.copy.journalIntro, locale, base.copy.intro),
    },
    articles,
  };
}
