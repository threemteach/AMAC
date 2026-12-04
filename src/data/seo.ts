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

export const seoCopy: Record<Locale, SeoCopy> = {
  en: {
    home: ["Egyptian IQF Frozen Fruits & Vegetables | AMAC Group", "AMAC Group processes and exports Egyptian IQF frozen fruits and vegetables from Alexandria. Explore strawberries, mangoes, broccoli and green beans."],
    about: ["About AMAC Group | Egyptian Frozen Produce Exporter", "Meet AMAC Group, an Egyptian processor and exporter of frozen produce. Learn how we select crops, freeze them individually and prepare them for export."],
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
    home: ["تصدير فواكه وخضروات مصرية مجمّدة IQF | مجموعة أماك", "تجهّز مجموعة أماك وتصدّر الفواكه والخضروات المصرية المجمّدة من الإسكندرية. تعرّف على الفراولة والمانجو والبروكلي والفاصوليا الخضراء."],
    about: ["عن مجموعة أماك | تجهيز وتصدير المحاصيل المجمّدة", "تعرّف على مجموعة أماك المصرية ومراحل عملها من اختيار المحاصيل إلى التجميد السريع الفردي والتعبئة للأسواق الدولية."],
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
    home: ["Fruits et légumes IQF d’Égypte | AMAC Group", "AMAC Group transforme et exporte des fruits et légumes surgelés IQF depuis Alexandrie : fraises, mangues, brocolis et haricots verts."],
    about: ["À propos d’AMAC Group | Exportateur égyptien de surgelés", "Découvrez AMAC Group, de la sélection des récoltes égyptiennes à la surgélation IQF et au conditionnement pour les marchés internationaux."],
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
    home: ["IQF-Tiefkühlobst und -gemüse aus Ägypten | AMAC Group", "AMAC Group verarbeitet und exportiert IQF-Tiefkühlobst und -gemüse aus Alexandria: Erdbeeren, Mangos, Brokkoli und grüne Bohnen."],
    about: ["Über AMAC Group | Tiefkühlexport aus Ägypten", "Lernen Sie AMAC Group kennen: von der Auswahl ägyptischer Ernten über das IQF-Gefrieren bis zur Verpackung für internationale Märkte."],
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
    home: ["Frutta e verdura surgelate IQF dall’Egitto | AMAC Group", "AMAC Group lavora ed esporta frutta e verdura surgelate IQF da Alessandria d’Egitto: fragole, mango, broccoli e fagiolini."],
    about: ["Chi siamo | AMAC Group, esportatore egiziano di surgelati", "Scopri AMAC Group, dalla selezione dei raccolti egiziani alla surgelazione individuale IQF e al confezionamento per l’export."],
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
    home: ["Замороженные фрукты и овощи IQF из Египта | AMAC Group", "AMAC Group перерабатывает и экспортирует продукцию IQF из Александрии: замороженную клубнику, манго, брокколи и стручковую фасоль."],
    about: ["О компании AMAC Group | Экспорт замороженной продукции", "Узнайте, как AMAC Group отбирает египетский урожай, применяет индивидуальную быструю заморозку и готовит продукцию к экспорту."],
    catalog: ["Каталог замороженных фруктов и овощей IQF | AMAC Group", "Изучите египетские замороженные фрукты и овощи для оптовых поставок, доступные виды нарезки, размеры и варианты упаковки."],
    fruits: ["Замороженные фрукты IQF из Египта | AMAC Group", "Замороженная клубника и манго из Египта. Ознакомьтесь с доступными форматами и запросите условия экспортной поставки."],
    vegetables: ["Замороженные овощи IQF из Египта | AMAC Group", "Замороженная брокколи и стручковая фасоль из Египта. Ознакомьтесь со спецификациями и возможностями оптовых поставок."],
    contact: ["Контакты и запрос цены на экспорт | AMAC Group", "Свяжитесь с AMAC Group в Александрии по вопросам оптовых поставок, характеристик продукции, упаковки и экспортных цен."],
    journal: ["Журнал | IQF и экспорт замороженной продукции", "Статьи AMAC Group о египетском урожае, индивидуальной быстрой заморозке и выборе партнёра для экспортных поставок."],
    keywords: ["замороженные фрукты и овощи из Египта", "индивидуальная быстрая заморозка IQF", "экспорт замороженных продуктов", "замороженные продукты оптом"],
    productLabels: { formats: "Форматы", weight: "Вес упаковки", packing: "Упаковка", quote: "Запросите предложение у AMAC Group." },
    product: (name) => [`${name} оптом из Египта | AMAC Group`, `${name} из Египта оптом на экспорт.`, `${name} оптом из Египта`],
  },
  es: {
    home: ["Frutas y verduras congeladas IQF de Egipto | AMAC Group", "AMAC Group procesa y exporta frutas y verduras congeladas IQF desde Alejandría: fresas, mangos, brócoli y judías verdes."],
    about: ["Sobre AMAC Group | Exportador egipcio de congelados", "Conoce a AMAC Group, desde la selección de cosechas egipcias hasta la congelación rápida individual y el envasado para exportación."],
    catalog: ["Catálogo de frutas y verduras IQF | AMAC Group", "Explora frutas y verduras congeladas de Egipto para el suministro mayorista. Consulta los formatos, calibres y envases disponibles."],
    fruits: ["Frutas congeladas IQF de Egipto | AMAC Group", "Descubre fresas y mangos congelados de Egipto. Consulta los formatos disponibles y solicita una cotización de exportación."],
    vegetables: ["Verduras congeladas IQF de Egipto | AMAC Group", "Consulta las especificaciones del brócoli y las judías verdes congeladas de Egipto y pregunta por el suministro al por mayor."],
    contact: ["Contacto y cotizaciones de exportación | AMAC Group", "Contacta con AMAC Group en Alejandría para consultar suministros mayoristas, fichas de producto, envasado y cotizaciones de exportación."],
    journal: ["Revista | Congelación IQF y exportación de alimentos", "Lee los artículos de AMAC Group sobre cosechas egipcias, congelación rápida individual y colaboración con socios exportadores."],
    keywords: ["frutas y verduras congeladas de Egipto", "congelación rápida individual IQF", "exportador egipcio de congelados", "congelados al por mayor"],
    productLabels: { formats: "Formatos", weight: "Pesos de envase", packing: "Envasado", quote: "Solicita una cotización a AMAC Group." },
    product: (name) => [`${name} de Egipto al por mayor | AMAC Group`, `${name} de Egipto para suministro mayorista y exportación.`, `proveedor de ${name.toLowerCase()} de Egipto`],
  },
};
