import type { InternationalHomeCopy } from "@/data/international-home";

const processDescription = "每一笔订单都从沟通您的需求开始。以下是我们将新鲜采收送到您市场的关键环节。";
const shippingHeading = ["为您的目的地", "匹配合适的运输方式。"];
const shippingDescription = "我们将与您详细确认运输方案、交货周期及订单的具体要求。";

export const zh: InternationalHomeCopy = {
  header: {
    announcement: "源自埃及沃土，连接全球市场。",
    navigation: ["首页", "产品中心", "关于我们", "新闻资讯", "联系我们"],
    quoteLabel: "获取报价",
  },
  hero: {
    eyebrow: "扎根埃及，服务全球。",
    heading: ["大自然的至臻馈赠，", "速冻锁鲜直达世界。"],
    description: [
      "探索 AMAC Group 优质速冻水果与蔬菜。",
      "从埃及农场直供全球餐桌与工业客户。",
    ],
    primaryAction: "浏览产品",
    secondaryAction: "品牌故事",
    ribbons: ["埃及当季采收", "速冻果蔬", "全球出口合作"],
  },
  fieldsIntro: {
    eyebrow: "值得信赖的甄选风味",
    heading: ["从埃及农场", "走向世界"],
    description: [
      "上乘风味源于优质原料。",
      "探索我们的埃及水果与蔬菜产品线，发掘更多合作可能。",
    ],
    actionLabel: "探索产品系列",
  },
  ingredientCollections: {
    eyebrow: "天然多样的产品选择",
    heading: "寻找您的理想原料。",
    titles: ["水果系列", "蔬菜系列"],
    label: "速冻系列",
    actionLabel: "探索系列",
  },
  featuredHarvest: {
    heading: ["更近一步，", "贴近源头采收。"],
    productAction: "查看产品详情",
    catalogAction: "查看全部产品",
    products: [
      { name: "冷冻草莓", category: "速冻水果", description: "果香浓郁的精选草莓，全年稳定供应。" },
      { name: "冷冻西兰花", category: "速冻蔬菜", description: "色泽翠绿的速冻西兰花朵，全年可按需加工。" },
      { name: "冷冻芒果", category: "速冻水果", description: "金黄香甜的芒果块，全年稳定供货。" },
      { name: "冷冻四季豆", category: "速冻蔬菜", description: "精选切段四季豆，开箱即用，全年供应。" },
    ],
  },
  qualityConfidence: {
    eyebrow: "品质与信赖",
    heading: ["合作信任，", "始于清晰透明。"],
    description: "在国际贸易中，食品安全与质量文件至关重要。欢迎向我们的团队咨询适用于您订单的认证资质。",
    standardsNote: "行业常见参考标准",
    actionLabel: "索取资质文件",
  },
  story: {
    eyebrow: "关于我们",
    heading: ["长久的合作，", "始于源头把控。"],
    imageAlt: "夕阳下的埃及农田风光",
    points: [
      "立足亚历山大港，AMAC Group 将来自埃及的速冻果蔬供应给世界各地的客户。每一次合作都始于深入沟通您的实际需求。",
      "AMAC Group 是一家总部位于亚历山大的专业速冻果蔬出口企业。",
      "产品清晰，沟通直接高效。",
    ],
    actionLabel: "了解我们的故事",
  },
  journey: {
    eyebrow: "从田间到目的地",
    heading: ["每一步，", "皆用心守护。"],
    description: processDescription,
    steps: [
      { stage: "严选", title: "源自当季采收", description: "根据每款产品的规格要求甄选优质产区原料。" },
      { stage: "加工", title: "精细前置处理", description: "全程精心分选与处理，锁住果蔬原有风味与品质。" },
      { stage: "速冻", title: "完备冷链准备", description: "采用标准速冻工艺处理，满足长途仓储与海陆运输要求。" },
      { stage: "交付", title: "贴合您的市场", description: "与您确认具体规格、包装方式及清关交付需求。" },
    ],
  },
  factoryProcess: {
    eyebrow: "从工厂直达您的市场",
    heading: ["我们如何加工", "每一批产品。"],
    description: processDescription,
  },
  shippingRoutes: {
    eyebrow: "连接您的目标市场",
    heading: shippingHeading,
    description: shippingDescription,
    note: "具体货期与全程冷链安排视产品品类、航线及订单规模而定。",
    actionLabel: "沟通您的运输需求",
    methods: [
      { title: "陆运", description: "公路冷链衔接产区与港口，覆盖高效稳定的区域内陆线路。" },
      { title: "空运", description: "当产品特性、交期或目的地对时效有更高要求时提供空运方案。" },
      { title: "海运", description: "面向国际出口及大宗整柜订单的主力跨洋冷链运输方案。" },
    ],
  },
  contactBanner: {
    eyebrow: "联系洽谈",
    heading: shippingHeading,
    description: shippingDescription,
    actionLabel: "联系我们的团队",
  },
};
