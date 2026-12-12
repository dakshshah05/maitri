import type { Product } from '../data'
import { FoodImage } from './layout'

/**
 * A product's photo, or, for products without one yet (new ready-to-eat packs),
 * an illustrated Maitri pouch with its label. Swap in a real photo by setting `image`.
 */
export function ProductVisual({ product, priority = false, sizes }: { product: Product; priority?: boolean; sizes?: string }) {
  if (product.image) return <FoodImage name={product.image} alt={product.alt} priority={priority} sizes={sizes} />
  return <div className="pack-art" role="img" aria-label={product.alt}>
    <div className="pack-pouch">
      <span className="pack-zip" aria-hidden="true" />
      <img src="/images/logo-160.webp" alt="" width="70" height="66" />
      <span className="pack-name">{product.name.replace(/^Ready-to-eat\s*/i, '')}</span>
      <span className="pack-sub">ready to eat</span>
      <span className="pack-water" aria-hidden="true">{product.guide ? `+ ${product.guide.waterPerPackMl} ml ${product.guide.waterKind} water` : 'homemade'}</span>
    </div>
  </div>
}
