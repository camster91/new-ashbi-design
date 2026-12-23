// Search-result titles and descriptions. Kept apart from the editable page copy
// (editorial-content.json) so tuning them never changes visible text or the
// content editor's source baseline.

const TITLE_MAX = 60;

/**
 * Builds a page title of ~60 characters at most. Tries each wording in order with
 * " | Ashbi Design", then " | Ashbi", and only drops the studio name when no wording fits.
 */
export function pageTitle(...options: string[]): string {
  const titles = options.map(option => option.trim().replace(/\.$/, ''));
  for (const suffix of [' | Ashbi Design', ' | Ashbi', '']) {
    const fit = titles.find(title => title.length + suffix.length <= TITLE_MAX);
    if (fit) return fit + suffix;
  }
  return titles.at(-1)!;
}

/** Meta descriptions for case studies whose on-page intro is too short to stand alone in search results. */
export const projectDescriptions: Record<string, string> = {
  'ancient-bliss': 'Storefront design for Ancient Bliss: desktop and mobile home layouts, a supplement collection and product detail pages for a herbal range.',
  'better-sour': 'Website design and digital art direction for Better Sour, carrying a playful sour candy brand’s high-energy visuals into product discovery.',
  bpm: 'Ecommerce website design for BPM natural deodorant: a bold, product-led homepage plus shop, product detail, about and contact pages.',
  'chef-tanya': 'Online shop design for Chef Tanya’s Kitchen, bringing a plant-based seitan range and merchandise together with clear navigation and purchasing.',
  'clypse-beauty': 'Website design for Clypse Beauty: desktop and mobile page designs that bring product imagery, brand personality and clear calls to action together.',
  cocofro: 'CocoFro brand identity and packaging design: a colourful system that shows each freeze-dried ice cream flavour and the brand’s personality at a glance.',
  della: 'Ongoing creative support for Della Rice, including trade show campaign artwork that builds on the brand’s established visual direction.',
  gemzy: 'Gemzy brand identity, packaging and website design, pairing nature-inspired colour with a playful imagination across the brand kit and packs.',
  hopscotch: 'Hopscotch brand identity, packaging and website design for a Korean-inspired fermented breakfast pudding, with sell sheets and a brand deck.',
  'honestly-texas': 'Shopify website design for Honestly Texas, a Texas rice brand: a store that matches the bags, with single and multipack shop pages and recipes.',
  'texas-rice-milling': 'Website design and WordPress build for Texas Rice Milling in Brookshire, Texas, with story, private label, media, blog and contact pages.',
  'marin-food': 'Marin Food brand identity, packaging and website design for a gourmet dairy range, plus sell sheets, a brand deck and product renders.',
  'mom-water': 'Website design for Mom Water’s fruit-infused vodka water, bringing the product range, brand story and paths to shop into one colourful experience.',
  'shongoni-skin': 'Brand identity, packaging, website design and social assets for Shongani Skin, built as one colourful brand system by Ashbi Design.',
  tres: 'Tres brand identity and packaging design: a minimal, approachable visual identity for skincare, with packaging artwork and product renders.',
  waagbag: 'WaagBag brand identity applied to packaging, website design and social assets, with a brand kit and brand deck to keep it consistent.',
};

/** Meta descriptions for campaign pages whose intro runs past ~160 characters. */
export const campaignDescriptions: Record<string, string> = {
  'packaging-design': 'Product packaging design that gives your product a recognisable identity and makes flavours, sizes and variants easy to tell apart.',
  'shopify-design': 'Shopify store design for product brands that helps people browse the range and understand each product. Work directly with Bianca and Cameron.',
};
