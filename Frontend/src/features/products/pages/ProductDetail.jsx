import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useSelector } from 'react-redux'
import { useProduct } from '../hooks/useProduct'

const EMPTY_IMAGES = []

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

function getUserDisplayName(user) {
  if (!user) return ''
  if (typeof user.fullname === 'string' && user.fullname.trim()) return user.fullname.trim()
  if (typeof user.email === 'string' && user.email.trim()) return user.email.trim()
  return 'Account'
}

const ArrowLeftIcon = () => (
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
    <line x1="19" x2="5" y1="12" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg
    aria-hidden="true"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const ChevronRightIcon = () => (
  <svg
    aria-hidden="true"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

const ShoppingBagIcon = () => (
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
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <line x1="3" x2="21" y1="6" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
)

const CopyIcon = () => (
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
    <rect height="13" rx="2" width="13" x="9" y="9" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

const CheckIcon = () => (
  <svg
    aria-hidden="true"
    className="h-3.5 w-3.5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const ImagePlaceholderIcon = () => (
  <svg
    aria-hidden="true"
    className="h-10 w-10"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.4"
    viewBox="0 0 24 24"
  >
    <rect height="18" rx="2" width="18" x="3" y="3" />
    <circle cx="9" cy="9" r="1.5" />
    <path d="m21 15-4.5-4.5L6 21" />
  </svg>
)

const ProductImage = memo(function ProductImage({
  src,
  alt,
  className = '',
  priority = false,
}) {
  const [failedSrc, setFailedSrc] = useState('')
  const hasFailed = Boolean(src) && failedSrc === src

  if (!src || hasFailed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-canvas text-ink-subtle/70 ${className}`}
      >
        <ImagePlaceholderIcon />
        <span className="text-[11px] font-medium uppercase tracking-wider">
          No image
        </span>
      </div>
    )
  }

  return (
    <img
      alt={alt}
      className={`h-full w-full object-cover object-center ${className}`}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailedSrc(src)}
      src={src}
    />
  )
})

const ProductGallery = memo(function ProductGallery({ images, title }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const imageCount = images.length
  const safeIndex = activeIndex < imageCount ? activeIndex : 0
  const activeUrl = images[safeIndex]?.url

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? imageCount - 1 : prev - 1))
  }, [imageCount])

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === imageCount - 1 ? 0 : prev + 1))
  }, [imageCount])

  useEffect(() => {
    if (imageCount <= 1) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'ArrowLeft') goPrev()
      if (event.key === 'ArrowRight') goNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [imageCount, goPrev, goNext])

  return (
    <div className="flex flex-col items-center gap-3 lg:col-span-5">
      <div
        className={`group relative aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-xl border border-hairline/50 bg-surface-card sm:max-w-[420px] ${
          imageCount > 1
            ? 'lg:h-[min(430px,calc(100vh-17.5rem))] lg:w-auto lg:max-w-full'
            : 'lg:h-[min(500px,calc(100vh-13.5rem))] lg:w-auto lg:max-w-full'
        }`}
      >
        <ProductImage
          alt={title || 'Product'}
          className="transition-transform duration-500 group-hover:scale-[1.015]"
          priority
          src={activeUrl}
        />

        {imageCount > 1 && (
          <>
            <button
              aria-label="Previous image"
              className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-hairline/70 bg-canvas/85 text-ink-muted opacity-90 backdrop-blur-sm transition-all duration-200 hover:border-ink-subtle hover:text-ink sm:opacity-0 sm:group-hover:opacity-100"
              onClick={goPrev}
              type="button"
            >
              <ChevronLeftIcon />
            </button>
            <button
              aria-label="Next image"
              className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-hairline/70 bg-canvas/85 text-ink-muted opacity-90 backdrop-blur-sm transition-all duration-200 hover:border-ink-subtle hover:text-ink sm:opacity-0 sm:group-hover:opacity-100"
              onClick={goNext}
              type="button"
            >
              <ChevronRightIcon />
            </button>
          </>
        )}

        {imageCount > 0 && (
          <span className="absolute right-3 bottom-3 rounded-full border border-hairline/60 bg-canvas/85 px-2.5 py-0.5 text-[11px] font-medium tracking-wider text-ink-muted backdrop-blur-sm">
            {safeIndex + 1} / {imageCount}
          </span>
        )}
      </div>

      {imageCount > 1 && (
        <div className="grid w-full max-w-[380px] grid-cols-5 gap-2.5 sm:max-w-[420px] lg:max-w-[344px]">
          {images.map((image, index) => {
            const isActive = index === safeIndex
            return (
              <button
                aria-label={`View image ${index + 1}`}
                aria-pressed={isActive}
                className={`relative aspect-square cursor-pointer overflow-hidden rounded-lg border bg-surface-card transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                  isActive
                    ? 'border-2 border-gold'
                    : 'border-hairline/40 opacity-70 hover:border-hairline hover:opacity-100'
                }`}
                key={image._id || image.url || index}
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <ProductImage
                  alt={`${title || 'Product'} thumbnail ${index + 1}`}
                  src={image.url}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
})

const ListingDetailsTable = memo(function ListingDetailsTable({
  product,
  imageCount,
}) {
  const [copiedField, setCopiedField] = useState('')
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = useCallback(async (value, fieldKey) => {
    if (!value || !navigator?.clipboard) return
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(fieldKey)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopiedField(''), 1600)
    } catch {
      // Clipboard API may be denied or unavailable
    }
  }, [])

  const rows = useMemo(
    () => [
      { key: 'id', label: 'Product ID', value: product?._id || '—', copyable: Boolean(product?._id), mono: true },
      { key: 'seller', label: 'Seller ID', value: product?.seller || '—', copyable: Boolean(product?.seller), mono: true },
      {
        key: 'media',
        label: 'Media Assets',
        value: `${imageCount} ${imageCount === 1 ? 'photo' : 'photos'}`,
        copyable: false,
        mono: false,
      },
      { key: 'created', label: 'Listed On', value: formatDate(product?.createdAt), copyable: false, mono: false },
      { key: 'updated', label: 'Last Updated', value: formatDate(product?.updatedAt), copyable: false, mono: false },
    ],
    [product?._id, product?.seller, product?.createdAt, product?.updatedAt, imageCount],
  )

  return (
    <div className="overflow-hidden rounded-xl border border-hairline/50 bg-surface-card">
      <div className="border-b border-hairline/40 px-4 py-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Listing Details
        </span>
      </div>
      <dl className="divide-y divide-hairline/35">
        {rows.map((row) => (
          <div
            className="flex items-center justify-between gap-4 px-4 py-2 text-xs"
            key={row.key}
          >
            <dt className="shrink-0 text-ink-subtle">{row.label}</dt>
            <dd className="flex min-w-0 items-center gap-2 text-ink-muted">
              <span className={`truncate ${row.mono ? 'font-mono text-xs' : ''}`}>
                {row.value}
              </span>
              {row.copyable && (
                <button
                  aria-label={`Copy ${row.label}`}
                  className={`shrink-0 cursor-pointer transition-colors duration-200 ${
                    copiedField === row.key
                      ? 'text-gold-soft'
                      : 'text-ink-subtle hover:text-gold-soft'
                  }`}
                  onClick={() => handleCopy(row.value, row.key)}
                  type="button"
                >
                  {copiedField === row.key ? <CheckIcon /> : <CopyIcon />}
                </button>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
})

const ProductDetailSkeleton = () => (
  <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
    <div className="flex flex-col items-center lg:col-span-5">
      <div className="aspect-[4/5] w-full max-w-[380px] animate-pulse rounded-xl border border-hairline/30 bg-surface-card sm:max-w-[420px] lg:h-[min(500px,calc(100vh-13.5rem))] lg:w-auto lg:max-w-full" />
    </div>
    <div className="flex flex-col gap-4 lg:col-span-7">
      <div className="flex items-center justify-between">
        <div className="h-3 w-28 animate-pulse rounded bg-surface-elevated" />
        <div className="h-5 w-14 animate-pulse rounded bg-surface-elevated" />
      </div>
      <div className="h-8 w-2/3 animate-pulse rounded bg-surface-elevated" />
      <div className="border-b border-hairline/30 pb-4">
        <div className="h-7 w-28 animate-pulse rounded bg-surface-elevated" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-20 animate-pulse rounded bg-surface-elevated" />
        <div className="h-4 w-full animate-pulse rounded bg-surface-elevated/80" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-surface-elevated/80" />
      </div>
      <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
        <div className="h-11 w-full animate-pulse rounded-lg bg-surface-elevated" />
        <div className="h-11 w-full animate-pulse rounded-lg bg-surface-elevated" />
      </div>
      <div className="h-44 w-full animate-pulse rounded-xl border border-hairline/30 bg-surface-card" />
    </div>
  </div>
)

const ProductDetail = () => {
  const { productId } = useParams()
  const { handleGetProductById } = useProduct()

  const rawUser = useSelector((state) => state.auth.user)
  const cachedProduct = useSelector(
    (state) =>
      state.product.products.find((item) => item?._id === productId) ||
      state.product.sellerProducts.find((item) => item?._id === productId) ||
      null,
  )

  const [fetchedProduct, setFetchedProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(!cachedProduct)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  const product = fetchedProduct?._id === productId ? fetchedProduct : cachedProduct

  const activeUser = rawUser?.user || rawUser
  const isSeller = activeUser?.role === 'seller'
  const displayName = getUserDisplayName(activeUser)

  const handleRetry = useCallback(() => {
    setErrorMessage('')
    setIsLoading(true)
    setReloadToken((token) => token + 1)
  }, [])

  useEffect(() => {
    if (!productId) return undefined

    let cancelled = false

    async function fetchProductDetails() {
      try {
        const data = await handleGetProductById(productId)
        if (!cancelled) {
          if (data) {
            setFetchedProduct(data)
            setErrorMessage('')
          } else {
            setErrorMessage('Product not found.')
          }
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error?.response?.data?.message ||
            'Could not load product details. Please try again.'
          setErrorMessage(message)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchProductDetails()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, reloadToken])

  useEffect(() => {
    const previousTitle = document.title
    if (product?.title) {
      document.title = `${product.title} — Snitch`
    }
    return () => {
      document.title = previousTitle
    }
  }, [product?.title])

  const images = Array.isArray(product?.images) ? product.images : EMPTY_IMAGES
  const currency = product?.price?.currency || 'INR'
  const formattedPrice = useMemo(
    () => formatPrice(product?.price?.amount, currency),
    [product?.price?.amount, currency],
  )

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink antialiased selection:bg-gold selection:text-on-gold">
      <header className="sticky top-0 z-40 w-full border-b border-hairline/40 bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            className="flex shrink-0 items-center gap-3.5 transition-colors duration-200 hover:text-gold-soft"
            to="/"
          >
            <span className="text-lg font-semibold uppercase tracking-[0.22em] text-ink">
              Snitch
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-hairline/60" />
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
              Store
            </span>
          </Link>

          <nav aria-label="Store navigation" className="hidden items-center gap-8 md:flex">
            <Link
              className="pb-1 text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="/"
            >
              Store
            </Link>
            <Link
              className="border-b-2 border-gold-soft pb-1 text-xs font-semibold tracking-wider text-gold-soft transition-colors duration-200"
              to="/"
            >
              All Products
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            {isSeller && (
              <Link
                className="hidden px-2 py-1.5 text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink sm:inline-flex"
                to="/seller/dashboard"
              >
                Seller Studio
              </Link>
            )}

            {activeUser ? (
              isSeller ? (
                <Link
                  className="rounded-lg bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-on-gold transition-colors duration-200 hover:bg-gold-hover"
                  to="/seller/create-product"
                >
                  New Product
                </Link>
              ) : (
                <div className="flex items-center gap-2 rounded-lg border border-hairline/50 bg-surface-card px-3 py-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-[10px] font-semibold text-gold-soft">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[120px] truncate text-xs font-medium text-ink sm:max-w-[160px]">
                    {displayName}
                  </span>
                </div>
              )
            ) : (
              <>
                <Link
                  className="rounded-lg border border-hairline/60 px-3.5 py-2 text-xs font-semibold tracking-wider text-ink transition-colors duration-200 hover:border-ink-subtle"
                  to="/login"
                >
                  Sign In
                </Link>
                <Link
                  className="rounded-lg bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-on-gold transition-colors duration-200 hover:bg-gold-hover"
                  to="/register"
                >
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-6 lg:flex lg:flex-col lg:justify-center lg:px-8 lg:py-5">
        <div className="mb-5 flex flex-col justify-between gap-2 border-b border-hairline/35 pb-3 sm:flex-row sm:items-center lg:mb-6">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2 text-[13px] text-ink-subtle"
          >
            <Link className="transition-colors duration-200 hover:text-ink" to="/">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link className="transition-colors duration-200 hover:text-ink" to="/">
              Products
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-ink-muted">
              {product?.title || (isLoading ? 'Loading...' : 'Details')}
            </span>
          </nav>

          <Link
            className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-gold-soft"
            to="/"
          >
            <ArrowLeftIcon />
            <span>Back to Store</span>
          </Link>
        </div>

        {isLoading && !product ? (
          <ProductDetailSkeleton />
        ) : !product ? (
          <div
            className="flex flex-col items-center justify-center gap-4 rounded-xl border border-danger/30 bg-danger/10 px-6 py-16 text-center"
            role="alert"
          >
            <h1 className="text-lg font-medium text-ink">
              {errorMessage || 'Product not found.'}
            </h1>
            <p className="max-w-md text-[13px] text-ink-muted">
              The item you are looking for may have been removed or the link may be invalid.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                className="cursor-pointer rounded-lg border border-danger/40 px-4 py-2 text-xs font-semibold tracking-wider text-ink transition-colors duration-200 hover:border-danger"
                onClick={handleRetry}
                type="button"
              >
                Try Again
              </button>
              <Link
                className="rounded-lg bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-on-gold transition-colors duration-200 hover:bg-gold-hover"
                to="/"
              >
                Back to Store
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <ProductGallery
              images={images}
              key={product._id || productId}
              title={product.title}
            />

            <section className="flex flex-col gap-4 lg:col-span-7">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
                  Snitch Catalog
                </span>
                <span className="rounded border border-hairline/50 bg-surface-card px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider text-ink-muted">
                  {getShortId(product._id)}
                </span>
              </div>

              <h1 className="text-2xl font-medium tracking-[-0.015em] text-ink lg:text-3xl">
                {product.title || 'Untitled Product'}
              </h1>

              <div className="flex items-baseline gap-2.5 border-b border-hairline/40 pb-4">
                <span className="text-2xl font-semibold text-ink">
                  {formattedPrice}
                </span>
                <span className="text-xs font-medium tracking-wider text-ink-subtle">
                  {currency}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                  Description
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                  {product.description || 'No description provided.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                <button
                  className="flex w-full cursor-pointer items-center justify-center rounded-lg bg-gold px-6 py-3 text-sm font-semibold tracking-wide text-on-gold transition-colors duration-200 hover:bg-gold-hover focus:outline-none focus:ring-2 focus:ring-gold/50"
                  type="button"
                >
                  Buy Now
                </button>
                <button
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-hairline/60 bg-surface-card px-6 py-3 text-sm font-semibold tracking-wide text-ink transition-colors duration-200 hover:border-ink-subtle hover:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-hairline/50"
                  type="button"
                >
                  <ShoppingBagIcon />
                  <span>Add to Cart</span>
                </button>
              </div>

              <ListingDetailsTable imageCount={images.length} product={product} />
            </section>
          </div>
        )}
      </main>

      <footer className="mt-auto w-full border-t border-hairline/40 bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 sm:px-6 md:flex-row lg:px-8">
          <p className="text-[13px] text-ink-subtle">
            © 2026 Snitch. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              className="text-[11px] font-medium tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="#"
            >
              Privacy Policy
            </Link>
            <Link
              className="text-[11px] font-medium tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="#"
            >
              Terms of Service
            </Link>
            <Link
              className="text-[11px] font-medium tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="#"
            >
              Help
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default ProductDetail
