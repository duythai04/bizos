// central image registry for the landing page
const base = "/images/landing";

export const images = {
  heroCafe: `${base}/hero/hero-cafe.webp`,
  barista: `${base}/features/barista.webp`,
  qrOrder: `${base}/features/qr-order.webp`,
  modelTraditional: `${base}/business-models/traditional.webp`,
  modelTakeaway: `${base}/business-models/takeaway.webp`,
  modelMilkTea: `${base}/business-models/milk-tea.webp`,
  modelSpecialty: `${base}/business-models/specialty.webp`,
  modelChain: `${base}/business-models/chain.webp`,
  modelCoworking: `${base}/business-models/coworking.webp`,
  modelService: `${base}/business-models/service.webp`,
  productRestaurant: `${base}/products/restaurant.webp`,
  productSpa: `${base}/products/spa.webp`,
  productBilliards: `${base}/products/billiards.webp`,
} as const;
