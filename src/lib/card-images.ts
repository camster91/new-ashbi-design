import variants from '../data/card-image-variants.json';
import portfolioAssets from '../data/portfolio-assets.json';

const catalog: Record<string, { src: string; width: number }[]> = variants;
/** Unlisted editorial selections retain the original image as a safe fallback. */
export function cardSrcset(src: string): string | undefined {
  return catalog[src]?.map(image => `${image.src} ${image.width}w`).join(', ');
}

export const heroCardSizes = '(max-width: 405px) 74vw, (max-width: 1050px) 300px, (max-width: 1440px) 25vw, 360px';
export const workCardSizes = '(max-width: 760px) calc(86vw - 48px), (max-width: 1000px) calc(50vw - 60px), (max-width: 1488px) 30vw, 440px';

const gallerySrcsets = new Map(Object.values(portfolioAssets as Record<string, { src: string; srcset?: string }[]>).flat().filter(image => image.srcset).map(image => [image.src, image.srcset!]));
/** Case-study heroes are a default hero (card-style variants) or a gallery view chosen in the CMS (gallery srcset). */
export function heroSrcset(src: string): string | undefined {
  return cardSrcset(src) ?? gallerySrcsets.get(src);
}
export const projectHeroSizes = '(max-width: 760px) calc(100vw - 28px), (max-width: 1488px) 48vw, 700px';
