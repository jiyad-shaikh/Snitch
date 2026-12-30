import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { useProduct } from '../hooks/useProduct'

const EMPTY_PRODUCTS = []

const INVENTORY_FILTERS = [
  { id: 'all', label: 'All Listings' },
  { id: 'with-variants', label: 'Has Variants' },
  { id: 'no-variants', label: 'Needs Variants' },
]

function formatPrice(amount, currency = 'INR') {
  const numericAmount = Number(amount)
  if (Number.isNaN(numericAmount)) return '—'

  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: Number.isInteger(numericAmount) ? 0 : 2,
    }).format(numericAmount)
  } catch {
    return `${currency} ${numericAmount.toLocaleString()}`
  }
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function getShortId(id) {
  if (!id || typeof id !== 'string') return '—'
  return `#${id.slice(-4)}`
}

function getVariantCount(product) {
  return Array.isArray(product?.variants) ? product.variants.length : 0
}

function getImageCount(product) {
  return Array.isArray(product?.images) ? product.images.length : 0
}

function getUserDisplayName(user) {
  if (!user) return 'Seller'
  if (typeof user.fullname === 'string' && user.fullname.trim()) return user.fullname.trim()
  if (typeof user.email === 'string' && user.email.trim()) return user.email.trim()
  return 'Seller'
}

const PlusIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <line x1="12" x2="12" y1="5" y2="19" />
    <line x1="5" x2="19" y1="12" y2="12" />
  </svg>
)

const SearchIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <circle cx="11" cy="11" r="7" />
    <line x1="20" x2="16.2" y1="20" y2="16.2" />
  </svg>
)

const ChevronDownIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const ArrowOutwardIcon = () => (
  <svg
    aria-hidden="true"
    className="h-3.5 w-3.5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <line x1="7" x2="17" y1="17" y2="7" />
    <polyline points="8 7 17 7 17 16" />
  </svg>
)

const ArrowRightIcon = () => (
  <svg
    aria-hidden="true"
    className="h-3.5 w-3.5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <line x1="5" x2="19" y1="12" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

const PackageIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <path d="M16.5 9.4 7.5 4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" x2="12" y1="22.08" y2="12" />
  </svg>
)

const LayersIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
)

const ImageIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <rect height="18" rx="2" width="18" x="3" y="3" />
    <circle cx="9" cy="9" r="1.5" />
    <path d="m21 15-4.5-4.5L6 21" />
  </svg>
)

const StoreIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
    <path d="M9 20v-6h6v6" />
  </svg>
)

const TagIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" x2="7.01" y1="7" y2="7" />
  </svg>
)

const TableIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <rect height="18" rx="2" width="18" x="3" y="3" />
    <line x1="3" x2="21" y1="9" y2="9" />
    <line x1="3" x2="21" y1="15" y2="15" />
    <line x1="9" x2="9" y1="9" y2="21" />
  </svg>
)

const CompactGridIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.75"
    viewBox="0 0 24 24"
  >
    <rect height="7" rx="1" width="9" x="3" y="4" />
    <rect height="7" rx="1" width="9" x="12" y="4" />
    <rect height="7" rx="1" width="9" x="3" y="13" />
    <rect height="7" rx="1" width="9" x="12" y="13" />
  </svg>
)

const CloseIcon = () => (
  <svg
    aria-hidden="true"
    className="h-3.5 w-3.5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.9"
    viewBox="0 0 24 24"
  >
    <line x1="18" x2="6" y1="6" y2="18" />
    <line x1="6" x2="18" y1="6" y2="18" />
  </svg>
)

const ThumbImage = memo(function ThumbImage({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState('')
  const failed = Boolean(src) && failedSrc === src

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-canvas text-ink-subtle/70">
        <ImageIcon />
      </div>
    )
  }

  return (
    <img
      alt={alt}
      className="h-full w-full object-cover object-center"
      decoding="async"
      loading="lazy"
      onError={() => setFailedSrc(src)}
      src={src}
    />
  )
})

const InventoryRow = memo(function InventoryRow({ product }) {
  const images = Array.isArray(product?.images) ? product.images : EMPTY_PRODUCTS
  const coverUrl = images[0]?.url
  const currency = product?.price?.currency || 'INR'
  const variantCount = getVariantCount(product)
  const mediaCount = getImageCount(product)

  return (
    <tr className="group border-b border-hairline/35 transition-colors duration-150 last:border-b-0 hover:bg-surface-elevated/70">
      <td className="py-3.5 pr-4 pl-5">
        <Link
          className="flex min-w-0 items-center gap-3.5"
          to={`/seller/product/${product._id}`}
        >
          <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md border border-hairline/50 bg-canvas">
            <ThumbImage alt={product?.title || 'Product'} src={coverUrl} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink transition-colors group-hover:text-gold-soft">
              {product?.title || 'Untitled Product'}
            </p>
            <p className="mt-0.5 flex items-center gap-2 text-xs text-ink-subtle">
              <span className="font-mono text-[11px] text-ink-muted/80">
                {getShortId(product?._id)}
              </span>
              <span aria-hidden="true" className="text-hairline">
                ·
              </span>
              <span className="max-w-[220px] truncate xl:max-w-[300px]">
                {product?.description || 'No description provided.'}
              </span>
            </p>
          </div>
        </Link>
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className="text-sm font-semibold text-ink">
          {formatPrice(product?.price?.amount, currency)}
        </span>
        <span className="ml-1.5 text-[11px] font-medium text-ink-subtle">
          {currency}
        </span>
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap">
        <span
          className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
            variantCount > 0
              ? 'border-[#48d0ff]/30 bg-[#48d0ff]/10 text-[#aee6ff]'
              : 'border-gold/40 bg-gold/10 text-gold-soft'
          }`}
        >
          {variantCount === 0
            ? 'No variants'
            : `${variantCount} ${variantCount === 1 ? 'variant' : 'variants'}`}
        </span>
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap text-[13px] text-ink-muted">
        {mediaCount} {mediaCount === 1 ? 'photo' : 'photos'}
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap text-[13px] text-ink-subtle">
        {formatDate(product?.createdAt)}
      </td>

      <td className="py-3.5 pr-5 pl-4 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-2">
          <Link
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline/60 bg-canvas px-3 py-1.5 text-xs font-semibold tracking-wider text-ink transition-colors duration-150 hover:border-gold/60 hover:text-gold-soft"
            to={`/seller/product/${product._id}`}
          >
            <span>Manage</span>
            <ArrowRightIcon />
          </Link>
          <Link
            aria-label={`View ${product?.title || 'product'} on storefront`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline/50 bg-canvas text-ink-subtle transition-colors duration-150 hover:border-ink-subtle hover:text-ink"
            title="View on storefront"
            to={`/product/${product._id}`}
          >
            <ArrowOutwardIcon />
          </Link>
        </div>
      </td>
    </tr>
  )
})

const CompactLedgerCard = memo(function CompactLedgerCard({ product }) {
  const images = Array.isArray(product?.images) ? product.images : EMPTY_PRODUCTS
  const coverUrl = images[0]?.url
  const currency = product?.price?.currency || 'INR'
  const variantCount = getVariantCount(product)
  const mediaCount = getImageCount(product)

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-hairline/50 bg-surface-card p-4 transition-colors duration-150 hover:border-hairline hover:bg-surface-elevated/80">
      <div className="flex items-start gap-3.5">
        <Link
          className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-hairline/50 bg-canvas"
          to={`/seller/product/${product._id}`}
        >
          <ThumbImage alt={product?.title || 'Product'} src={coverUrl} />
        </Link>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link
              className="truncate text-sm font-medium text-ink transition-colors hover:text-gold-soft"
              to={`/seller/product/${product._id}`}
            >
              {product?.title || 'Untitled Product'}
            </Link>
            <span className="shrink-0 font-mono text-[11px] text-ink-subtle">
              {getShortId(product?._id)}
            </span>
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-ink-subtle">
            {product?.description || 'No description provided.'}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span
              className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                variantCount > 0
                  ? 'border-[#48d0ff]/30 bg-[#48d0ff]/10 text-[#aee6ff]'
                  : 'border-gold/40 bg-gold/10 text-gold-soft'
              }`}
            >
              {variantCount === 0 ? 'No variants' : `${variantCount} variants`}
            </span>
            <span className="text-[11px] text-ink-subtle">
              {mediaCount} {mediaCount === 1 ? 'photo' : 'photos'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-hairline/35 pt-3">
        <div>
          <span className="text-sm font-semibold text-ink">
            {formatPrice(product?.price?.amount, currency)}
          </span>
          <span className="ml-1 text-[10px] text-ink-subtle">{currency}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            aria-label={`View ${product?.title || 'product'} on storefront`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-hairline/50 bg-canvas text-ink-subtle transition-colors hover:text-ink"
            to={`/product/${product._id}`}
          >
            <ArrowOutwardIcon />
          </Link>
          <Link
            className="inline-flex items-center gap-1 rounded-md border border-hairline/60 bg-canvas px-2.5 py-1 text-[11px] font-semibold tracking-wider text-gold-soft transition-colors hover:border-gold/60"
            to={`/seller/product/${product._id}`}
          >
            <span>Manage</span>
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    </article>
  )
})

const DashboardSkeleton = () => (
  <div className="overflow-hidden rounded-xl border border-hairline/40 bg-surface-card">
    <div className="border-b border-hairline/35 px-5 py-3">
      <div className="h-3 w-48 animate-pulse rounded bg-surface-elevated" />
    </div>
    <div className="divide-y divide-hairline/30">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div className="flex items-center justify-between gap-4 px-5 py-4" key={idx}>
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-11 animate-pulse rounded-md bg-surface-elevated" />
            <div className="space-y-2">
              <div className="h-3.5 w-44 animate-pulse rounded bg-surface-elevated" />
              <div className="h-3 w-28 animate-pulse rounded bg-surface-elevated/80" />
            </div>
          </div>
          <div className="hidden h-4 w-20 animate-pulse rounded bg-surface-elevated sm:block" />
          <div className="h-7 w-24 animate-pulse rounded-lg bg-surface-elevated" />
        </div>
      ))}
    </div>
  </div>
)

const Dasboard = () => {
  const { handleGetSellerProduct } = useProduct()
  const sellerProducts = useSelector((state) => state.product.sellerProducts)
  const rawUser = useSelector((state) => state.auth.user)
  const activeUser = rawUser?.user || rawUser
  const displayName = getUserDisplayName(activeUser)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [inventoryFilter, setInventoryFilter] = useState('all')
  const [viewMode, setViewMode] = useState('table')
  const [reloadToken, setReloadToken] = useState(0)

  const handleRetry = useCallback(() => {
    setIsLoading(true)
    setErrorMessage('')
    setReloadToken((token) => token + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadSellerProducts() {
      try {
        await handleGetSellerProduct()
      } catch (error) {
        if (!cancelled) {
          const apiMessage =
            error?.response?.data?.message ||
            'Could not load your products. Please try again.'
          setErrorMessage(apiMessage)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadSellerProducts()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadToken])

  const products = Array.isArray(sellerProducts) ? sellerProducts : EMPTY_PRODUCTS

  const metrics = useMemo(() => {
    const totalProducts = products.length
    const totalVariants = products.reduce(
      (sum, item) => sum + getVariantCount(item),
      0,
    )
    const totalMedia = products.reduce(
      (sum, item) => sum + getImageCount(item),
      0,
    )

    const currencies = Array.from(
      new Set(products.map((item) => item?.price?.currency || 'INR')),
    )

    let averagePriceLabel = '—'
    if (totalProducts > 0) {
      if (currencies.length === 1) {
        const avg =
          products.reduce(
            (sum, item) => sum + (Number(item?.price?.amount) || 0),
            0,
          ) / totalProducts
        averagePriceLabel = formatPrice(Math.round(avg), currencies[0])
      } else {
        averagePriceLabel = `${currencies.length} currencies`
      }
    }

    return [
      { label: 'Published Listings', value: String(totalProducts), icon: PackageIcon },
      { label: 'Total Variants', value: String(totalVariants), icon: LayersIcon },
      { label: 'Average Price', value: averagePriceLabel, icon: TagIcon },
      { label: 'Media Assets', value: String(totalMedia), icon: ImageIcon },
    ]
  }, [products])

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const matching = products.filter((item) => {
      const vCount = getVariantCount(item)
      if (inventoryFilter === 'with-variants' && vCount === 0) return false
      if (inventoryFilter === 'no-variants' && vCount > 0) return false

      if (!query) return true
      const title = (item?.title || '').toLowerCase()
      const description = (item?.description || '').toLowerCase()
      const id = (item?._id || '').toLowerCase()
      return title.includes(query) || description.includes(query) || id.includes(query)
    })

    return [...matching].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return (Number(a?.price?.amount) || 0) - (Number(b?.price?.amount) || 0)
      }
      if (sortBy === 'price-desc') {
        return (Number(b?.price?.amount) || 0) - (Number(a?.price?.amount) || 0)
      }
      if (sortBy === 'title-asc') {
        return (a?.title || '').localeCompare(b?.title || '')
      }
      if (sortBy === 'oldest') {
        return (
          new Date(a?.createdAt || 0).getTime() -
          new Date(b?.createdAt || 0).getTime()
        )
      }
      return (
        new Date(b?.createdAt || 0).getTime() -
        new Date(a?.createdAt || 0).getTime()
      )
    })
  }, [products, searchQuery, sortBy, inventoryFilter])

  return (
    <div className="flex min-h-screen bg-canvas text-ink antialiased selection:bg-gold selection:text-on-gold">
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-hairline/40 bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="space-y-8 p-5">
          <div className="space-y-1.5 px-2 pt-1">
            <Link
              className="inline-block text-lg font-semibold uppercase tracking-[0.22em] text-ink transition-colors hover:text-gold-soft"
              to="/"
            >
              Snitch
            </Link>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-soft/90">
              Seller Studio
            </p>
          </div>

          <nav aria-label="Seller sidebar navigation" className="space-y-1.5">
            <Link
              aria-current="page"
              className="flex items-center gap-3 rounded-lg border-l-2 border-gold bg-surface-elevated px-3 py-2.5 text-xs font-semibold tracking-wider text-ink"
              to="/seller/dashboard"
            >
              <PackageIcon />
              <span>Catalog Inventory</span>
            </Link>
            <Link
              className="flex items-center gap-3 rounded-lg border-l-2 border-transparent px-3 py-2.5 text-xs font-semibold tracking-wider text-ink-muted transition-colors hover:bg-surface-card hover:text-ink"
              to="/seller/create-product"
            >
              <PlusIcon />
              <span>Create Product</span>
            </Link>
            <Link
              className="flex items-center justify-between rounded-lg border-l-2 border-transparent px-3 py-2.5 text-xs font-semibold tracking-wider text-ink-muted transition-colors hover:bg-surface-card hover:text-ink"
              to="/"
            >
              <span className="flex items-center gap-3">
                <StoreIcon />
                <span>Storefront</span>
              </span>
              <ArrowOutwardIcon />
            </Link>
          </nav>
        </div>

        <div className="border-t border-hairline/35 p-4">
          <div className="flex items-center gap-3 rounded-lg border border-hairline/40 bg-surface-card px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold-soft">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">
                {displayName}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
                Seller Account
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-hairline/40 bg-surface/95 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                className="text-base font-semibold uppercase tracking-[0.2em] text-ink lg:hidden"
                to="/"
              >
                Snitch
              </Link>
              <span aria-hidden="true" className="h-4 w-px bg-hairline/60 lg:hidden" />
              <div className="min-w-0">
                <h1 className="truncate text-base font-medium tracking-tight text-ink sm:text-lg">
                  Catalog Inventory
                </h1>
              </div>
              <span className="hidden rounded-full border border-hairline/50 bg-surface-card px-2.5 py-0.5 text-[11px] font-medium text-ink-muted sm:inline-block">
                {isLoading ? '—' : `${products.length} total`}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <Link
                className="inline-flex items-center gap-1 rounded-lg border border-hairline/60 px-3 py-2 text-xs font-semibold tracking-wider text-ink-muted transition-colors hover:border-ink-subtle hover:text-ink lg:hidden"
                to="/"
              >
                <span>Store</span>
                <ArrowOutwardIcon />
              </Link>
              <Link
                className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-on-gold transition-colors hover:bg-gold-hover"
                to="/seller/create-product"
              >
                <PlusIcon />
                <span className="hidden sm:inline">New Product</span>
                <span className="sm:hidden">New</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="w-full flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <section
            aria-label="Seller inventory metrics"
            className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
          >
            {metrics.map((metric) => {
              const Icon = metric.icon
              return (
                <div
                  className="flex items-start justify-between gap-3 rounded-xl border border-hairline/45 bg-surface-card px-4 py-4 sm:px-5"
                  key={metric.label}
                >
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-subtle">
                      {metric.label}
                    </p>
                    <p className="text-xl font-medium tracking-tight text-ink sm:text-2xl">
                      {isLoading ? '—' : metric.value}
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline/40 bg-canvas text-gold-soft">
                    <Icon />
                  </span>
                </div>
              )
            })}
          </section>

          {errorMessage && (
            <div
              className="flex flex-col items-start justify-between gap-3 rounded-xl border border-danger/30 bg-danger/10 px-5 py-3.5 text-xs text-danger sm:flex-row sm:items-center"
              role="alert"
            >
              <span>{errorMessage}</span>
              <button
                className="cursor-pointer rounded-lg border border-danger/40 px-3.5 py-1.5 font-semibold tracking-wider text-danger transition-colors hover:bg-danger/15"
                onClick={handleRetry}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          <section className="flex flex-col justify-between gap-3 rounded-xl border border-hairline/45 bg-surface-card p-3.5 sm:p-4 xl:flex-row xl:items-center">
            <div className="flex flex-wrap items-center gap-2">
              {INVENTORY_FILTERS.map((filter) => {
                const isActive = inventoryFilter === filter.id
                return (
                  <button
                    aria-pressed={isActive}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold tracking-wider transition-colors ${
                      isActive
                        ? 'border-gold bg-surface-elevated text-gold-soft'
                        : 'border-hairline/45 bg-canvas text-ink-muted hover:text-ink'
                    }`}
                    key={filter.id}
                    onClick={() => setInventoryFilter(filter.id)}
                    type="button"
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64 xl:w-72">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle">
                  <SearchIcon />
                </span>
                <input
                  aria-label="Search inventory"
                  className="w-full rounded-lg border border-hairline/50 bg-canvas py-2 pr-8 pl-9 text-[13px] text-ink placeholder:text-ink-subtle focus:border-gold focus:outline-none"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search title, description, or ID..."
                  type="text"
                  value={searchQuery}
                />
                {searchQuery && (
                  <button
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-ink-subtle hover:text-ink"
                    onClick={() => setSearchQuery('')}
                    type="button"
                  >
                    <CloseIcon />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative flex-1 sm:flex-none">
                  <select
                    aria-label="Sort inventory"
                    className="w-full cursor-pointer appearance-none rounded-lg border border-hairline/50 bg-canvas py-2 pr-8 pl-3 text-xs font-semibold tracking-wider text-ink focus:border-gold focus:outline-none"
                    onChange={(event) => setSortBy(event.target.value)}
                    value={sortBy}
                  >
                    <option className="bg-surface text-ink" value="newest">
                      Newest first
                    </option>
                    <option className="bg-surface text-ink" value="oldest">
                      Oldest first
                    </option>
                    <option className="bg-surface text-ink" value="price-asc">
                      Price: Low to High
                    </option>
                    <option className="bg-surface text-ink" value="price-desc">
                      Price: High to Low
                    </option>
                    <option className="bg-surface text-ink" value="title-asc">
                      Title: A to Z
                    </option>
                  </select>
                  <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-ink-subtle">
                    <ChevronDownIcon />
                  </span>
                </div>

                <div
                  aria-label="Display format"
                  className="inline-flex items-center rounded-lg border border-hairline/50 bg-canvas p-0.5"
                  role="group"
                >
                  <button
                    aria-label="Table view"
                    aria-pressed={viewMode === 'table'}
                    className={`cursor-pointer rounded p-1.5 transition-colors ${
                      viewMode === 'table'
                        ? 'bg-surface-elevated text-gold-soft'
                        : 'text-ink-subtle hover:text-ink'
                    }`}
                    onClick={() => setViewMode('table')}
                    type="button"
                  >
                    <TableIcon />
                  </button>
                  <button
                    aria-label="Compact cards view"
                    aria-pressed={viewMode === 'cards'}
                    className={`cursor-pointer rounded p-1.5 transition-colors ${
                      viewMode === 'cards'
                        ? 'bg-surface-elevated text-gold-soft'
                        : 'text-ink-subtle hover:text-ink'
                    }`}
                    onClick={() => setViewMode('cards')}
                    type="button"
                  >
                    <CompactGridIcon />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section aria-live="polite">
            {isLoading ? (
              <DashboardSkeleton />
            ) : products.length === 0 && !errorMessage ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-hairline/55 bg-surface-card px-6 py-20 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-hairline/50 bg-canvas text-gold-soft">
                  <PackageIcon />
                </div>
                <h2 className="text-lg font-medium text-ink">
                  No products in your inventory yet
                </h2>
                <p className="mt-1.5 max-w-sm text-[13px] text-ink-subtle">
                  Publish your first listing to start managing variants, pricing, and stock from Seller Studio.
                </p>
                <Link
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold tracking-wide text-on-gold transition-colors hover:bg-gold-hover"
                  to="/seller/create-product"
                >
                  <PlusIcon />
                  <span>Create First Product</span>
                </Link>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-hairline/40 bg-surface-card px-6 py-16 text-center">
                <h2 className="text-base font-medium text-ink">
                  No matching inventory rows
                </h2>
                <p className="mt-1 text-[13px] text-ink-subtle">
                  Adjust your search query or reset the active variant filter.
                </p>
                <button
                  className="mt-5 cursor-pointer rounded-lg border border-hairline/60 px-4 py-2 text-xs font-semibold tracking-wider text-ink transition-colors hover:border-ink-subtle"
                  onClick={() => {
                    setSearchQuery('')
                    setInventoryFilter('all')
                  }}
                  type="button"
                >
                  Reset filters
                </button>
              </div>
            ) : viewMode === 'cards' ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <CompactLedgerCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-hairline/45 bg-surface-card">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-hairline/40 bg-surface text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-subtle">
                        <th className="py-3 pr-4 pl-5">Product</th>
                        <th className="px-4 py-3">Base Price</th>
                        <th className="px-4 py-3">Variants</th>
                        <th className="px-4 py-3">Media</th>
                        <th className="px-4 py-3">Listed</th>
                        <th className="py-3 pr-5 pl-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <InventoryRow key={product._id} product={product} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </main>

        <footer className="mt-auto border-t border-hairline/30 bg-surface">
          <div className="flex flex-col items-center justify-between gap-3 px-4 py-4 sm:px-6 md:flex-row lg:px-8">
            <p className="text-xs text-ink-subtle">
              © 2026 Snitch Seller Studio.
            </p>
            <div className="flex items-center gap-5">
              <Link
                className="text-[11px] font-medium tracking-wider text-ink-muted hover:text-ink"
                to="#"
              >
                Seller Terms
              </Link>
              <Link
                className="text-[11px] font-medium tracking-wider text-ink-muted hover:text-ink"
                to="#"
              >
                Support
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default Dasboard
