import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useSelector } from 'react-redux'
import { useProduct } from '../hooks/useProduct'

const CURRENCY_OPTIONS = ['INR', 'USD', 'EUR', 'GBP']
const QUICK_ATTRIBUTE_KEYS = ['Size', 'Color', 'Material', 'Weight']
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_VARIANT_IMAGES = 7
const LOW_STOCK_THRESHOLD = 5
const EMPTY_ARRAY = []

const STOCK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'in-stock', label: 'In Stock' },
  { id: 'low-stock', label: 'Low Stock' },
  { id: 'out-of-stock', label: 'Out of Stock' },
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

function getVariantAttributes(variant) {
  const source = variant?.atrributes ?? variant?.attributes
  if (!source) return EMPTY_ARRAY
  if (source instanceof Map) return Array.from(source.entries())
  if (typeof source === 'object') return Object.entries(source)
  return EMPTY_ARRAY
}

function getStockStatus(stock) {
  const numericStock = Number(stock) || 0
  if (numericStock <= 0) {
    return {
      key: 'out-of-stock',
      label: 'Out of Stock',
      className: 'border-danger/40 bg-danger/10 text-danger',
    }
  }
  if (numericStock <= LOW_STOCK_THRESHOLD) {
    return {
      key: 'low-stock',
      label: 'Low Stock',
      className: 'border-gold/45 bg-gold/10 text-gold-soft',
    }
  }
  return {
    key: 'in-stock',
    label: 'In Stock',
    className: 'border-[#48d0ff]/30 bg-[#48d0ff]/10 text-[#aee6ff]',
  }
}

function makeLocalId() {
  return `var-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function createAttrRow(key = '', value = '') {
  return { id: makeLocalId(), key, value }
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

const UploadIcon = () => (
  <svg
    aria-hidden="true"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.6"
    viewBox="0 0 24 24"
  >
    <path d="M12 16V4" />
    <path d="m7 9 5-5 5 5" />
    <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
)

const TrashIcon = () => (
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
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
  </svg>
)

const CloseIcon = ({ className = 'h-3.5 w-3.5' }) => (
  <svg
    aria-hidden="true"
    className={className}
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

const ImagePlaceholderIcon = () => (
  <svg
    aria-hidden="true"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.5"
    viewBox="0 0 24 24"
  >
    <rect height="18" rx="2" width="18" x="3" y="3" />
    <circle cx="9" cy="9" r="1.5" />
    <path d="m21 15-4.5-4.5L6 21" />
  </svg>
)

const ProductImage = memo(function ProductImage({ src, alt, className = '' }) {
  const [failedSrc, setFailedSrc] = useState('')
  const hasFailed = Boolean(src) && failedSrc === src

  if (!src || hasFailed) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-canvas text-ink-subtle/70 ${className}`}
      >
        <ImagePlaceholderIcon />
      </div>
    )
  }

  return (
    <img
      alt={alt}
      className={`h-full w-full object-cover object-center ${className}`}
      decoding="async"
      loading="lazy"
      onError={() => setFailedSrc(src)}
      src={src}
    />
  )
})

const BaseProductBanner = memo(function BaseProductBanner({
  product,
  stats,
}) {
  const images = Array.isArray(product?.images) ? product.images : EMPTY_ARRAY
  const coverUrl = images[0]?.url
  const currency = product?.price?.currency || 'INR'

  return (
    <section className="rounded-xl border border-hairline/50 bg-surface-card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4 sm:items-center sm:gap-5">
          <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg border border-hairline/50 bg-canvas sm:w-24">
            <ProductImage alt={product?.title || 'Product'} src={coverUrl} />
          </div>

          <div className="min-w-0 space-y-1.5">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
              Base Product
            </span>
            <h1 className="truncate text-xl font-medium tracking-tight text-ink sm:text-2xl">
              {product?.title || 'Untitled Product'}
            </h1>
            <p
              className="max-w-xl text-sm text-ink-muted"
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {product?.description || 'No description provided.'}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[13px] text-ink-subtle">
              <span className="text-sm font-semibold text-ink">
                {formatPrice(product?.price?.amount, currency)} {currency}
              </span>
              <span aria-hidden="true" className="text-hairline">
                ·
              </span>
              <span>
                ID <span className="font-mono text-ink-muted">{getShortId(product?._id)}</span>
              </span>
              <span aria-hidden="true" className="text-hairline">
                ·
              </span>
              <span>
                Listed <span className="text-ink-muted">{formatDate(product?.createdAt)}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-2 divide-y divide-hairline/40 rounded-xl border border-hairline/50 bg-canvas sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-3 sm:px-5 sm:py-3.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              Total Variants
            </span>
            <span className="mt-1 block text-xl font-medium text-ink">
              {stats.totalVariants}
            </span>
          </div>
          <div className="border-l border-hairline/40 px-4 py-3 sm:border-l-0 sm:px-5 sm:py-3.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              Total Stock
            </span>
            <span className="mt-1 block text-xl font-medium text-ink">
              {stats.totalStock}
            </span>
          </div>
          <div className="px-4 py-3 sm:px-5 sm:py-3.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              Low / Out
            </span>
            <span className="mt-1 block text-xl font-medium text-gold-soft">
              {stats.lowOrOut}
            </span>
          </div>
          <div className="border-l border-hairline/40 px-4 py-3 sm:border-l-0 sm:px-5 sm:py-3.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              Media Assets
            </span>
            <span className="mt-1 block text-xl font-medium text-ink">
              {stats.mediaAssets}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
})

const VariantCard = memo(function VariantCard({
  variant,
  fallbackImage,
  index,
  onStockChange,
  onRemove,
}) {
  const images = Array.isArray(variant?.images) ? variant.images : EMPTY_ARRAY
  const coverUrl = images[0]?.url || fallbackImage
  const entries = getVariantAttributes(variant)
  const stock = Number(variant?.stock) || 0
  const status = getStockStatus(stock)
  const currency = variant?.price?.currency || 'INR'
  const variantKey = variant._id || variant.localId

  const handleDecrement = () => {
    onStockChange(variantKey, Math.max(0, stock - 1))
  }

  const handleIncrement = () => {
    onStockChange(variantKey, stock + 1)
  }

  const handleInputChange = (event) => {
    const raw = event.target.value
    if (raw === '') {
      onStockChange(variantKey, 0)
      return
    }
    const parsed = parseInt(raw, 10)
    if (!Number.isNaN(parsed)) {
      onStockChange(variantKey, Math.max(0, parsed))
    }
  }

  return (
    <article className="rounded-xl border border-hairline/50 bg-surface-card p-4 transition-colors duration-200 hover:border-hairline hover:bg-surface-elevated">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-start gap-4">
          <div className="relative h-[90px] w-[72px] shrink-0 overflow-hidden rounded-lg border border-hairline/50 bg-canvas">
            <ProductImage
              alt={`Variant ${index + 1}`}
              src={coverUrl}
            />
            {images.length > 1 && (
              <span className="absolute right-1 bottom-1 rounded border border-hairline/60 bg-canvas/90 px-1.5 py-0.5 text-[10px] font-medium text-ink">
                {images.length}
              </span>
            )}
          </div>

          <div className="min-w-0 space-y-2">
            {entries.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {entries.map(([key, value]) => (
                  <span
                    className="rounded border border-hairline/50 bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                    key={`${key}-${value}`}
                  >
                    {key}: {value}
                  </span>
                ))}
              </div>
            ) : (
              <span className="inline-block rounded border border-hairline/40 bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-subtle">
                Default Variant #{index + 1}
              </span>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sm font-semibold text-ink">
                {formatPrice(variant?.price?.amount, currency)} {currency}
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${status.className}`}
              >
                {status.label}
              </span>
            </div>

            <p className="text-[11px] text-ink-subtle">
              Stock: <span className="font-medium text-ink-muted">{stock}</span>{' '}
              {stock === 1 ? 'unit' : 'units'}
              {variant?.isLocalDraft && (
                <span className="ml-2 text-gold-soft/80">· Unsaved draft</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 sm:pl-4">
          <div className="flex items-center overflow-hidden rounded-lg border border-hairline/60 bg-canvas">
            <button
              aria-label={`Decrease stock for variant ${index + 1}`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center text-ink-muted transition-colors duration-150 hover:bg-surface-elevated hover:text-ink"
              onClick={handleDecrement}
              type="button"
            >
              −
            </button>
            <input
              aria-label={`Stock quantity for variant ${index + 1}`}
              className="h-8 w-12 [appearance:textfield] border-x border-hairline/50 bg-transparent text-center text-xs font-semibold text-ink focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              min="0"
              onChange={handleInputChange}
              type="number"
              value={stock}
            />
            <button
              aria-label={`Increase stock for variant ${index + 1}`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center text-ink-muted transition-colors duration-150 hover:bg-surface-elevated hover:text-ink"
              onClick={handleIncrement}
              type="button"
            >
              +
            </button>
          </div>

          <button
            aria-label={`Delete variant ${index + 1}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-hairline/60 bg-canvas text-ink-subtle transition-colors duration-150 hover:border-danger/40 hover:text-danger"
            onClick={() => onRemove(variantKey)}
            type="button"
          >
            <TrashIcon />
          </button>
        </div>
      </div>
    </article>
  )
})

const CreateVariantForm = memo(function CreateVariantForm({
  defaultPrice,
  defaultCurrency,
  onCreateVariant,
}) {
  const [priceAmount, setPriceAmount] = useState(defaultPrice ?? '')
  const [currency, setCurrency] = useState(defaultCurrency || 'INR')
  const [stock, setStock] = useState(0)
  const [attributes, setAttributes] = useState(() => [
    createAttrRow('Size', ''),
    createAttrRow('Color', ''),
  ])
  const [images, setImages] = useState([]) // [{ id, url, isObjectUrl }]
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const fileInputRef = useRef(null)
  const imagesRef = useRef(images)

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => {
        if (img.isObjectUrl) URL.revokeObjectURL(img.url)
      })
    }
  }, [])

  const clearFeedback = () => {
    if (errorMessage) setErrorMessage('')
    if (successMessage) setSuccessMessage('')
  }

  const addFiles = (fileList) => {
    if (!fileList || fileList.length === 0) return
    clearFeedback()

    const incoming = Array.from(fileList)
    const valid = incoming.filter((file) => ACCEPTED_IMAGE_TYPES.includes(file.type))

    if (valid.length !== incoming.length) {
      setErrorMessage('Only JPG, PNG, and WEBP images are supported.')
    }

    if (valid.length === 0) return

    const remaining = MAX_VARIANT_IMAGES - images.length
    if (remaining <= 0) {
      setErrorMessage(`Maximum ${MAX_VARIANT_IMAGES} images per variant.`)
      return
    }

    const nextItems = valid.slice(0, remaining).map((file) => ({
      id: makeLocalId(),
      file,
      url: URL.createObjectURL(file),
      isObjectUrl: true,
  }))

    setImages((prev) => [...prev, ...nextItems])
  }

  const handleAddImageUrl = () => {
    clearFeedback()
    const trimmed = imageUrlInput.trim()
    if (!trimmed) return

    try {
      const parsed = new URL(trimmed)
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        setErrorMessage('Image URL must start with http:// or https://')
        return
      }
    } catch {
      setErrorMessage('Please enter a valid image URL.')
      return
    }

    if (images.length >= MAX_VARIANT_IMAGES) {
      setErrorMessage(`Maximum ${MAX_VARIANT_IMAGES} images per variant.`)
      return
    }

    setImages((prev) => [...prev, { id: makeLocalId(), url: trimmed, isObjectUrl: false }])
    setImageUrlInput('')
  }

  const handleRemoveImage = (id) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.isObjectUrl) URL.revokeObjectURL(target.url)
      return prev.filter((item) => item.id !== id)
    })
  }

  const handleAttributeChange = (id, field, value) => {
    clearFeedback()
    setAttributes((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    )
  }

  const handleAddQuickAttribute = (keyName) => {
    clearFeedback()
    setAttributes((prev) => {
      const exists = prev.some(
        (row) => row.key.trim().toLowerCase() === keyName.toLowerCase(),
      )
      if (exists) return prev
      return [...prev, createAttrRow(keyName, '')]
    })
  }

  const handleRemoveAttribute = (id) => {
    setAttributes((prev) => prev.filter((row) => row.id !== id))
  }

  const handleReset = () => {
    images.forEach((img) => {
      if (img.isObjectUrl) URL.revokeObjectURL(img.url)
    })
    setPriceAmount(defaultPrice ?? '')
    setCurrency(defaultCurrency || 'INR')
    setStock(0)
    setAttributes([createAttrRow('Size', ''), createAttrRow('Color', '')])
    setImages([])
    setImageUrlInput('')
    setErrorMessage('')
    setSuccessMessage('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    clearFeedback()
    setErrorMessage('')

    const numericPrice = Number(priceAmount)
    const numericStock = Number(stock)

    if (
        String(priceAmount).trim() === '' ||
        !Number.isFinite(numericPrice) ||
        numericPrice <= 0
    ) {
        setErrorMessage('Please enter a valid price greater than 0.')
        return
    }

    if (!Number.isInteger(numericStock) || numericStock < 0) {
        setErrorMessage('Stock must be a non-negative whole number.')
        return
    }

    const variantAttributes = {}
    const usedKeys = new Set()

    for (const row of attributes) {
        const key = row.key.trim()
        const value = row.value.trim()

        if (!key && !value) continue

        if (!key || !value) {
            setErrorMessage("Complete both key and value.")
            return
        }

        const normalizedKey = key.toLowerCase()

        if (usedKeys.has(normalizedKey)) {
            setErrorMessage(`Duplicate attribute: ${key}`)
            return
        }

        usedKeys.add(normalizedKey)
        variantAttributes[key] = value
    }

    const newVariant = {
        price: {
            amount: numericPrice,
            currency
        },
        stock: numericStock,
        attributes: variantAttributes,
        images
    }

    try {
        await onCreateVariant(newVariant)

        // Reset only after successful backend response
        setPriceAmount(defaultPrice ?? '')
        setCurrency(defaultCurrency || 'INR')
        setStock(0)
        setAttributes([
            createAttrRow('Size', ''),
            createAttrRow('Color', '')
        ])
        setImages([])
        setImageUrlInput('')

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }

        setSuccessMessage('Variant added successfully!')

    } catch (error) {
        setErrorMessage(
            error?.response?.data?.message ||
            'Failed to add variant. Please try again.'
        )
    }
}

  return (
    <aside className="rounded-xl border border-hairline/50 bg-surface-card p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
      <div className="space-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-soft">
          New Variant
        </span>
        <h2 className="text-xl font-medium tracking-tight text-ink">
          Add Product Variant
        </h2>
        <p className="text-[13px] text-ink-muted">
          Define pricing, stock quantity, custom attributes, and imagery.
        </p>
      </div>

      {(errorMessage || successMessage) && (
        <div className="mt-4">
          {errorMessage && (
            <div
              className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
              role="alert"
            >
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div
              className="rounded-lg border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-xs text-gold-soft"
              role="status"
            >
              {successMessage}
            </div>
          )}
        </div>
      )}

      <form className="mt-5 space-y-5" noValidate onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              className="block text-xs font-semibold tracking-wider text-ink-muted"
              htmlFor="variant-price"
            >
              Price Amount
            </label>
            <input
              className="w-full rounded-lg border border-hairline/60 bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-subtle/70 transition-colors duration-200 focus:border-gold focus:outline-none"
              id="variant-price"
              min="0"
              onChange={(event) => {
                clearFeedback()
                setPriceAmount(event.target.value)
              }}
              placeholder="1000"
              step="0.01"
              type="number"
              value={priceAmount}
            />
          </div>

          <div className="space-y-1.5">
            <label
              className="block text-xs font-semibold tracking-wider text-ink-muted"
              htmlFor="variant-currency"
            >
              Currency
            </label>
            <div className="relative">
              <select
                className="w-full cursor-pointer appearance-none rounded-lg border border-hairline/60 bg-canvas px-3 py-2 pr-9 text-sm text-ink transition-colors duration-200 focus:border-gold focus:outline-none"
                id="variant-currency"
                onChange={(event) => {
                  clearFeedback()
                  setCurrency(event.target.value)
                }}
                value={currency}
              >
                {CURRENCY_OPTIONS.map((code) => (
                  <option className="bg-surface text-ink" key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-muted">
                <ChevronDownIcon />
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            className="block text-xs font-semibold tracking-wider text-ink-muted"
            htmlFor="variant-stock"
          >
            Initial Stock
          </label>
          <div className="flex w-full items-center overflow-hidden rounded-lg border border-hairline/60 bg-canvas">
            <button
              aria-label="Decrease initial stock"
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-ink-muted transition-colors duration-150 hover:bg-surface-elevated hover:text-ink"
              onClick={() => setStock((prev) => Math.max(0, Number(prev) - 1))}
              type="button"
            >
              −
            </button>
            <input
              className="h-10 flex-1 [appearance:textfield] border-x border-hairline/50 bg-transparent text-center text-sm text-ink focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              id="variant-stock"
              min="0"
              onChange={(event) => {
                const val = parseInt(event.target.value, 10)
                setStock(Number.isNaN(val) ? 0 : Math.max(0, val))
              }}
              type="number"
              value={stock}
            />
            <button
              aria-label="Increase initial stock"
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-ink-muted transition-colors duration-150 hover:bg-surface-elevated hover:text-ink"
              onClick={() => setStock((prev) => Number(prev) + 1)}
              type="button"
            >
              +
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-ink-muted">
              Attributes
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ATTRIBUTE_KEYS.map((keyName) => (
                <button
                  className="cursor-pointer rounded border border-hairline/50 bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-muted transition-colors duration-150 hover:border-gold/60 hover:text-gold-soft"
                  key={keyName}
                  onClick={() => handleAddQuickAttribute(keyName)}
                  type="button"
                >
                  + {keyName}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {attributes.map((row) => (
              <div className="flex items-center gap-2" key={row.id}>
                <input
                  aria-label="Attribute name"
                  className="w-1/2 rounded-lg border border-hairline/60 bg-canvas px-3 py-1.5 text-[13px] text-ink placeholder:text-ink-subtle/70 focus:border-gold focus:outline-none"
                  onChange={(event) =>
                    handleAttributeChange(row.id, 'key', event.target.value)
                  }
                  placeholder="Key (e.g. Size)"
                  type="text"
                  value={row.key}
                />
                <input
                  aria-label="Attribute value"
                  className="w-1/2 rounded-lg border border-hairline/60 bg-canvas px-3 py-1.5 text-[13px] text-ink placeholder:text-ink-subtle/70 focus:border-gold focus:outline-none"
                  onChange={(event) =>
                    handleAttributeChange(row.id, 'value', event.target.value)
                  }
                  placeholder="Value (e.g. M)"
                  type="text"
                  value={row.value}
                />
                <button
                  aria-label="Remove attribute row"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-hairline/60 bg-canvas text-ink-subtle transition-colors duration-150 hover:border-danger/40 hover:text-danger"
                  onClick={() => handleRemoveAttribute(row.id)}
                  type="button"
                >
                  <CloseIcon />
                </button>
              </div>
            ))}
          </div>

          <button
            className="w-full cursor-pointer rounded-lg border border-hairline/60 bg-transparent py-2 text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:bg-surface-elevated hover:text-ink"
            onClick={() => setAttributes((prev) => [...prev, createAttrRow()])}
            type="button"
          >
            + Add Attribute
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label
              className="text-xs font-semibold tracking-wider text-ink-muted"
              htmlFor="variant-images-input"
            >
              Variant Images
            </label>
            <span className="text-[11px] font-medium text-ink-subtle">
              {images.length} / {MAX_VARIANT_IMAGES}
            </span>
          </div>

          <input
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            className="sr-only"
            disabled={images.length >= MAX_VARIANT_IMAGES}
            id="variant-images-input"
            multiple
            onChange={(event) => {
              addFiles(event.target.files)
              event.target.value = ''
            }}
            ref={fileInputRef}
            type="file"
          />

          <label
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-4 text-center transition-colors duration-200 ${
              images.length >= MAX_VARIANT_IMAGES
                ? 'cursor-not-allowed border-hairline/30 bg-canvas/50 opacity-60'
                : isDragging
                  ? 'border-gold bg-gold/5'
                  : 'border-hairline/70 bg-canvas hover:border-ink-subtle'
            }`}
            htmlFor={images.length >= MAX_VARIANT_IMAGES ? undefined : 'variant-images-input'}
            onDragLeave={(event) => {
              event.preventDefault()
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setIsDragging(false)
              }
            }}
            onDragOver={(event) => {
              event.preventDefault()
              if (images.length < MAX_VARIANT_IMAGES && !isDragging) {
                setIsDragging(true)
              }
            }}
            onDrop={(event) => {
              event.preventDefault()
              setIsDragging(false)
              addFiles(event.dataTransfer.files)
            }}
          >
            <span className={`mb-1 ${isDragging ? 'text-gold' : 'text-ink-subtle'}`}>
              <UploadIcon />
            </span>
            <span className="text-[13px] text-ink-muted">
              Drop images or browse · JPG, PNG, WEBP
            </span>
          </label>

          <div className="flex items-center gap-2">
            <input
              aria-label="Variant image URL"
              className="min-w-0 flex-1 rounded-lg border border-hairline/60 bg-canvas px-3 py-2 text-[13px] text-ink placeholder:text-ink-subtle/70 focus:border-gold focus:outline-none"
              onChange={(event) => {
                clearFeedback()
                setImageUrlInput(event.target.value)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  handleAddImageUrl()
                }
              }}
              placeholder="Or paste image URL (optional)"
              type="url"
              value={imageUrlInput}
            />
            <button
              className="shrink-0 cursor-pointer rounded-lg border border-hairline/60 bg-canvas px-3 py-2 text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:border-ink-subtle hover:text-ink"
              onClick={handleAddImageUrl}
              type="button"
            >
              Add
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((item, idx) => (
                <div
                  className="group relative aspect-[4/5] overflow-hidden rounded-lg border border-hairline/50 bg-canvas"
                  key={item.id}
                >
                  <ProductImage alt={`Preview ${idx + 1}`} src={item.url} />
                  <button
                    aria-label={`Remove preview ${idx + 1}`}
                    className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-hairline/70 bg-canvas/90 text-ink hover:text-danger"
                    onClick={() => handleRemoveImage(item.id)}
                    type="button"
                  >
                    <CloseIcon className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-hairline/40 pt-4">
          <button
            className="cursor-pointer rounded-lg border border-hairline/60 bg-transparent px-4 py-2.5 text-sm font-semibold tracking-wide text-ink transition-colors duration-200 hover:bg-surface-elevated"
            onClick={handleReset}
            type="button"
          >
            Reset
          </button>
          <button
            className="flex-1 cursor-pointer rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold tracking-wide text-on-gold transition-colors duration-200 hover:bg-gold-hover focus:outline-none focus:ring-2 focus:ring-gold/50"
            type="submit"
          >
            Create Variant
          </button>
        </div>
      </form>
    </aside>
  )
})

const SellerProductSkeleton = () => (
  <div className="space-y-6">
    <div className="h-32 w-full animate-pulse rounded-xl border border-hairline/30 bg-surface-card" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <div className="h-10 w-56 animate-pulse rounded bg-surface-elevated" />
        <div className="h-28 w-full animate-pulse rounded-xl border border-hairline/30 bg-surface-card" />
        <div className="h-28 w-full animate-pulse rounded-xl border border-hairline/30 bg-surface-card" />
      </div>
      <div className="h-[460px] w-full animate-pulse rounded-xl border border-hairline/30 bg-surface-card lg:col-span-5" />
    </div>
  </div>
)

const SellerProductDetail = () => {
  const { productId } = useParams()
  const { handleGetProductById, handleAddProductVariant } = useProduct()

  const cachedProduct = useSelector(
    (state) =>
      state.product.sellerProducts.find((item) => item?._id === productId) ||
      state.product.products.find((item) => item?._id === productId) ||
      null,
  )

  const [fetchedProduct, setFetchedProduct] = useState(null)
  const [variants, setVariants] = useState(() =>
    Array.isArray(cachedProduct?.variants) ? cachedProduct.variants : EMPTY_ARRAY,
  )
  const [hasDirtyChanges, setHasDirtyChanges] = useState(false)
  const [isLoading, setIsLoading] = useState(!cachedProduct)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [stockFilter, setStockFilter] = useState('all')
  const [reloadToken, setReloadToken] = useState(0)

  const product = fetchedProduct?._id === productId ? fetchedProduct : cachedProduct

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
            setVariants(Array.isArray(data.variants) ? data.variants : EMPTY_ARRAY)
            setHasDirtyChanges(false)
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
      document.title = `${product.title} — Seller Studio`
    }
    return () => {
      document.title = previousTitle
    }
  }, [product?.title])

  const handleCreateVariant = useCallback(async (newVariant) => {
    const updatedProduct = await handleAddProductVariant(
        productId,
        newVariant
    )

    if (!updatedProduct) {
        throw new Error("Product update failed")
    }

    // Update product information from backend
    setFetchedProduct(updatedProduct)

    // Update variants with actual MongoDB data
    setVariants(
        Array.isArray(updatedProduct.variants)
            ? updatedProduct.variants
            : []
    )

    setHasDirtyChanges(false)

    return updatedProduct

}, [productId, handleAddProductVariant])

  const handleStockChange = useCallback((variantKey, nextStock) => {
    setVariants((prev) =>
      prev.map((item) =>
        (item._id || item.localId) === variantKey
          ? { ...item, stock: Math.max(0, nextStock) }
          : item,
      ),
    )
    setHasDirtyChanges(true)
  }, [])

  const handleRemoveVariant = useCallback((variantKey) => {
    setVariants((prev) => {
      const target = prev.find((item) => (item._id || item.localId) === variantKey)
      if (target && Array.isArray(target.images)) {
        target.images.forEach((img) => {
          if (typeof img?.url === 'string' && img.url.startsWith('blob:')) {
            URL.revokeObjectURL(img.url)
          }
        })
      }
      return prev.filter((item) => (item._id || item.localId) !== variantKey)
    })
    setHasDirtyChanges(true)
  }, [])

  const stats = useMemo(() => {
    const totalVariants = variants.length
    const totalStock = variants.reduce(
      (sum, item) => sum + (Number(item?.stock) || 0),
      0,
    )
    const lowOrOut = variants.filter(
      (item) => (Number(item?.stock) || 0) <= LOW_STOCK_THRESHOLD,
    ).length
    const mediaAssets =
      (Array.isArray(product?.images) ? product.images.length : 0) +
      variants.reduce(
        (sum, item) => sum + (Array.isArray(item?.images) ? item.images.length : 0),
        0,
      )

    return { totalVariants, totalStock, lowOrOut, mediaAssets }
  }, [variants, product?.images])

  const filteredVariants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return variants.filter((variant) => {
      const status = getStockStatus(variant?.stock).key
      if (stockFilter !== 'all' && status !== stockFilter) return false

      if (!query) return true
      const attrs = getVariantAttributes(variant)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' ')
        .toLowerCase()
      const priceStr = `${variant?.price?.amount ?? ''} ${variant?.price?.currency ?? ''}`.toLowerCase()
      return attrs.includes(query) || priceStr.includes(query)
    })
  }, [variants, searchQuery, stockFilter])

  const fallbackCover = Array.isArray(product?.images) ? product.images[0]?.url : ''

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink antialiased selection:bg-gold selection:text-on-gold">
      <header className="sticky top-0 z-40 w-full border-b border-hairline/40 bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <Link
              className="text-lg font-semibold uppercase tracking-[0.22em] text-ink transition-colors duration-200 hover:text-gold-soft"
              to="/"
            >
              Snitch
            </Link>
            <span aria-hidden="true" className="h-4 w-px bg-hairline/60" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Seller Studio
            </span>
          </div>

          <nav
            aria-label="Seller Studio navigation"
            className="flex items-center gap-4 sm:gap-7"
          >
            <Link
              className="text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="/seller/dashboard"
            >
              Dashboard
            </Link>
            <Link
              className="hidden text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink sm:inline-block"
              to="/seller/create-product"
            >
              Create Product
            </Link>
            <Link
              className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-gold-soft transition-colors duration-200 hover:text-gold"
              to="/"
            >
              <span className="hidden sm:inline">Back to Store</span>
              <span className="sm:hidden">Store</span>
              <ArrowOutwardIcon />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2 text-[13px] text-ink-subtle"
          >
            <Link
              className="transition-colors duration-200 hover:text-ink"
              to="/seller/dashboard"
            >
              Dashboard
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              className="transition-colors duration-200 hover:text-ink"
              to="/seller/dashboard"
            >
              Products
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-ink">
              {product?.title || (isLoading ? 'Loading...' : 'Product')}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <Link
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="/seller/dashboard"
            >
              <ArrowLeftIcon />
              <span>Back to Dashboard</span>
            </Link>
            <Link
              className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-gold-soft transition-colors duration-200 hover:text-gold"
              to="/seller/create-product"
            >
              <span>Create Product</span>
            </Link>
            {product?._id && (
              <Link
                className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-gold-soft transition-colors duration-200 hover:text-gold"
                to={`/product/${product._id}`}
              >
                <span>View Public Page</span>
                <ArrowOutwardIcon />
              </Link>
            )}
          </div>
        </div>

        {isLoading && !product ? (
          <SellerProductSkeleton />
        ) : !product ? (
          <div
            className="flex flex-col items-center justify-center gap-4 rounded-xl border border-danger/30 bg-danger/10 px-6 py-16 text-center"
            role="alert"
          >
            <h1 className="text-lg font-medium text-ink">
              {errorMessage || 'Product not found.'}
            </h1>
            <p className="max-w-md text-[13px] text-ink-muted">
              Verify the product link or return to your Seller Studio dashboard.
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
                to="/seller/dashboard"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <>
            <BaseProductBanner product={product} stats={stats} />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <section className="space-y-4 lg:col-span-7">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl font-medium tracking-tight text-ink">
                      Product Variants
                    </h2>
                    <span className="rounded-full border border-hairline/50 bg-surface-elevated px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                      {filteredVariants.length}
                    </span>
                  </div>

                  <div className="relative w-full sm:w-56">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle">
                      <SearchIcon />
                    </span>
                    <input
                      aria-label="Search variants"
                      className="w-full rounded-lg border border-hairline/50 bg-surface-card py-1.5 pr-8 pl-9 text-[13px] text-ink placeholder:text-ink-subtle transition-colors duration-200 focus:border-gold focus:outline-none"
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search variants..."
                      type="text"
                      value={searchQuery}
                    />
                    {searchQuery && (
                      <button
                        aria-label="Clear variant search"
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-ink-subtle hover:text-ink"
                        onClick={() => setSearchQuery('')}
                        type="button"
                      >
                        <CloseIcon className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {STOCK_FILTERS.map((filter) => {
                    const isActive = stockFilter === filter.id
                    return (
                      <button
                        aria-pressed={isActive}
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold tracking-wider transition-colors duration-200 ${
                          isActive
                            ? 'border-gold bg-surface-elevated text-gold-soft'
                            : 'border-hairline/50 bg-surface-card text-ink-muted hover:bg-surface-elevated hover:text-ink'
                        }`}
                        key={filter.id}
                        onClick={() => setStockFilter(filter.id)}
                        type="button"
                      >
                        {filter.label}
                      </button>
                    )
                  })}
                </div>

                {variants.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-hairline/60 bg-surface-card px-6 py-14 text-center">
                    <p className="text-base font-medium text-ink">
                      No variants created yet
                    </p>
                    <p className="max-w-sm text-[13px] text-ink-subtle">
                      Use the Add Product Variant panel to define sizes, colors, custom attributes, pricing, images, and starting stock.
                    </p>
                  </div>
                ) : filteredVariants.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-hairline/40 bg-surface-card px-6 py-12 text-center">
                    <p className="text-sm font-medium text-ink">
                      No variants match the active filter.
                    </p>
                    <button
                      className="cursor-pointer rounded-lg border border-hairline/60 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-ink transition-colors duration-200 hover:border-ink-subtle"
                      onClick={() => {
                        setSearchQuery('')
                        setStockFilter('all')
                      }}
                      type="button"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredVariants.map((variant, index) => (
                      <VariantCard
                        fallbackImage={fallbackCover}
                        index={index}
                        key={variant._id || variant.localId}
                        onRemove={handleRemoveVariant}
                        onStockChange={handleStockChange}
                        variant={variant}
                      />
                    ))}
                  </div>
                )}
              </section>

              <CreateVariantForm
                defaultCurrency={product?.price?.currency || 'INR'}
                defaultPrice={product?.price?.amount ?? ''}
                key={product._id || productId}
                onCreateVariant={handleCreateVariant}
              />
            </div>
          </>
        )}
      </main>

      <footer className="mt-auto w-full border-t border-hairline/40 bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 sm:px-6 md:flex-row lg:px-8">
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

export default SellerProductDetail
