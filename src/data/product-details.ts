import { getBaseProducts, getCatalog } from "@/data/catalog";
import { getBaseHomeContent } from "@/data/home-localized";
import { strawberryCopy } from "@/data/strawberry";
import { productIds, type Locale, type ProductId } from "@/i18n/config";
import { contentText, getCms } from "@/services/content.service";

export const enquiryText = {
  en: { close: "Close", message: "Enquiry message", copy: "Copy message", copied: "Message copied", manual: "Select and copy the message to share it." },
  ar: { close: "إغلاق", message: "رسالة الاستفسار", copy: "نسخ الرسالة", copied: "تم نسخ الرسالة", manual: "حدّد الرسالة وانسخها لمشاركتها." },
  fr: { close: "Fermer", message: "Message de demande", copy: "Copier le message", copied: "Message copié", manual: "Sélectionnez et copiez le message pour le partager." },
  de: { close: "Schließen", message: "Anfragetext", copy: "Nachricht kopieren", copied: "Nachricht kopiert", manual: "Markieren und kopieren Sie die Nachricht, um sie zu teilen." },
  it: { close: "Chiudi", message: "Messaggio di richiesta", copy: "Copia il messaggio", copied: "Messaggio copiato", manual: "Seleziona e copia il messaggio per condividerlo." },
  ru: { close: "Закрыть", message: "Текст запроса", copy: "Скопировать сообщение", copied: "Сообщение скопировано", manual: "Выделите и скопируйте сообщение, чтобы поделиться им." },
  es: { close: "Cerrar", message: "Mensaje de consulta", copy: "Copiar el mensaje", copied: "Mensaje copiado", manual: "Selecciona y copia el mensaje para compartirlo." },
} satisfies Record<Locale, { close: string; message: string; copy: string; copied: string; manual: string }>;

const extraSpecLabels: Record<Locale, {
  packWeight: string;
  packagingType: string;
  packagingOptions: string;
  qualityStandards: string;
  availableForms: string;
  storageConditions: string;
}> = {
  en: {
    packWeight: "Pack Weight",
    packagingType: "Packaging Type",
    packagingOptions: "Packaging Options",
    qualityStandards: "Quality Standards",
    availableForms: "Available Forms",
    storageConditions: "Storage Conditions",
  },
  ar: {
    packWeight: "التعبئة بالوزن",
    packagingType: "نوع التعبئة",
    packagingOptions: "خيارات التعبئة (Packaging Options)",
    qualityStandards: "معايير الجودة (Quality Standards)",
    availableForms: "الأشكال المتاحة (Available Forms)",
    storageConditions: "شروط التخزين (Storage Conditions)",
  },
  fr: {
    packWeight: "Poids du conditionnement",
    packagingType: "Type d’emballage",
    packagingOptions: "Options d’emballage",
    qualityStandards: "Normes de qualité",
    availableForms: "Formes disponibles",
    storageConditions: "Conditions de stockage",
  },
  de: {
    packWeight: "Packungsgewicht",
    packagingType: "Verpackungsart",
    packagingOptions: "Verpackungsoptionen",
    qualityStandards: "Qualitätsstandards",
    availableForms: "Verfügbare Formen",
    storageConditions: "Lagerbedingungen",
  },
  it: {
    packWeight: "Peso della confezione",
    packagingType: "Tipo di imballaggio",
    packagingOptions: "Opzioni di imballaggio",
    qualityStandards: "Standard di qualità",
    availableForms: "Formati disponibili",
    storageConditions: "Condizioni di conservazione",
  },
  ru: {
    packWeight: "Вес упаковки",
    packagingType: "Тип упаковки",
    packagingOptions: "Варианты упаковки",
    qualityStandards: "Стандарты качества",
    availableForms: "Доступные формы",
    storageConditions: "Условия хранения",
  },
  es: {
    packWeight: "Peso del envase",
    packagingType: "Tipo de envase",
    packagingOptions: "Opciones de envasado",
    qualityStandards: "Estándares de calidad",
    availableForms: "Formatos disponibles",
    storageConditions: "Condiciones de almacenamiento",
  },
};

const defaultExtraSpecs: Record<Locale, {
  packWeight: string;
  packagingType: string;
  packagingOptions: string;
  qualityStandards: string;
  storageConditions: string;
}> = {
  en: {
    packWeight: "1 kg / 2.5 kg / 10 kg",
    packagingType: "Bulk cartons & retail polybags",
    packagingOptions: "10 kg bulk carton · 4 × 2.5 kg bags · 10 × 1 kg retail bags · Private label",
    qualityStandards: "ISO 22000 · ISO 9001 · FDA Registered · GlobalG.A.P.",
    storageConditions: "Keep frozen at -18°C or below · Shelf life: 24 months",
  },
  ar: {
    packWeight: "1 كجم / 2.5 كجم / 10 كجم",
    packagingType: "كراتين جملة وأكياس تجزئة",
    packagingOptions: "كرتونة 10 كجم · 4 × 2.5 كجم · 10 × 1 كجم · تعبئة خاصة (Private Label)",
    qualityStandards: "ISO 22000 · ISO 9001 · معتمد من FDA · GlobalG.A.P.",
    storageConditions: "يُحفظ مجمّداً عند -18 درجة مئوية أو أقل · الصلاحية: 24 شهراً",
  },
  fr: {
    packWeight: "1 kg / 2,5 kg / 10 kg",
    packagingType: "Cartons vrac & sachets détail",
    packagingOptions: "Carton 10 kg · 4 × 2,5 kg · 10 × 1 kg · Marque privée",
    qualityStandards: "ISO 22000 · ISO 9001 · Enregistré FDA · GlobalG.A.P.",
    storageConditions: "Conserver à -18 °C ou moins · Durée de conservation : 24 mois",
  },
  de: {
    packWeight: "1 kg / 2,5 kg / 10 kg",
    packagingType: "Großkartons & Einzelhandelsbeutel",
    packagingOptions: "10-kg-Karton · 4 × 2,5 kg · 10 × 1 kg · Private Label",
    qualityStandards: "ISO 22000 · ISO 9001 · FDA-registriert · GlobalG.A.P.",
    storageConditions: "Bei -18 °C oder kälter lagern · Haltbarkeit: 24 Monate",
  },
  it: {
    packWeight: "1 kg / 2,5 kg / 10 kg",
    packagingType: "Cartoni sfusi e buste retail",
    packagingOptions: "Cartone da 10 kg · 4 × 2,5 kg · 10 × 1 kg · Private Label",
    qualityStandards: "ISO 22000 · ISO 9001 · Registrato FDA · GlobalG.A.P.",
    storageConditions: "Conservare a -18 °C o inferiore · Scadenza: 24 mesi",
  },
  ru: {
    packWeight: "1 кг / 2,5 кг / 10 кг",
    packagingType: "Оптовые короба и розничные пакеты",
    packagingOptions: "Короб 10 кг · 4 × 2,5 кг · 10 × 1 кг · СТМ (Private Label)",
    qualityStandards: "ISO 22000 · ISO 9001 · Регистрация FDA · GlobalG.A.P.",
    storageConditions: "Хранить при температуре -18 °C и ниже · Срок годности: 24 месяца",
  },
  es: {
    packWeight: "1 kg / 2,5 kg / 10 kg",
    packagingType: "Cajas a granel y bolsas retail",
    packagingOptions: "Caja de 10 kg · 4 × 2,5 kg · 10 × 1 kg · Marca privada",
    qualityStandards: "ISO 22000 · ISO 9001 · Registrado FDA · GlobalG.A.P.",
    storageConditions: "Conservar a -18 °C o inferior · Vida útil: 24 meses",
  },
};

export function getProductDetails(locale: Locale, id: ProductId) {
  const catalog = getCatalog(locale);
  const product = catalog.products.find((entry) => entry.id === id);
  if (!product) return null;
  const copy = strawberryCopy[locale];
  const featured = getBaseHomeContent(locale).featuredHarvest.products[productIds.findIndex((entry) => entry === id)];
  const baseCategory = getBaseProducts(locale).find((entry) => entry.id === id)?.category;
  const strawberry = id === "strawberries";
  const entry = getCms()?.products.find((item) => item.slug === id);
  const description = contentText(entry?.description, locale, strawberry ? copy.description : featured?.description);
  const defaults = defaultExtraSpecs[locale];

  return {
    id,
    title: product.title,
    botanicalName: entry ? entry.botanicalName : strawberry ? "Fragaria × ananassa" : undefined,
    seoTitle: contentText(entry?.seoTitle, locale),
    seoDescription: contentText(entry?.seoDescription, locale),
    copy: {
      ...copy,
      category: entry && baseCategory !== product.category
        ? catalog.categories.find((category) => category.id === product.category)?.title ?? copy.category
        : strawberry ? copy.category : featured?.category ?? copy.category,
      description,
      gallery: strawberry ? copy.gallery : product.title,
      origin: contentText(entry?.origin, locale, copy.origin),
      packaging: contentText(entry?.packaging, locale, copy.packaging),
      availability: contentText(entry?.availability, locale, copy.availability),
    },
    extraLabels: extraSpecLabels[locale],
    extraSpecs: {
      packWeight: contentText(entry?.packWeight, locale, entry ? "" : defaults.packWeight),
      packagingType: contentText(entry?.packagingType, locale, entry ? "" : defaults.packagingType),
      packagingOptions: contentText(entry?.packagingOptions, locale, entry ? "" : defaults.packagingOptions),
      qualityStandards: contentText(entry?.qualityStandards, locale, entry ? "" : defaults.qualityStandards),
      availableForms: product.cuts.map((c) => c.label).join(" · "),
      storageConditions: contentText(entry?.storageConditions, locale, entry ? "" : defaults.storageConditions),
    },
    cuts: product.cuts.map((cut) => ({ ...cut, image: cut.image || product.image })),
    gallery: (entry?.gallery ?? []).filter(Boolean),
    specRows: entry?.specRows?.map((row) => ({
      id: row.id,
      label: contentText(row.label, locale),
      value: contentText(row.value, locale),
    })),
    exportImportance: contentText(entry?.exportImportance, locale),
    nutritionBasis: contentText(entry?.nutritionBasis, locale),
    nutritionNote: contentText(entry?.nutritionNote, locale),
    nutritionRows: (entry?.nutritionRows ?? [])
      .map((row) => ({
        id: row.id,
        label: contentText(row.label, locale),
        amount: contentText(row.amount, locale),
        dailyValue: contentText(row.dailyValue, locale),
      }))
      .filter((row) => row.label.trim() && row.amount.trim()),
    attributes: product.attributes,
    sizes: product.sizes,
    defaultCut: strawberry ? Math.max(0, product.cuts.findIndex((cut) => cut.id === "diced")) : 0,
    defaultSize: strawberry && product.sizes.includes(25) ? 25 : product.sizes[0],
    enquiry: enquiryText[locale],
  };
}
