import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { useProduct } from '../hooks/useProduct'
import { useNavigate } from 'react-router'

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
}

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

function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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

function getUserInitial(name) {
  if (!name) return 'U'
  return name.charAt(0).toUpperCase()
}

function SearchIcon() {
  return (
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
}

function ChevronDownIcon() {
  return (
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
}

function GridViewIcon() {
  return (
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
      <rect height="7" rx="1" width="7" x="3" y="3" />
      <rect height="7" rx="1" width="7" x="14" y="3" />
      <rect height="7" rx="1" width="7" x="3" y="14" />
      <rect height="7" rx="1" width="7" x="14" y="14" />
    </svg>
  )
}

function ListViewIcon() {
  return (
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
      <line x1="8" x2="21" y1="6" y2="6" />
      <line x1="8" x2="21" y1="12" y2="12" />
      <line x1="8" x2="21" y1="18" y2="18" />
      <circle cx="4" cy="6" fill="currentColor" r="1" stroke="none" />
      <circle cx="4" cy="12" fill="currentColor" r="1" stroke="none" />
      <circle cx="4" cy="18" fill="currentColor" r="1" stroke="none" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5"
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
}

function CloseIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  )
}

function ImagePlaceholderIcon({ className = 'h-8 w-8' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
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
}

function CopyIcon() {
  return (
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
}

function CheckIcon() {
  return (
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
}

function ProductImage({ src, alt, className = '' , productId}) {
  const [failedSrc, setFailedSrc] = useState('')
  const hasFailed = Boolean(src) && failedSrc === src

  const navigate = useNavigate()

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
      onClick={()=> navigate(`/product/${productId}`)}
      alt={alt}
      className={`h-full w-full object-cover object-center ${className}`}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      src={src}
    />
  )
}

function ProductCard({ product, viewMode, onViewDetails, productId }) {
  const images = Array.isArray(product?.images) ? product.images : []
  const coverUrl = images[0]?.url
  const photoCount = images.length
  const currency = product?.price?.currency || 'INR'
  const formattedPrice = formatPrice(product?.price?.amount, currency)
  const formattedDate = formatDate(product?.createdAt)
  const shortId = getShortId(product?._id)
  const isList = viewMode === 'list'

  const navigate = useNavigate()

  return (
    <article
      className={`group flex overflow-hidden rounded-xl border border-hairline/40 bg-surface-card transition-colors duration-200 hover:border-hairline hover:bg-surface-elevated ${
        isList ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      <button
        aria-label={`Inspect ${product?.title || 'product'}`}
        className={`relative block shrink-0 cursor-pointer overflow-hidden bg-canvas text-left focus:outline-none focus:ring-2 focus:ring-gold/50 ${
          isList ? 'aspect-[4/3] w-full sm:aspect-[4/5] sm:w-44' : 'aspect-[4/5] w-full'
        }`}
        onClick={() => onViewDetails(product)}
        type="button"
      >
        <ProductImage
          alt={product?.title || 'Product'}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
          src={coverUrl}
          productId={product._id}
        />
        <span className="absolute top-3 right-3 rounded-full border border-hairline/60 bg-surface/85 px-2.5 py-1 text-[11px] font-medium tracking-wider text-ink backdrop-blur-sm">
          {photoCount === 1 ? '1 photo' : `${photoCount} photos`}
        </span>
      </button>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-1.5">
          <h3
            className="cursor-pointer text-base font-medium leading-snug text-ink transition-colors duration-200 hover:text-gold-soft"
            onClick={() => onViewDetails(product)}
          >
            {product?.title || 'Untitled Product'}
          </h3>
          <p
            className="text-[13px] leading-relaxed text-ink-subtle"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: isList ? 3 : 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product?.description || 'No description provided.'}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-hairline/35 pt-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold text-ink">
                {formattedPrice}
              </span>
              <span className="text-[11px] font-medium tracking-wider text-ink-subtle">
                {currency}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-ink-subtle">
              <span>{formattedDate}</span>
              <span aria-hidden="true" className="text-hairline">
                ·
              </span>
              <span className="font-mono text-ink-muted/80">{shortId}</span>
            </div>
          </div>

          <button
            className="group/btn inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold tracking-wider text-gold-soft transition-colors duration-200 hover:text-gold focus:outline-none"
            onClick={()=> navigate(`/product/${productId}`)}
            type="button"
          >
            <span>View Details</span>
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </article>
  )
}

// function ProductDetailModal({ product, onClose }) {
//   const images = useMemo(
//     () => (Array.isArray(product?.images) ? product.images : []),
//     [product],
//   )
//   const [activeIndex, setActiveIndex] = useState(0)
//   const [copiedField, setCopiedField] = useState('')

//   useEffect(() => {
//     if (!product) return undefined

//     const handleKeyDown = (event) => {
//       if (event.key === 'Escape') onClose()
//     }

//     const previousOverflow = document.body.style.overflow
//     document.body.style.overflow = 'hidden'
//     window.addEventListener('keydown', handleKeyDown)

//     return () => {
//       document.body.style.overflow = previousOverflow
//       window.removeEventListener('keydown', handleKeyDown)
//     }
//   }, [product, onClose])

//   if (!product) return null

//   const activeImage = images[activeIndex]?.url
//   const currency = product?.price?.currency || 'INR'

//   const handleCopy = async (value, fieldKey) => {
//     if (!value || !navigator?.clipboard) return
//     try {
//       await navigator.clipboard.writeText(value)
//       setCopiedField(fieldKey)
//       setTimeout(() => setCopiedField(''), 1800)
//     } catch {
//       // Clipboard API may be unavailable or denied
//     }
//   }

//   return (
//     <div
//       aria-labelledby="product-modal-title"
//       aria-modal="true"
//       className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 p-4 backdrop-blur-sm sm:p-6"
//       onClick={onClose}
//       role="dialog"
//     >
//       <div
//         className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-hairline/60 bg-surface-card"
//         onClick={(event) => event.stopPropagation()}
//       >
//         <div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline/40 bg-surface-card/95 px-6 py-4 backdrop-blur-sm">
//           <div className="flex items-center gap-3">
//             <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
//               Product Details
//             </span>
//             <span aria-hidden="true" className="h-3.5 w-px bg-hairline/60" />
//             <span className="font-mono text-xs text-ink-subtle">
//               {getShortId(product._id)}
//             </span>
//           </div>

//           <button
//             aria-label="Close product details"
//             className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-hairline/50 text-ink-muted transition-colors duration-200 hover:border-ink-subtle hover:text-ink"
//             onClick={onClose}
//             type="button"
//           >
//             <CloseIcon />
//           </button>
//         </div>

//         <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-12 md:p-8">
//           <div className="space-y-3 md:col-span-6">
//             <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-hairline/40 bg-canvas">
//               <ProductImage alt={product.title || 'Product'} src={activeImage} />
//               {images.length > 0 && (
//                 <span className="absolute right-3 bottom-3 rounded-full border border-hairline/60 bg-surface/85 px-2.5 py-1 text-[11px] font-medium tracking-wider text-ink-muted backdrop-blur-sm">
//                   {activeIndex + 1} / {images.length}
//                 </span>
//               )}
//             </div>

//             {images.length > 1 && (
//               <div className="grid grid-cols-5 gap-2.5">
//                 {images.map((image, index) => (
//                   <button
//                     aria-label={`View photo ${index + 1}`}
//                     className={`aspect-square cursor-pointer overflow-hidden rounded-lg border bg-canvas transition-colors duration-200 ${
//                       index === activeIndex
//                         ? 'border-gold'
//                         : 'border-hairline/40 opacity-70 hover:opacity-100'
//                     }`}
//                     key={image._id || image.url || index}
//                     onClick={() => setActiveIndex(index)}
//                     type="button"
//                   >
//                     <ProductImage
//                       alt={`${product.title || 'Product'} ${index + 1}`}
//                       src={image.url}
//                     />
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           <div className="flex flex-col justify-between gap-6 md:col-span-6">
//             <div className="space-y-5">
//               <div>
//                 <h2
//                   className="text-2xl font-medium tracking-tight text-ink"
//                   id="product-modal-title"
//                 >
//                   {product.title || 'Untitled Product'}
//                 </h2>

//                 <div className="mt-3 flex items-baseline gap-2">
//                   <span className="text-2xl font-semibold text-gold-soft">
//                     {formatPrice(product?.price?.amount, currency)}
//                   </span>
//                   <span className="text-xs font-medium tracking-wider text-ink-subtle">
//                     {currency}
//                   </span>
//                 </div>
//               </div>

//               <div className="border-t border-hairline/35 pt-4">
//                 <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
//                   Description
//                 </h3>
//                 <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
//                   {product.description || 'No description provided.'}
//                 </p>
//               </div>

//               <div className="border-t border-hairline/35 pt-4">
//                 <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
//                   Listing Details
//                 </h3>
//                 <dl className="space-y-3 text-xs">
//                   <div className="flex items-center justify-between gap-4">
//                     <dt className="text-ink-subtle">Product ID</dt>
//                     <dd className="flex items-center gap-2 font-mono text-ink">
//                       <span className="max-w-[180px] truncate sm:max-w-none">
//                         {product._id || '—'}
//                       </span>
//                       {product._id && (
//                         <button
//                           aria-label="Copy product ID"
//                           className="cursor-pointer text-ink-subtle transition-colors hover:text-gold-soft"
//                           onClick={() => handleCopy(product._id, 'id')}
//                           type="button"
//                         >
//                           {copiedField === 'id' ? <CheckIcon /> : <CopyIcon />}
//                         </button>
//                       )}
//                     </dd>
//                   </div>

//                   <div className="flex items-center justify-between gap-4">
//                     <dt className="text-ink-subtle">Seller ID</dt>
//                     <dd className="flex items-center gap-2 font-mono text-ink-muted">
//                       <span className="max-w-[180px] truncate sm:max-w-none">
//                         {product.seller || '—'}
//                       </span>
//                       {product.seller && (
//                         <button
//                           aria-label="Copy seller ID"
//                           className="cursor-pointer text-ink-subtle transition-colors hover:text-gold-soft"
//                           onClick={() => handleCopy(product.seller, 'seller')}
//                           type="button"
//                         >
//                           {copiedField === 'seller' ? <CheckIcon /> : <CopyIcon />}
//                         </button>
//                       )}
//                     </dd>
//                   </div>

//                   <div className="flex items-center justify-between gap-4">
//                     <dt className="text-ink-subtle">Media Assets</dt>
//                     <dd className="text-ink">
//                       {images.length} {images.length === 1 ? 'photo' : 'photos'}
//                     </dd>
//                   </div>

//                   <div className="flex items-center justify-between gap-4">
//                     <dt className="text-ink-subtle">Listed</dt>
//                     <dd className="text-ink">{formatDateTime(product.createdAt)}</dd>
//                   </div>

//                   <div className="flex items-center justify-between gap-4">
//                     <dt className="text-ink-subtle">Last Updated</dt>
//                     <dd className="text-ink">{formatDateTime(product.updatedAt)}</dd>
//                   </div>
//                 </dl>
//               </div>
//             </div>

//             <div className="flex items-center justify-end gap-3 border-t border-hairline/35 pt-5">
//               <button
//                 className="cursor-pointer rounded-lg border border-hairline/60 px-5 py-2.5 text-xs font-semibold tracking-wider text-ink transition-colors duration-200 hover:border-ink-subtle"
//                 onClick={onClose}
//                 type="button"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          className="overflow-hidden rounded-xl border border-hairline/30 bg-surface-card"
          key={index}
        >
          <div className="aspect-[4/5] w-full animate-pulse bg-surface-elevated" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-2/3 animate-pulse rounded bg-surface-elevated" />
            <div className="h-3 w-full animate-pulse rounded bg-surface-elevated/80" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-surface-elevated/80" />
            <div className="border-t border-hairline/25 pt-3">
              <div className="flex items-center justify-between">
                <div className="h-4 w-20 animate-pulse rounded bg-surface-elevated" />
                <div className="h-3 w-24 animate-pulse rounded bg-surface-elevated/80" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

const Home = () => {
  const { handleGetAllProducts } = useProduct()
  const rawProducts = useSelector((state) => state.product.products)
  const rawUser = useSelector((state) => state.auth.user)
  const activeUser = rawUser?.user || rawUser
  const isSeller = activeUser?.role === 'seller'
  const displayName = getUserDisplayName(activeUser)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [activeTab, setActiveTab] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)

  const handleRetry = () => {
    setIsLoading(true)
    setErrorMessage('')
    setReloadToken((token) => token + 1)
  }

  useEffect(() => {
    let cancelled = false

    async function loadProducts() {
      try {
        await handleGetAllProducts()
      } catch (error) {
        if (!cancelled) {
          const apiMessage =
            error?.response?.data?.message ||
            'Could not load products right now. Please try again.'
          setErrorMessage(apiMessage)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadToken])

  const products = useMemo(
    () => (Array.isArray(rawProducts) ? rawProducts : []),
    [rawProducts],
  )

  const stats = useMemo(() => {
    const latestTimestamp = products.reduce((latest, item) => {
      const time = item?.createdAt ? new Date(item.createdAt).getTime() : 0
      return Number.isFinite(time) && time > latest ? time : latest
    }, 0)

    const currencies = Array.from(
      new Set(products.map((item) => item?.price?.currency || 'INR')),
    )

    let currencyLabel = 'INR ₹'
    if (currencies.length === 1) {
      const code = currencies[0]
      const symbol = CURRENCY_SYMBOLS[code]
      currencyLabel = symbol ? `${code} ${symbol}` : code
    } else if (currencies.length > 1) {
      currencyLabel = `${currencies.length} Active`
    }

    return {
      total: String(products.length),
      latestDrop: latestTimestamp ? formatDate(latestTimestamp) : '—',
      currency: currencyLabel,
    }
  }, [products])

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const matching = products.filter((item) => {
      if (activeTab === 'gallery') {
        const photoCount = Array.isArray(item?.images) ? item.images.length : 0
        if (photoCount < 2) return false
      }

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
  }, [products, searchQuery, sortBy, activeTab])

  const scrollToCatalog = () => {
    const section = document.getElementById('catalog')
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleTabSelect = (tab) => {
    setActiveTab(tab)
    if (tab === 'all') {
      setSearchQuery('')
      setSortBy('newest')
    } else if (tab === 'newest') {
      setSortBy('newest')
    }
    scrollToCatalog()
  }

  const clearFilters = () => {
    setSearchQuery('')
    setActiveTab('all')
    setSortBy('newest')
  }

  const navLinkClass = (tab) =>
    `cursor-pointer pb-1 text-xs font-semibold tracking-wider transition-colors duration-200 ${
      activeTab === tab
        ? 'border-b-2 border-gold-soft text-gold-soft'
        : 'text-ink-muted hover:text-ink'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink antialiased selection:bg-gold selection:text-on-gold">
      <header className="sticky top-0 z-40 w-full border-b border-hairline/40 bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-3.5">
            <Link
              className="text-lg font-semibold uppercase tracking-[0.22em] text-ink transition-colors duration-200 hover:text-gold-soft"
              onClick={clearFilters}
              to="/"
            >
              Snitch
            </Link>
            <span aria-hidden="true" className="h-4 w-px bg-hairline/60" />
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
              Store
            </span>
          </div>

          <nav aria-label="Catalog navigation" className="hidden items-center gap-8 md:flex">
            <button
              className={navLinkClass('all')}
              onClick={() => handleTabSelect('all')}
              type="button"
            >
              All Products
            </button>
            <button
              className={navLinkClass('newest')}
              onClick={() => handleTabSelect('newest')}
              type="button"
            >
              New Arrivals
            </button>
            <button
              className={navLinkClass('gallery')}
              onClick={() => handleTabSelect('gallery')}
              type="button"
            >
              Multi-Photo
            </button>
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
              <div className="flex items-center gap-2.5">
                {isSeller ? (
                  <Link
                    className="rounded-lg bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-on-gold transition-colors duration-200 hover:bg-gold-hover"
                    to="/seller/create-product"
                  >
                    New Product
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-hairline/50 bg-surface-card px-3 py-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-[10px] font-semibold text-gold-soft">
                      {getUserInitial(displayName)}
                    </span>
                    <span className="max-w-[120px] truncate text-xs font-medium text-ink sm:max-w-[160px]">
                      {displayName}
                    </span>
                  </div>
                )}
              </div>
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

      <main className="w-full flex-1">
        <section className="border-b border-hairline/40 bg-canvas">
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-4 lg:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
                  Curated Catalog
                </p>
                <h1 className="text-3xl font-medium tracking-[-0.02em] text-ink sm:text-4xl lg:text-[48px] lg:leading-[56px]">
                  Objects of Quiet Precision.
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                  Explore every piece currently available directly from independent sellers on Snitch.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold tracking-wide text-on-gold transition-colors duration-200 hover:bg-gold-hover focus:outline-none focus:ring-2 focus:ring-gold/50"
                    onClick={scrollToCatalog}
                    type="button"
                  >
                    Browse Collection
                  </button>
                  {isSeller ? (
                    <Link
                      className="inline-flex items-center justify-center rounded-lg border border-hairline/60 px-5 py-2.5 text-sm font-semibold tracking-wide text-ink transition-colors duration-200 hover:border-ink-subtle"
                      to="/seller/dashboard"
                    >
                      Open Seller Studio
                    </Link>
                  ) : !activeUser ? (
                    <Link
                      className="inline-flex items-center justify-center rounded-lg border border-hairline/60 px-5 py-2.5 text-sm font-semibold tracking-wide text-ink transition-colors duration-200 hover:border-ink-subtle"
                      to="/register"
                    >
                      Become a Seller
                    </Link>
                  ) : (
                    <button
                      className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-hairline/60 px-5 py-2.5 text-sm font-semibold tracking-wide text-ink transition-colors duration-200 hover:border-ink-subtle"
                      onClick={() => handleTabSelect('newest')}
                      type="button"
                    >
                      View New Arrivals
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="grid grid-cols-3 divide-x divide-hairline/40 rounded-xl border border-hairline/40 bg-surface-card">
                  <div className="p-4 sm:p-5">
                    <p className="text-[11px] font-medium tracking-wider text-ink-subtle">
                      Total Products
                    </p>
                    <p className="mt-1 text-2xl font-medium text-ink">
                      {isLoading ? '—' : stats.total}
                    </p>
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="text-[11px] font-medium tracking-wider text-ink-subtle">
                      Latest Drop
                    </p>
                    <p className="mt-2 text-sm font-medium text-ink sm:text-base">
                      {isLoading ? '—' : stats.latestDrop}
                    </p>
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="text-[11px] font-medium tracking-wider text-ink-subtle">
                      Currency
                    </p>
                    <p className="mt-2 text-sm font-medium text-gold-soft sm:text-base">
                      {isLoading ? '—' : stats.currency}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className="mx-auto w-full max-w-7xl scroll-mt-16 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
          id="catalog"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-hairline/40 pb-6 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-medium tracking-tight text-ink">
                {activeTab === 'gallery'
                  ? 'Multi-Photo Listings'
                  : activeTab === 'newest'
                    ? 'New Arrivals'
                    : 'All Products'}
              </h2>
              <span className="rounded-full border border-hairline/40 bg-surface-card px-3 py-1 text-[11px] font-medium tracking-wider text-ink-muted">
                {isLoading
                  ? 'Loading...'
                  : `${filteredProducts.length} ${
                      filteredProducts.length === 1 ? 'Item' : 'Items'
                    }`}
              </span>
              {activeTab !== 'all' && (
                <button
                  className="cursor-pointer text-[11px] font-semibold tracking-wider text-gold-soft transition-colors hover:text-gold"
                  onClick={clearFilters}
                  type="button"
                >
                  Show all
                </button>
              )}
            </div>

            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-72">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle">
                  <SearchIcon />
                </span>
                <input
                  aria-label="Search products"
                  className="w-full rounded-lg border border-hairline/50 bg-surface-card py-2 pr-8 pl-9 text-[13px] text-ink placeholder:text-ink-subtle transition-colors duration-200 focus:border-gold focus:outline-none"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search products by title or description..."
                  type="text"
                  value={searchQuery}
                />
                {searchQuery && (
                  <button
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-ink-subtle transition-colors hover:text-ink"
                    onClick={() => setSearchQuery('')}
                    type="button"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="relative">
                <select
                  aria-label="Sort products"
                  className="w-full cursor-pointer appearance-none rounded-lg border border-hairline/50 bg-surface-card py-2 pr-9 pl-3 text-[13px] text-ink transition-colors duration-200 focus:border-gold focus:outline-none sm:w-auto"
                  onChange={(event) => setSortBy(event.target.value)}
                  value={sortBy}
                >
                  <option className="bg-surface text-ink" value="newest">
                    Newest First
                  </option>
                  <option className="bg-surface text-ink" value="oldest">
                    Oldest First
                  </option>
                  <option className="bg-surface text-ink" value="price-asc">
                    Price: Low to High
                  </option>
                  <option className="bg-surface text-ink" value="price-desc">
                    Price: High to Low
                  </option>
                  <option className="bg-surface text-ink" value="title-asc">
                    Title: A–Z
                  </option>
                </select>
                <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-muted">
                  <ChevronDownIcon />
                </span>
              </div>

              <div className="inline-flex items-center self-start rounded-lg border border-hairline/50 bg-surface-card p-0.5 sm:self-auto">
                <button
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`inline-flex cursor-pointer items-center justify-center rounded p-1.5 transition-colors duration-200 ${
                    viewMode === 'grid'
                      ? 'bg-surface-elevated text-gold-soft'
                      : 'text-ink-subtle hover:text-ink'
                  }`}
                  onClick={() => setViewMode('grid')}
                  type="button"
                >
                  <GridViewIcon />
                </button>
                <button
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`inline-flex cursor-pointer items-center justify-center rounded p-1.5 transition-colors duration-200 ${
                    viewMode === 'list'
                      ? 'bg-surface-elevated text-gold-soft'
                      : 'text-ink-subtle hover:text-ink'
                  }`}
                  onClick={() => setViewMode('list')}
                  type="button"
                >
                  <ListViewIcon />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8">
            {isLoading ? (
              <CatalogSkeleton />
            ) : errorMessage ? (
              <div
                className="flex flex-col items-center justify-center gap-4 rounded-xl border border-danger/30 bg-danger/10 px-6 py-14 text-center"
                role="alert"
              >
                <p className="text-sm font-medium text-danger">{errorMessage}</p>
                <button
                  className="cursor-pointer rounded-lg border border-danger/40 px-4 py-2 text-xs font-semibold tracking-wider text-ink transition-colors duration-200 hover:border-danger"
                  onClick={handleRetry}
                  type="button"
                >
                  Try Again
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-hairline/40 bg-surface-card px-6 py-16 text-center">
                <p className="text-base font-medium text-ink">
                  No products published yet.
                </p>
                <p className="max-w-md text-[13px] text-ink-subtle">
                  New pieces added by sellers on Snitch will appear here automatically.
                </p>
                {isSeller && (
                  <Link
                    className="mt-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold tracking-wider text-on-gold transition-colors duration-200 hover:bg-gold-hover"
                    to="/seller/create-product"
                  >
                    Create First Product
                  </Link>
                )}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-hairline/40 bg-surface-card px-6 py-16 text-center">
                <p className="text-base font-medium text-ink">
                  No products match your search.
                </p>
                <p className="text-[13px] text-ink-subtle">
                  Try adjusting your search query or clearing the active filter.
                </p>
                <button
                  className="mt-2 cursor-pointer rounded-lg border border-hairline/60 px-4 py-2 text-xs font-semibold tracking-wider text-ink transition-colors duration-200 hover:border-ink-subtle"
                  onClick={clearFilters}
                  type="button"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'list'
                    ? 'grid grid-cols-1 gap-4'
                    : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                }
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product._id || product.title}
                    onViewDetails={setSelectedProduct}
                    product={product}
                    viewMode={viewMode}
                    productId={product._id}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="mt-auto w-full border-t border-hairline/40 bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:px-6 md:flex-row lg:px-8">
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

export default Home
