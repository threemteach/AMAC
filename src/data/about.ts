import type { Locale } from "@/i18n/config";
import { contentText, getCms, lines } from "@/services/content.service";

type Card = [title: string, description: string];

export type AboutCopy = {
  title: string;
  intro: string;
  companyHeading: string;
  company: string[];
  pillarsLabel: string;
  pillars: [Card, Card, Card];
  valuesHeading: string;
  values: [Card, Card, Card, Card];
  processHeading: [string, string];
  steps: [Card, Card, Card, Card, Card];
  contactHeading: [string, string];
  contactDescription: string;
  partner: string;
};

export function getAboutCopy(locale: Locale) {
  const base = aboutCopy[locale];
  const cms = getCms();
  const copy = cms?.copy;
  return {
    ...base,
    title: contentText(copy?.aboutTitle, locale, base.title),
    intro: contentText(copy?.aboutIntro, locale, base.intro),
    companyHeading: contentText(copy?.companyHeading, locale, base.companyHeading),
    company: copy?.companyBody?.[locale]?.split(/\r?\n\s*\r?\n/).map((paragraph) => paragraph.trim()).filter(Boolean) ?? base.company,
    valuesHeading: contentText(copy?.valuesHeading, locale, base.valuesHeading),
    values: (cms?.blocks.aboutValues[locale] ?? base.values) as AboutCopy["values"],
    steps: cms?.blocks.aboutSteps[locale] ?? base.steps,
    processHeading: copy?.aboutProcessHeading?.[locale] ? lines(copy.aboutProcessHeading[locale]) : base.processHeading,
    contactHeading: copy?.aboutContactHeading?.[locale] ? lines(copy.aboutContactHeading[locale]) : base.contactHeading,
    contactDescription: contentText(copy?.aboutContactDescription, locale, base.contactDescription),
    partner: contentText(copy?.aboutPartner, locale, base.partner),
  };
}

export const aboutCopy: Record<Locale, AboutCopy> = {
  en: {
    title: "Rooted in Nature. Driven by Quality.",
    intro: "AMAC GROUP is a specialized Egyptian company engaged in the processing and export of frozen fruits and vegetables, committed to delivering high-quality products from Egypt to international markets.",
    companyHeading: "Who We Are",
    company: [
      "Through our experience in the food industry and our collaboration with farms and processing facilities under professional technical supervision, we maintain quality throughout every stage of the production process — from carefully selecting fresh crops to advanced Individual Quick Freezing (IQF), packaging, and storage in accordance with international market requirements.",
      "Our diverse product range includes frozen strawberries, mangoes, broccoli, cauliflower, artichokes, green beans, peas, sweet corn, carrots, and many other fruits and vegetables.",
      "At AMAC GROUP, we believe that quality, reliability, and commitment are the foundations of successful and long-term business relationships. We strive to meet our customers' needs through flexible supply solutions, customized packaging options, and products tailored to different market requirements.",
      "Our vision is to become a trusted partner in global markets, bringing the finest Egyptian agricultural products to the world."
    ],
    pillarsLabel: "Our Strategic Pillars",
    pillars: [
      ["Quality First", "Maintaining high product quality through careful monitoring of every stage of processing, freezing, and packaging."],
      ["Reliable Supply", "Providing a diverse range of products and flexible quantities to meet our customers' needs."],
      ["Global Reach", "Building long-term business partnerships and expanding our presence in international markets."]
    ],
    valuesHeading: "Our Core Values",
    values: [
      [
        "Trust & Integrity",
        "Building lasting relationships through transparency and commitment."
      ],
      [
        "Uncompromising Quality",
        "Quality at every stage, from sourcing to delivery."
      ],
      [
        "Sustainability",
        "Promoting responsible practices for a better future."
      ],
      [
        "Global Excellence",
        "Meeting the evolving demands of international markets."
      ]
    ],
    processHeading: [
      "From Farm to",
      "Global Markets"
    ],
    steps: [
      [
        "Careful Sourcing",
        "Selecting high-quality fruits and vegetables."
      ],
      [
        "Advanced Processing",
        "Preparing products with a focus on quality and food safety."
      ],
      [
        "Precision Freezing",
        "Preserving natural freshness, flavor and nutritional value."
      ],
      [
        "Professional Packaging",
        "Protecting product quality throughout the supply chain."
      ],
      [
        "Global Export",
        "Connecting our products with international markets."
      ]
    ],
    contactHeading: [
      "Growing Together. Delivering",
      "Excellence Worldwide."
    ],
    contactDescription: "Partner with AMAC GROUP and discover a world of quality, reliability, and exceptional frozen food solutions.",
    partner: "Become Our Partner"
  },
  ar: {
    title: "جذور في الطبيعة. والتزام بالجودة.",
    intro: "AMAC GROUP هي شركة مصرية متخصصة في تصنيع وتصدير الفواكه والخضروات المجمدة، ملتزمة بتقديم منتجات عالية الجودة من مصر إلى الأسواق العالمية.",
    companyHeading: "من نحن",
    company: [
      "من خلال خبرتنا في قطاع الصناعات الغذائية وتعاوننا مع المزارع ومصانع التجهيز تحت إشراف فني متخصص، نحافظ على الجودة في كل مرحلة من مراحل الإنتاج — بدءاً من الانتقاء الدقيق للمحاصيل الطازجة وصولاً إلى التجميد السريع الفردي المتقدم (IQF) والتعبئة والتخزين وفقاً لمتطلبات الأسواق الدولية.",
      "تشمل تشكيلتنا المتنوعة الفراولة المجمدة، المانجو، البروكلي، القرنبيط، الخرشوف، الفاصوليا الخضراء، البسلة، الذرة الحلوة، الجزر، والعديد من الفواكه والخضروات الأخرى.",
      "في AMAC GROUP، نؤمن بأن الجودة والاعتمادية والالتزام هي الأساس لبناء علاقات عمل ناجحة وطويلة الأمد، ونسعى لتلبية احتياجات عملائنا عبر حلول توريد مرنة وخيارات تعبئة مخصصة ومنتجات تناسب متطلبات كل سوق.",
      "رؤيتنا هي أن نصبح شريكاً موثوقاً في الأسواق العالمية، وننقل أجود المنتجات الزراعية المصرية إلى العالم."
    ],
    pillarsLabel: "ركائزنا الأساسية",
    pillars: [
      ["الجودة أولاً", "الحفاظ على أعلى مستويات جودة المنتج من خلال المراقبة الدقيقة لكل مرحلة من مراحل التجهيز والتجميد والتعبئة."],
      ["توريد موثوق", "توفير تشكيلة متنوعة من المنتجات وبكميات مرنة تلبي احتياجات عملائنا."],
      ["انتشار عالمي", "بناء شراكات تجارية طويلة الأمد وتوسيع حضورنا في الأسواق الدولية."]
    ],
    valuesHeading: "قيمنا الأساسية",
    values: [
      [
        "الثقة والنزاهة",
        "نبني علاقات تدوم من خلال الشفافية والالتزام."
      ],
      [
        "جودة بلا تنازل",
        "نلتزم بالجودة في كل مرحلة، من اختيار المحصول إلى التسليم."
      ],
      [
        "الاستدامة",
        "نشجّع الممارسات المسؤولة لبناء مستقبل أفضل."
      ],
      [
        "تميّز عالمي",
        "نواكب الاحتياجات المتغيّرة للأسواق العالمية."
      ]
    ],
    processHeading: [
      "من المزرعة",
      "إلى الأسواق العالمية"
    ],
    steps: [
      [
        "اختيار بعناية",
        "نختار فواكه وخضروات عالية الجودة."
      ],
      [
        "تجهيز متقدّم",
        "نجهّز المنتجات مع التركيز على الجودة وسلامة الغذاء."
      ],
      [
        "تجميد دقيق",
        "نحافظ على الطزاجة والنكهة والقيمة الغذائية."
      ],
      [
        "تعبئة احترافية",
        "نحمي جودة المنتجات على امتداد سلسلة التوريد."
      ],
      [
        "تصدير عالمي",
        "نوصل منتجاتنا إلى الأسواق العالمية."
      ]
    ],
    contactHeading: [
      "ننمو معًا.",
      "ونوصل الجودة إلى العالم."
    ],
    contactDescription: "تعاون مع مجموعة أماك واكتشف منتجات مجمّدة عالية الجودة يمكنك الاعتماد عليها.",
    partner: "كن شريكنا"
  },
  fr: {
    title: "Ancrés dans la nature. Guidés par la qualité.",
    intro: "AMAC GROUP est une entreprise égyptienne spécialisée dans la transformation et l’exportation de fruits et légumes surgelés, engagée à livrer des produits de haute qualité d’Égypte vers les marchés internationaux.",
    companyHeading: "Qui sommes-nous ?",
    company: [
      "Grâce à notre expérience dans l’industrie agroalimentaire et à notre collaboration avec des fermes et des sites de transformation sous supervision technique professionnelle, nous maintenons la qualité à chaque étape — de la sélection des cultures fraîches jusqu’à la surgélation rapide individuelle (IQF), l’emballage et le stockage selon les exigences internationales.",
      "Notre gamme variée comprend des fraises surgelées, mangues, brocolis, choux-fleurs, artichauts, haricots verts, petits pois, maïs doux, carottes et bien d’autres fruits et légumes.",
      "Chez AMAC GROUP, nous sommes convaincus que la qualité, la fiabilité et l’engagement sont les fondements de partenariats durables, grâce à des solutions d’approvisionnement flexibles et un conditionnement sur mesure.",
      "Notre vision est de devenir un partenaire de confiance sur les marchés mondiaux, en apportant les meilleurs produits agricoles égyptiens au monde."
    ],
    pillarsLabel: "Nos Piliers Stratégiques",
    pillars: [
      ["La Qualité d’Abord", "Maintenir une qualité élevée grâce à un suivi rigoureux de chaque étape de transformation, de surgélation et de conditionnement."],
      ["Approvisionnement Fiable", "Fournir une gamme diversifiée de produits et des quantités flexibles adaptées aux besoins de nos clients."],
      ["Portée Mondiale", "Bâtir des partenariats durables et renforcer notre présence sur les marchés internationaux."]
    ],
    valuesHeading: "Nos valeurs",
    values: [
      [
        "Confiance et intégrité",
        "Des relations durables fondées sur la transparence et l’engagement."
      ],
      [
        "Qualité sans compromis",
        "La qualité à chaque étape, de l’approvisionnement à la livraison."
      ],
      [
        "Durabilité",
        "Des pratiques responsables pour un avenir meilleur."
      ],
      [
        "Excellence mondiale",
        "Répondre aux besoins changeants des marchés internationaux."
      ]
    ],
    processHeading: [
      "De la ferme",
      "aux marchés mondiaux"
    ],
    steps: [
      [
        "Sélection rigoureuse",
        "Sélectionner des fruits et légumes de qualité."
      ],
      [
        "Préparation avancée",
        "Préparer les produits en privilégiant la qualité et la sécurité alimentaire."
      ],
      [
        "Surgélation de précision",
        "Préserver la fraîcheur, le goût et la valeur nutritionnelle."
      ],
      [
        "Conditionnement professionnel",
        "Protéger la qualité des produits tout au long de la chaîne logistique."
      ],
      [
        "Exportation mondiale",
        "Relier nos produits aux marchés internationaux."
      ]
    ],
    contactHeading: [
      "Grandir ensemble.",
      "Livrer l’excellence partout dans le monde."
    ],
    contactDescription: "Travaillez avec AMAC Group et découvrez des produits surgelés fiables et de qualité.",
    partner: "Devenez notre partenaire"
  },
  de: {
    title: "In der Natur verwurzelt. Der Qualität verpflichtet.",
    intro: "AMAC GROUP ist ein spezialisiertes ägyptisches Unternehmen für die Verarbeitung und den Export von tiefgekühltem Obst und Gemüse höchster Qualität für internationale Märkte.",
    companyHeading: "Wer wir sind",
    company: [
      "Durch unsere Erfahrung in der Lebensmittelbranche und die Zusammenarbeit mit Farmen und Verarbeitungsbetrieben unter fachlicher technischer Leitung sichern wir Qualität in jedem Produktionsschritt — von der sorgfältigen Ernteauswahl bis zu modernem IQF-Frosten, Verpackung und Lagerung nach internationalen Standards.",
      "Unser vielfältiges Sortiment umfasst tiefgekühlte Erdbeeren, Mangos, Brokkoli, Blumenkohl, Artischocken, grüne Bohnen, Erbsen, Zuckermais, Karotten sowie viele weitere Obst- und Gemüsesorten.",
      "Bei AMAC GROUP sind Qualität, Zuverlässigkeit und Verbindlichkeit die Grundlage langfristiger Geschäftsbeziehungen, unterstützt durch flexible Lieferlösungen und maßgeschneiderte Verpackungsoptionen.",
      "Unsere Vision ist es, ein vertrauenswürdiger Partner auf den Weltmärkten zu werden und die besten ägyptischen Agrarprodukte weltweit anzubieten."
    ],
    pillarsLabel: "Unsere Strategischen Säulen",
    pillars: [
      ["Qualität Zuerst", "Sicherung höchster Produktqualität durch sorgfältige Überwachung jeder Phase von Verarbeitung, Tiefkühlung und Verpackung."],
      ["Zuverlässige Versorgung", "Bereitstellung eines vielfältigen Produktsortiments und flexibler Mengen für die Anforderungen unserer Kunden."],
      ["Globale Reichweite", "Aufbau langfristiger Geschäftspartnerschaften und Ausbau unserer Präsenz auf internationalen Märkten."]
    ],
    valuesHeading: "Unsere Werte",
    values: [
      [
        "Vertrauen und Integrität",
        "Dauerhafte Beziehungen durch Transparenz und Verbindlichkeit."
      ],
      [
        "Kompromisslose Qualität",
        "Qualität in jeder Phase, von der Beschaffung bis zur Lieferung."
      ],
      [
        "Nachhaltigkeit",
        "Verantwortungsvolles Handeln für eine bessere Zukunft."
      ],
      [
        "Weltweite Exzellenz",
        "Wir reagieren auf die sich wandelnden Anforderungen internationaler Märkte."
      ]
    ],
    processHeading: [
      "Vom Feld",
      "auf die Weltmärkte"
    ],
    steps: [
      [
        "Sorgfältige Auswahl",
        "Hochwertiges Obst und Gemüse auswählen."
      ],
      [
        "Moderne Verarbeitung",
        "Produkte mit Blick auf Qualität und Lebensmittelsicherheit verarbeiten."
      ],
      [
        "Präzise Tiefkühlung",
        "Natürliche Frische, Geschmack und Nährwert erhalten."
      ],
      [
        "Professionelle Verpackung",
        "Die Produktqualität entlang der Lieferkette schützen."
      ],
      [
        "Weltweiter Export",
        "Unsere Produkte auf internationale Märkte bringen."
      ]
    ],
    contactHeading: [
      "Gemeinsam wachsen.",
      "Weltweit Qualität liefern."
    ],
    contactDescription: "Arbeiten Sie mit AMAC Group zusammen und entdecken Sie zuverlässige Tiefkühlprodukte von hoher Qualität.",
    partner: "Werden Sie unser Partner"
  },
  it: {
    title: "Radicati nella natura. Guidati dalla qualità.",
    intro: "AMAC GROUP è un’azienda egiziana specializzata nella lavorazione ed esportazione di frutta e verdura surgelate di alta qualità dall’Egitto verso i mercati internazionali.",
    companyHeading: "Chi siamo",
    company: [
      "Grazie alla nostra esperienza nel settore alimentare e alla collaborazione con aziende agricole e stabilimenti sotto supervisione tecnica professionale, garantiamo la qualità in ogni fase — dalla selezione delle colture fresche fino alla surgelazione rapida individuale (IQF), al confezionamento e allo stoccaggio secondo gli standard internazionali.",
      "La nostra gamma comprende fragole surgelate, mango, broccoli, cavolfiori, carciofi, fagiolini, piselli, mais dolce, carote e molti altri prodotti ortofrutticoli.",
      "In AMAC GROUP crediamo che qualità, affidabilità e impegno siano le basi di rapporti commerciali duraturi, offrendo soluzioni di fornitura flessibili e imballaggi personalizzati.",
      "La nostra visione è diventare un partner di fiducia sui mercati globali, portando nel mondo i migliori prodotti agricoli egiziani."
    ],
    pillarsLabel: "I Nostri Pilastri Strategici",
    pillars: [
      ["Qualità al Primo Posto", "Mantenere un’elevata qualità del prodotto attraverso un controllo attento di ogni fase di lavorazione, surgelazione e confezionamento."],
      ["Fornitura Affidabile", "Offrire una gamma diversificata di prodotti e quantità flessibili per soddisfare le esigenze dei clienti."],
      ["Presenza Globale", "Costruire partnership commerciali durature ed espandere la nostra presenza nei mercati internazionali."]
    ],
    valuesHeading: "I nostri valori",
    values: [
      [
        "Fiducia e integrità",
        "Costruiamo relazioni durature con trasparenza e impegno."
      ],
      [
        "Qualità senza compromessi",
        "Qualità in ogni fase, dall’approvvigionamento alla consegna."
      ],
      [
        "Sostenibilità",
        "Promuoviamo pratiche responsabili per un futuro migliore."
      ],
      [
        "Eccellenza globale",
        "Rispondiamo alle esigenze dei mercati internazionali in evoluzione."
      ]
    ],
    processHeading: [
      "Dai campi",
      "ai mercati mondiali"
    ],
    steps: [
      [
        "Selezione accurata",
        "Selezionare frutta e verdura di alta qualità."
      ],
      [
        "Lavorazione avanzata",
        "Preparare i prodotti con attenzione alla qualità e alla sicurezza alimentare."
      ],
      [
        "Surgelazione di precisione",
        "Preservare freschezza, sapore e valore nutrizionale."
      ],
      [
        "Confezionamento professionale",
        "Proteggere la qualità lungo tutta la filiera."
      ],
      [
        "Esportazione globale",
        "Portare i nostri prodotti sui mercati internazionali."
      ]
    ],
    contactHeading: [
      "Crescere insieme.",
      "Portare l’eccellenza nel mondo."
    ],
    contactDescription: "Collabora con AMAC Group e scopri prodotti surgelati di qualità su cui puoi contare.",
    partner: "Diventa nostro partner"
  },
  ru: {
    title: "Природная основа. Стремление к качеству.",
    intro: "AMAC GROUP — специализированная египетская компания по переработке и экспорту замороженных фруктов и овощей высокого качества на международные рынки.",
    companyHeading: "О компании",
    company: [
      "Благодаря опыту в пищевой отрасли и сотрудничеству с фермами и перерабатывающими предприятиями под профессиональным техническим контролем мы поддерживаем качество на каждом этапе — от отбора свежих урожаев до современной шоковой заморозки (IQF), упаковки и хранения по международным стандартам.",
      "Наш ассортимент включает замороженную клубнику, манго, брокколи, цветную капусту, артишоки, стручковую фасоль, горошек, сладкую кукурузу, морковь и многие другие фрукты и овощи.",
      "В AMAC GROUP мы уверены, что качество, надёжность и ответственность — основа долгосрочного партнёрства, и предлагаем гибкие условия поставок и индивидуальную упаковку.",
      "Наша цель — стать надёжным партнёром на мировых рынках, поставляя лучшую египетскую сельскохозяйственную продукцию по всему миру."
    ],
    pillarsLabel: "Наши ключевые принципы",
    pillars: [
      ["Качество прежде всего", "Поддержание высокого качества продукции за счёт тщательного контроля каждого этапа переработки, заморозки и упаковки."],
      ["Надёжные поставки", "Широкий ассортимент продукции и гибкие объёмы поставок для удовлетворения потребностей клиентов."],
      ["Глобальное присутствие", "Построение долгосрочных деловых партнёрств и расширение присутствия на международных рынках."]
    ],
    valuesHeading: "Наши ценности",
    values: [
      [
        "Доверие и честность",
        "Долгосрочные отношения на основе открытости и ответственности."
      ],
      [
        "Качество без компромиссов",
        "Качество на каждом этапе, от выбора сырья до поставки."
      ],
      [
        "Устойчивое развитие",
        "Ответственный подход ради лучшего будущего."
      ],
      [
        "Международный уровень",
        "Мы отвечаем на меняющиеся потребности мировых рынков."
      ]
    ],
    processHeading: [
      "От фермы",
      "до мировых рынков"
    ],
    steps: [
      [
        "Тщательный отбор",
        "Отбираем качественные фрукты и овощи."
      ],
      [
        "Современная обработка",
        "Уделяем внимание качеству и безопасности продуктов."
      ],
      [
        "Точная заморозка",
        "Сохраняем свежесть, вкус и пищевую ценность."
      ],
      [
        "Профессиональная упаковка",
        "Защищаем качество продукции по всей цепочке поставок."
      ],
      [
        "Мировой экспорт",
        "Поставляем продукцию на международные рынки."
      ]
    ],
    contactHeading: [
      "Растём вместе.",
      "Поставляем качественную продукцию по всему миру."
    ],
    contactDescription: "Станьте партнёром AMAC Group и откройте для себя качественные замороженные продукты.",
    partner: "Станьте нашим партнёром"
  },
  es: {
    title: "Con raíces en la naturaleza y compromiso con la calidad.",
    intro: "AMAC GROUP es una empresa egipcia especializada en el procesamiento y exportación de frutas y verduras congeladas de alta calidad desde Egipto hacia los mercados internacionales.",
    companyHeading: "Quiénes somos",
    company: [
      "Gracias a nuestra experiencia en la industria alimentaria y nuestra colaboración con fincas y plantas de procesamiento bajo supervisión técnica profesional, mantenemos la calidad en cada etapa — desde la selección de cultivos frescos hasta la ultracongelación individual (IQF), el envasado y el almacenamiento según estándares internacionales.",
      "Nuestra variada gama incluye fresas congeladas, mangos, brócoli, coliflor, alcachofas, judías verdes, guisantes, maíz dulce, zanahorias y muchas otras frutas y verduras.",
      "En AMAC GROUP creemos que la calidad, la fiabilidad y el compromiso son la base de relaciones comerciales duraderas, ofreciendo suministro flexible y envases adaptados a cada mercado.",
      "Nuestra visión es consolidarnos como un socio de confianza en los mercados globales, llevando los mejores productos agrícolas egipcios al mundo."
    ],
    pillarsLabel: "Nuestros Pilares Estratégicos",
    pillars: [
      ["Calidad Primero", "Mantener una alta calidad del producto mediante un control cuidadoso en cada etapa de procesamiento, congelación y envasado."],
      ["Suministro Confiable", "Ofrecer una variada gama de productos y cantidades flexibles para satisfacer las necesidades de nuestros clientes."],
      ["Alcance Global", "Construir alianzas comerciales duraderas y ampliar nuestra presencia en los mercados internacionales."]
    ],
    valuesHeading: "Nuestros valores",
    values: [
      [
        "Confianza e integridad",
        "Construimos relaciones duraderas con transparencia y compromiso."
      ],
      [
        "Calidad sin concesiones",
        "Calidad en cada etapa, desde el origen hasta la entrega."
      ],
      [
        "Sostenibilidad",
        "Promovemos prácticas responsables para un futuro mejor."
      ],
      [
        "Excelencia global",
        "Respondemos a las necesidades cambiantes de los mercados internacionales."
      ]
    ],
    processHeading: [
      "Del campo",
      "a los mercados mundiales"
    ],
    steps: [
      [
        "Selección cuidadosa",
        "Seleccionar frutas y verduras de alta calidad."
      ],
      [
        "Procesamiento avanzado",
        "Preparar los productos con atención a la calidad y a la seguridad alimentaria."
      ],
      [
        "Congelación de precisión",
        "Conservar la frescura, el sabor y el valor nutricional."
      ],
      [
        "Envasado profesional",
        "Proteger la calidad en toda la cadena de suministro."
      ],
      [
        "Exportación global",
        "Llevar nuestros productos a los mercados internacionales."
      ]
    ],
    contactHeading: [
      "Crecer juntos.",
      "Llevar la excelencia al mundo."
    ],
    contactDescription: "Colabora con AMAC Group y descubre productos congelados de calidad en los que puedes confiar.",
    partner: "Colabora con nosotros"
  }
};
