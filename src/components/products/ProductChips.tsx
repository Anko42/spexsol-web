import { useTranslation } from 'react-i18next'
import type { Product } from '~/lib/product-schema'

export function ProductChips({ product }: { product: Product }) {
  const { t } = useTranslation('products')
  return (
    <>
      <span className="tag">{product.category}</span>
      <span className="tag">{t(`platform.${product.platform}`)}</span>
    </>
  )
}
