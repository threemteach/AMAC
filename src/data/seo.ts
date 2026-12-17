import type { Locale } from "@/types/locale";

type Page = [title: string, description: string];
type SeoCopy = {
  home: Page;
  about: Page;
  catalog: Page;
  fruits: Page;
  vegetables: Page;
  contact: Page;
  journal: Page;
  keywords: string[];
  product: (name: string) => [title: string, intro: string, keyword: string];
  productLabels: { formats: string; weight: string; packing: string; quote: string };
};

export const legacyHomeTitles: Record<Locale, string> = {
  en: "Egyptian IQF Frozen Fruits & Vegetables | AMAC Group",
  ar: "تصدير فواكه وخضروات مصرية مجمّدة IQF | مجموعة أماك",
  fr: "Fruits et légumes IQF d’Égypte | AMAC Group",
  de: "IQF-Tiefkühlobst und -gemüse aus Ägypten | AMAC Group",
  it: "Frutta e verdura surgelate IQF dall’Egitto | AMAC Group",
  ru: "Замороженные фрукты и овощи IQF из Египта | AMAC Group",
  zh: "埃及 IQF 速冻水果与蔬菜出口商 | AMAC Group",
};

export const seoCopy: Record<Locale, SeoCopy> = {
  en: {
    home: ["AMAC Group | Egyptian IQF Frozen Fruits & Vegetables", "AMAC Group processes and exports Egyptian IQF frozen fruits and vegetables from Alexandria. Explore strawberries, mangoes, broccoli and green beans."],
    about: ["About Us | AMAC Group — Egyptian Frozen Produce Exporter", "Meet AMAC Group, an Egyptian processor and exporter of frozen produce. Learn how we select crops, freeze them individually and prepare them for export."],
    catalog: ["IQF Frozen Fruit & Vegetable Catalog | AMAC Group", "Browse Egyptian frozen fruits and vegetables for commercial supply. Compare available cuts, sizes and packaging, and enquire about export orders."],
    fruits: ["Egyptian IQF Frozen Fruits | AMAC Group", "Explore Egyptian frozen strawberries and mangoes. View product formats and packaging details, and request a quote for export supply."],
    vegetables: ["Egyptian IQF Frozen Vegetables | AMAC Group", "Explore Egyptian frozen broccoli and green beans. Compare product specifications and contact AMAC Group about commercial supply."],
    contact: ["Contact & Export Quotes | AMAC Group Egypt", "Contact AMAC Group in Alexandria for wholesale enquiries, IQF product specifications, packaging options and export quotes."],
    journal: ["Journal | IQF, Sourcing & Frozen Produce Export", "Read AMAC Group’s articles on Egyptian crop sourcing, individual quick freezing, and working with a frozen produce export partner."],
    keywords: ["Egyptian frozen fruits and vegetables", "IQF Egypt", "frozen food exporter Egypt", "wholesale frozen produce"],
    productLabels: { formats: "Available forms", weight: "Pack weights", packing: "Packaging", quote: "Request a quote from AMAC Group." },
    product: (name) => [`${name} from Egypt for Wholesale | AMAC Group`, `${name} from Egypt for wholesale and export.`, `${name} supplier Egypt`],
  },
  ar: {
    home: ["مجموعة أماك | AMAC Group — تصدير فواكه وخضروات مصرية مجمّدة IQF", "تجهّز مجموعة أماك وتصدّر الفواكه والخضروات المصرية المجمّدة من الإسكندرية. تعرّف على الفراولة والمانجو والبروكلي والفاصوليا الخضراء."],
    about: ["من نحن | مجموعة أماك — تجهيز وتصدير المحاصيل المجمّدة", "تعرّف على مجموعة أماك المصرية ومراحل عملها من اختيار المحاصيل إلى التجميد السريع الفردي والتعبئة للأسواق الدولية."],
    catalog: ["كتالوج الفواكه والخضروات المجمّدة | مجموعة أماك", "تصفّح الفواكه والخضروات المصرية المجمّدة للتوريد التجاري، وراجع خيارات التقطيع والمقاسات والتعبئة واطلب عرض سعر."],
    fruits: ["فواكه مصرية مجمّدة IQF للتصدير | مجموعة أماك", "تعرّف على الفراولة والمانجو المجمّدة من مصر، وراجع الأشكال والتعبئة المتاحة للتوريد والتصدير."],
    vegetables: ["خضروات مصرية مجمّدة IQF للتصدير | مجموعة أماك", "تصفّح البروكلي والفاصوليا الخضراء المجمّدة من مصر، واطّلع على المواصفات وخيارات التوريد التجاري."],
    contact: ["تواصل واطلب عرض سعر للتصدير | مجموعة أماك", "تواصل مع مجموعة أماك بالإسكندرية للاستفسار عن التوريد بالجملة، ومواصفات المنتجات المجمّدة، والتعبئة وعروض أسعار التصدير."],
    journal: ["مجلة أماك | التجميد السريع وتصدير المحاصيل", "اقرأ عن اختيار المحاصيل المصرية والتجميد السريع الفردي والتعاون مع شركاء تصدير الفواكه والخضروات المجمّدة."],
    keywords: ["تصدير فواكه وخضروات مجمّدة", "تجميد سريع فردي IQF", "محاصيل مصرية مجمّدة", "توريد أغذية مجمّدة بالجملة"],
    productLabels: { formats: "الأشكال المتاحة", weight: "أوزان العبوات", packing: "التعبئة", quote: "اطلب عرض سعر من مجموعة أماك." },
    product: (name) => [`توريد ${name} من مصر للتصدير | مجموعة أماك`, `توريد ${name} من مصر بالجملة للتصدير.`, `توريد ${name} من مصر`],
  },
  fr: {
    home: ["AMAC Group | Fruits et légumes surgelés IQF d’Égypte", "AMAC Group transforme et exporte des fruits et légumes surgelés IQF depuis Alexandrie : fraises, mangues, brocolis et haricots verts."],
    about: ["À propos | AMAC Group — Exportateur égyptien de surgelés", "Découvrez AMAC Group, de la sélection des récoltes égyptiennes à la surgélation IQF et au conditionnement pour les marchés internationaux."],
    catalog: ["Catalogue de fruits et légumes IQF | AMAC Group", "Parcourez nos fruits et légumes surgelés d’Égypte. Consultez les coupes, calibres et conditionnements disponibles pour l’export."],
    fruits: ["Fruits surgelés IQF d’Égypte | AMAC Group", "Découvrez nos fraises et mangues surgelées d’Égypte. Consultez les formats disponibles et demandez un devis export."],
    vegetables: ["Légumes surgelés IQF d’Égypte | AMAC Group", "Découvrez nos brocolis et haricots verts surgelés. Consultez les caractéristiques et les options d’approvisionnement professionnel."],
    contact: ["Contact et devis export | AMAC Group Égypte", "Contactez AMAC Group à Alexandrie pour vos demandes de prix, d’approvisionnement en gros, de spécifications et de conditionnement."],
    journal: ["Journal | Surgélation IQF et export alimentaire", "Les articles d’AMAC Group sur les récoltes égyptiennes, la surgélation individuelle et le choix d’un partenaire export."],
    keywords: ["fruits et légumes surgelés d’Égypte", "surgélation IQF", "exportateur égyptien de surgelés", "surgelés en gros"],
    productLabels: { formats: "Formats", weight: "Poids des colis", packing: "Conditionnement", quote: "Demandez un devis à AMAC Group." },
    product: (name) => [`${name} d’Égypte pour l’export | AMAC Group`, `${name} d’Égypte pour le commerce de gros.`, `fournisseur de ${name.toLowerCase()} en Égypte`],
  },
  de: {
    home: ["AMAC Group | IQF-Tiefkühlobst und -gemüse aus Ägypten", "AMAC Group verarbeitet und exportiert IQF-Tiefkühlobst und -gemüse aus Alexandria: Erdbeeren, Mangos, Brokkoli und grüne Bohnen."],
    about: ["Über uns | AMAC Group — Tiefkühlexport aus Ägypten", "Lernen Sie AMAC Group kennen: von der Auswahl ägyptischer Ernten über das IQF-Gefrieren bis zur Verpackung für internationale Märkte."],
    catalog: ["IQF-Produktkatalog für Obst und Gemüse | AMAC Group", "Entdecken Sie Tiefkühlobst und -gemüse aus Ägypten. Vergleichen Sie verfügbare Schnittformen, Größen und Verpackungen für den Export."],
    fruits: ["IQF-Tiefkühlobst aus Ägypten | AMAC Group", "Entdecken Sie tiefgekühlte Erdbeeren und Mangos aus Ägypten. Prüfen Sie die verfügbaren Formate und fragen Sie ein Exportangebot an."],
    vegetables: ["IQF-Tiefkühlgemüse aus Ägypten | AMAC Group", "Entdecken Sie tiefgekühlten Brokkoli und grüne Bohnen aus Ägypten. Informieren Sie sich über Produktspezifikationen und Lieferoptionen."],
    contact: ["Kontakt und Exportanfragen | AMAC Group Ägypten", "Kontaktieren Sie AMAC Group in Alexandria für Großhandelsanfragen, Produktspezifikationen, Verpackungsoptionen und Exportangebote."],
    journal: ["Journal | IQF, Beschaffung und Tiefkühlexport", "Lesen Sie über ägyptische Ernten, das einzelne Schnellgefrieren und die Zusammenarbeit mit einem Exportpartner für Tiefkühlprodukte."],
    keywords: ["Tiefkühlobst und Tiefkühlgemüse aus Ägypten", "IQF-Tiefkühlprodukte", "Tiefkühlexport Ägypten", "Tiefkühlware Großhandel"],
    productLabels: { formats: "Schnittformen", weight: "Packungsgewichte", packing: "Verpackung", quote: "Fragen Sie ein Angebot bei AMAC Group an." },
    product: (name) => [`${name} aus Ägypten für den Großhandel | AMAC Group`, `${name} aus Ägypten für Großhandel und Export.`, `${name} Lieferant Ägypten`],
  },
  it: {
    home: ["AMAC Group | Frutta e verdura surgelate IQF dall’Egitto", "AMAC Group lavora ed esporta frutta e verdura surgelate IQF da Alessandria d’Egitto: fragole, mango, broccoli e fagiolini."],
    about: ["Chi siamo | AMAC Group — Esportatore egiziano di surgelati", "Scopri AMAC Group, dalla selezione dei raccolti egiziani alla surgelazione individuale IQF e al confezionamento per l’export."],
    catalog: ["Catalogo frutta e verdura surgelate IQF | AMAC Group", "Esplora i surgelati egiziani per la fornitura professionale. Consulta tagli, pezzature e imballaggi disponibili per l’export."],
    fruits: ["Frutta surgelata IQF dall’Egitto | AMAC Group", "Scopri fragole e mango surgelati dall’Egitto. Consulta i formati disponibili e richiedi un preventivo per l’esportazione."],
    vegetables: ["Verdura surgelata IQF dall’Egitto | AMAC Group", "Scopri broccoli e fagiolini surgelati dall’Egitto. Consulta le schede prodotto e chiedi informazioni sulla fornitura all’ingrosso."],
    contact: ["Contatti e preventivi export | AMAC Group Egitto", "Contatta AMAC Group ad Alessandria d’Egitto per forniture all’ingrosso, specifiche tecniche, imballaggi e preventivi export."],
    journal: ["Journal | Surgelazione IQF e filiera dei surgelati", "Gli articoli di AMAC Group sui raccolti egiziani, la surgelazione individuale IQF e la scelta di un partner per l’export."],
    keywords: ["frutta e verdura surgelate egiziane", "surgelazione IQF", "export surgelati Egitto", "surgelati all’ingrosso"],
    productLabels: { formats: "Formati", weight: "Pesi delle confezioni", packing: "Confezioni", quote: "Richiedi un preventivo ad AMAC Group." },
    product: (name) => [`${name} dall’Egitto per l’export | AMAC Group`, `${name} dall’Egitto per la fornitura all’ingrosso.`, `fornitore di ${name.toLowerCase()} dall’Egitto`],
  },
  ru: {
    home: ["AMAC Group | Замороженные фрукты и овощи IQF из Египта", "AMAC Group перерабатывает и экспортирует продукцию IQF из Александрии: замороженную клубнику, манго, брокколи и стручковую фасоль."],
    about: ["О компании | AMAC Group — Экспорт замороженной продукции", "Узнайте, как AMAC Group отбирает египетский урожай, применяет индивидуальную быструю заморозку и готовит продукцию к экспорту."],
    catalog: ["Каталог замороженных фруктов и овощей IQF | AMAC Group", "Изучите египетские замороженные фрукты и овощи для оптовых поставок, доступные виды нарезки, размеры и варианты упаковки."],
    fruits: ["Замороженные фрукты IQF из Египта | AMAC Group", "Замороженная клубника и манго из Египта. Ознакомьтесь с доступными форматами и запросите условия экспортной поставки."],
    vegetables: ["Замороженные овощи IQF из Египта | AMAC Group", "Замороженная брокколи и стручковая фасоль из Египта. Ознакомьтесь со спецификациями и возможностями оптовых поставок."],
    contact: ["Контакты и запрос цены на экспорт | AMAC Group", "Свяжитесь с AMAC Group в Александрии по вопросам оптовых поставок, характеристик продукции, упаковки и экспортных цен."],
    journal: ["Журнал | IQF и экспорт замороженной продукции", "Статьи AMAC Group о египетском урожае, индивидуальной быстрой заморозке и выборе партнёра для экспортных поставок."],
    keywords: ["замороженные фрукты и овощи из Египта", "индивидуальная быстрая заморозка IQF", "экспорт замороженных продуктов", "замороженные продукты оптом"],
    productLabels: { formats: "Форматы", weight: "Вес упаковки", packing: "Упаковка", quote: "Запросите предложение у AMAC Group." },
    product: (name) => [`${name} оптом из Египта | AMAC Group`, `${name} из Египта оптом на экспорт.`, `${name} оптом из Египта`],
  },
  zh: {
    home: ["AMAC Group | 埃及 IQF 速冻水果与蔬菜出口商", "AMAC Group 总部位于埃及亚历山大港，专业加工与出口 IQF 速冻果蔬：冷冻草莓、芒果、西兰花、四季豆等。"],
    about: ["关于我们 | AMAC Group — 埃及速冻果蔬出口企业", "了解 AMAC Group：从埃及当季原料甄选到单体快速冷冻（IQF）工艺与国际标准出口包装。"],
    catalog: ["IQF 速冻果蔬产品目录 | AMAC Group", "浏览适合大宗批发与出口采购的埃及速冻水果和蔬菜，查看可供切型、规格尺寸与包装方式。"],
    fruits: ["埃及 IQF 速冻水果 | AMAC Group", "探索埃及速冻草莓与芒果产品，查看可供规格并在线索取出口报价。"],
    vegetables: ["埃及 IQF 速冻蔬菜 | AMAC Group", "查看埃及速冻西兰花与四季豆产品参数，咨询大宗冷链出口供货方案。"],
    contact: ["联系我们与出口询价 | AMAC Group", "联系位于埃及亚历山大港的 AMAC Group 团队，咨询大宗供货、产品规格、定制包装及出口报价。"],
    journal: ["行业期刊 | IQF 速冻工艺与食品出口", "阅读 AMAC Group 关于埃及农产采收季、单体速冻技术及出口合作指南的专题文章。"],
    keywords: ["埃及速冻果蔬", "IQF 单体速冻", "埃及冷冻食品出口商", "速冻水果蔬菜批发"],
    productLabels: { formats: "切型规格", weight: "包装重量", packing: "包装形式", quote: "向 AMAC Group 索取报价。" },
    product: (name) => [`埃及批发出口 ${name} | AMAC Group`, `源自埃及的大宗出口 ${name}，支持定制规格与冷链供应。`, `埃及 ${name} 供应商`],
  },
};
