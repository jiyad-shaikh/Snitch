import { memo, useCallback, useEffect, useMemo, useState } from 'react'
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

const ShieldCheckIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4 text-gold-soft/90"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.65"
    viewBox="0 0 24 24"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

const SparklesIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4 text-gold-soft/90"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.65"
    viewBox="0 0 24 24"
  >
    <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
  </svg>
)

const TruckIcon = () => (
  <svg
    aria-hidden="true"
    className="h-4 w-4 text-gold-soft/90"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.65"
    viewBox="0 0 24 24"
  >
    <rect height="11" rx="1" width="13" x="1" y="6" />
    <path d="M14 9h4l4 4v4h-8V9z" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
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
    <div className="flex flex-col items-center gap-3 lg:col-span-6">
      <div
        className={`group relative aspect-[4/5] w-full max-w-[400px] overflow-hidden rounded-2xl border border-hairline/50 bg-surface-card sm:max-w-[440px] ${
          imageCount > 1
            ? 'lg:h-[min(450px,calc(100vh-16.5rem))] lg:w-auto lg:max-w-full'
            : 'lg:h-[min(520px,calc(100vh-12.5rem))] lg:w-auto lg:max-w-full'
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
        <div className="grid w-full max-w-[400px] grid-cols-5 gap-2.5 sm:max-w-[440px] lg:max-w-[360px]">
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

const ProductDetailSkeleton = () => (
  <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
    <div className="flex flex-col items-center justify-center lg:col-span-6">
      <div className="aspect-[4/5] w-full max-w-[400px] animate-pulse rounded-2xl border border-hairline/30 bg-surface-card sm:max-w-[440px] lg:h-[min(520px,calc(100vh-12.5rem))] lg:w-auto lg:max-w-full" />
    </div>
    <div className="flex flex-col justify-between gap-6 rounded-2xl border border-hairline/35 bg-surface-card p-6 sm:p-8 lg:col-span-6">
      <div className="space-y-5">
        <div className="h-3 w-28 animate-pulse rounded bg-surface-elevated" />
        <div className="h-9 w-3/4 animate-pulse rounded bg-surface-elevated" />
        <div className="border-b border-hairline/30 pb-5">
          <div className="h-8 w-32 animate-pulse rounded bg-surface-elevated" />
        </div>
        <div className="space-y-2.5">
          <div className="h-3 w-20 animate-pulse rounded bg-surface-elevated" />
          <div className="h-4 w-full animate-pulse rounded bg-surface-elevated/80" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-surface-elevated/80" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-12 w-full animate-pulse rounded-lg bg-surface-elevated" />
        <div className="h-12 w-full animate-pulse rounded-lg bg-surface-elevated" />
        <div className="mt-4 h-12 w-full animate-pulse rounded-lg bg-surface-elevated/60" />
      </div>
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

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-4 sm:px-6 lg:flex lg:flex-col lg:justify-center lg:px-8 lg:py-5">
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
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <ProductGallery
              images={images}
              key={product._id || productId}
              title={product.title}
            />

            <section className="flex flex-col justify-between gap-7 rounded-2xl border border-hairline/45 bg-surface-card p-6 sm:p-8 lg:col-span-6">
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-soft">
                    Snitch Catalog
                  </span>
                  <h1 className="text-2xl font-medium tracking-[-0.015em] text-ink sm:text-3xl lg:text-[32px] lg:leading-[40px]">
                    {product.title || 'Untitled Product'}
                  </h1>
                </div>

                <div className="flex items-baseline gap-2.5 border-b border-hairline/40 pb-5">
                  <span className="text-3xl font-semibold tracking-tight text-ink">
                    {formattedPrice}
                  </span>
                  <span className="text-xs font-medium tracking-wider text-ink-subtle">
                    {currency}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    Description
                  </h2>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                    {product.description || 'No description provided.'}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div className="flex flex-col gap-3">
                  <button
                    className="flex w-full cursor-pointer items-center justify-center rounded-lg bg-gold px-6 py-3.5 text-sm font-semibold tracking-wide text-on-gold transition-colors duration-200 hover:bg-gold-hover focus:outline-none focus:ring-2 focus:ring-gold/50"
                    type="button"
                  >
                    Buy Now
                  </button>
                  <button
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-hairline/60 bg-canvas px-6 py-3.5 text-sm font-semibold tracking-wide text-ink transition-colors duration-200 hover:border-ink-subtle hover:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-hairline/50"
                    type="button"
                  >
                    <ShoppingBagIcon />
                    <span>Add to Cart</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 divide-x divide-hairline/35 border-t border-hairline/35 pt-4 text-center">
                  <div className="flex flex-col items-center gap-1.5 px-2">
                    <SparklesIcon />
                    <span className="text-[11px] font-medium text-ink-muted">
                      Curated Piece
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 px-2">
                    <ShieldCheckIcon />
                    <span className="text-[11px] font-medium text-ink-muted">
                      Secure Checkout
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 px-2">
                    <TruckIcon />
                    <span className="text-[11px] font-medium text-ink-muted">
                      Direct Dispatch
                    </span>
                  </div>
                </div>
              </div>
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
