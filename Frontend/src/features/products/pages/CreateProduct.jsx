import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useProduct } from '../hooks/useProduct'

const MAX_IMAGES = 7
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', label: 'INR — ₹' },
  { code: 'USD', symbol: '$', label: 'USD — $' },
  { code: 'EUR', symbol: '€', label: 'EUR — €' },
  { code: 'GBP', symbol: '£', label: 'GBP — £' },
]

const INITIAL_FORM = {
  title: '',
  description: '',
  priceAmount: '',
  priceCurrency: 'INR',
}

const INPUT_CLASS =
  'w-full rounded-lg border border-hairline/60 bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-subtle/70 transition-colors duration-200 focus:border-gold focus:outline-none'

const LABEL_CLASS =
  'mb-2.5 block text-xs font-semibold tracking-wider text-ink-muted'

function UploadIcon({ className = 'h-6 w-6' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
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
}

function CloseIcon() {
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
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <line x1="12" x2="12" y1="5" y2="19" />
      <line x1="5" x2="19" y1="12" y2="12" />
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

const CreateProduct = () => {
  const { handleCreateProduct } = useProduct()

  const [form, setForm] = useState(INITIAL_FORM)
  const [images, setImages] = useState([]) // [{ id, file, url }]
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const fileInputRef = useRef(null)
  const imagesRef = useRef(images)

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((item) => URL.revokeObjectURL(item.url))
    }
  }, [])

  const clearFeedback = () => {
    if (errorMessage) setErrorMessage('')
    if (successMessage) setSuccessMessage('')
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    clearFeedback()
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const addFiles = (fileList) => {
    if (!fileList || fileList.length === 0) return
    clearFeedback()

    const incoming = Array.from(fileList)
    const validFiles = incoming.filter((file) => ACCEPTED_TYPES.includes(file.type))

    if (validFiles.length !== incoming.length) {
      setErrorMessage('Only JPG, PNG, and WEBP images are supported.')
    }

    if (validFiles.length === 0) return

    const remainingSlots = MAX_IMAGES - images.length
    if (remainingSlots <= 0) {
      setErrorMessage(`You can upload a maximum of ${MAX_IMAGES} images.`)
      return
    }

    if (validFiles.length > remainingSlots) {
      setErrorMessage(
        `Maximum ${MAX_IMAGES} images allowed. Only the first ${remainingSlots} ${
          remainingSlots === 1 ? 'photo was' : 'photos were'
        } added.`,
      )
    }

    const nextItems = validFiles.slice(0, remainingSlots).map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
      file,
      url: URL.createObjectURL(file),
    }))

    setImages((prev) => [...prev, ...nextItems])
  }

  const handleFileInputChange = (event) => {
    addFiles(event.target.files)
    event.target.value = ''
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    if (images.length < MAX_IMAGES && !isDragging) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    addFiles(event.dataTransfer.files)
  }

  const handleRemoveImage = (id) => {
    clearFeedback()
    setImages((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target) URL.revokeObjectURL(target.url)
      return prev.filter((item) => item.id !== id)
    })
  }

  const handleDiscard = () => {
    images.forEach((item) => URL.revokeObjectURL(item.url))
    setForm(INITIAL_FORM)
    setImages([])
    setErrorMessage('')
    setSuccessMessage('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validate = () => {
    if (!form.title.trim()) return 'Product title is required.'
    if (!form.description.trim()) return 'Product description is required.'

    const numericPrice = Number(form.priceAmount)
    if (!form.priceAmount.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      return 'Please enter a valid price amount greater than 0.'
    }

    if (!form.priceCurrency) return 'Please select a currency.'
    if (images.length === 0) return 'Please upload at least 1 product image.'
    if (images.length > MAX_IMAGES) return `You can upload at most ${MAX_IMAGES} images.`

    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    clearFeedback()

    const validationError = validate()
    if (validationError) {
      setErrorMessage(validationError)
      return
    }

    const payload = new FormData()
    payload.append('title', form.title.trim())
    payload.append('description', form.description.trim())
    payload.append('priceAmount', form.priceAmount.trim())
    payload.append('priceCurrency', form.priceCurrency)
    images.forEach((item) => {
      payload.append('images', item.file)
    })

    try {
      setIsSubmitting(true)
      await handleCreateProduct(payload)
      images.forEach((item) => URL.revokeObjectURL(item.url))
      setForm(INITIAL_FORM)
      setImages([])
      if (fileInputRef.current) fileInputRef.current.value = ''
      setSuccessMessage('Product published to Snitch catalog.')
    } catch (error) {
      const apiMessage =
        error?.response?.data?.message ||
        'Could not publish product. Please try again.'
      setErrorMessage(apiMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isLimitReached = images.length >= MAX_IMAGES

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink antialiased selection:bg-gold selection:text-on-gold">
      <header className="sticky top-0 z-30 w-full border-b border-hairline/40 bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              className="text-lg font-medium uppercase tracking-[0.22em] text-ink transition-colors duration-200 hover:text-gold-soft"
              to="/"
            >
              Snitch
            </Link>
            <span aria-hidden="true" className="h-4 w-px bg-hairline/60" />
            <span className="text-xs font-semibold tracking-wider text-ink-muted">
              Seller Studio
            </span>
          </div>

          <nav aria-label="Utility navigation" className="flex items-center gap-6">
            <Link
              className="text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="/seller/dashboard"
            >
              Dashboard
            </Link>
            <Link
              className="text-xs font-semibold tracking-wider text-ink-muted transition-colors duration-200 hover:text-ink"
              to="/"
            >
              Back to Store
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 pt-12 pb-20 sm:px-8 sm:pt-16 sm:pb-24">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-soft">
            Seller Studio
          </p>
          <h1 className="mt-2.5 text-3xl font-medium tracking-tight text-ink sm:text-[36px] sm:leading-[44px]">
            New Product
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            Add your piece details and photography to publish it to the Snitch catalog.
          </p>
        </div>

        {(errorMessage || successMessage) && (
          <div className="mt-8 space-y-3">
            {errorMessage && (
              <div
                className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-xs leading-relaxed text-danger"
                role="alert"
              >
                {errorMessage}
              </div>
            )}
            {successMessage && (
              <div
                className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-gold-soft"
                role="status"
              >
                {successMessage}
              </div>
            )}
          </div>
        )}

        <form className="mt-12 sm:mt-14" noValidate onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <section className="space-y-8 lg:col-span-7">
              <div>
                <label className={LABEL_CLASS} htmlFor="title">
                  Title
                </label>
                <input
                  className={INPUT_CLASS}
                  id="title"
                  name="title"
                  onChange={handleFieldChange}
                  placeholder="Structured Wool Overcoat"
                  required
                  type="text"
                  value={form.title}
                />
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="description">
                  Description
                </label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[168px] resize-y leading-relaxed`}
                  id="description"
                  name="description"
                  onChange={handleFieldChange}
                  placeholder="Describe the silhouette, fabric composition, fit, and care details."
                  required
                  rows={6}
                  value={form.description}
                />
              </div>

              <div className="border-t border-hairline/40 pt-8">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS} htmlFor="priceAmount">
                      Price Amount
                    </label>
                    <input
                      className={INPUT_CLASS}
                      id="priceAmount"
                      min="0"
                      name="priceAmount"
                      onChange={handleFieldChange}
                      placeholder="0.00"
                      required
                      step="0.01"
                      type="number"
                      value={form.priceAmount}
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLASS} htmlFor="priceCurrency">
                      Currency
                    </label>
                    <div className="relative">
                      <select
                        className={`${INPUT_CLASS} cursor-pointer appearance-none pr-10`}
                        id="priceCurrency"
                        name="priceCurrency"
                        onChange={handleFieldChange}
                        required
                        value={form.priceCurrency}
                      >
                        {CURRENCY_OPTIONS.map((currency) => (
                          <option
                            className="bg-surface text-ink"
                            key={currency.code}
                            value={currency.code}
                          >
                            {currency.label}
                          </option>
                        ))}
                      </select>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-ink-muted"
                      >
                        <ChevronDownIcon />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="lg:col-span-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold tracking-wider text-ink-muted" htmlFor="images">
                  Product Images
                </label>
                <span className="text-[11px] font-medium tracking-wider text-ink-muted">
                  {images.length} / {MAX_IMAGES}
                </span>
              </div>
              <p className="mt-1.5 text-[13px] text-ink-subtle">
                Upload up to {MAX_IMAGES} photos. The first image serves as the cover.
              </p>

              <input
                accept={ACCEPTED_TYPES.join(',')}
                className="sr-only"
                disabled={isLimitReached}
                id="images"
                multiple
                name="images"
                onChange={handleFileInputChange}
                ref={fileInputRef}
                type="file"
              />

              <label
                className={`mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors duration-200 ${
                  isLimitReached
                    ? 'cursor-not-allowed border-hairline/30 bg-canvas/50 opacity-60'
                    : isDragging
                      ? 'cursor-pointer border-gold bg-gold/5'
                      : 'cursor-pointer border-hairline/70 bg-canvas hover:border-ink-subtle'
                }`}
                htmlFor={isLimitReached ? undefined : 'images'}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <UploadIcon
                  className={`mb-2.5 h-6 w-6 transition-colors duration-200 ${
                    isDragging ? 'text-gold' : 'text-ink-muted'
                  }`}
                />
                <span className="text-xs font-semibold tracking-wide text-ink">
                  {isLimitReached
                    ? 'Maximum of 7 images reached'
                    : 'Drop images here or browse'}
                </span>
                <span className="mt-1 text-[13px] text-ink-subtle">
                  JPG, PNG, or WEBP · Up to {MAX_IMAGES} files
                </span>
              </label>

              {(images.length > 0 || !isLimitReached) && (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
                  {images.map((item, index) => (
                    <div
                      className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-hairline/50 bg-surface-card"
                      key={item.id}
                    >
                      <img
                        alt={`Product preview ${index + 1}`}
                        className="h-full w-full object-cover"
                        src={item.url}
                      />
                      {index === 0 && (
                        <span className="absolute top-2.5 left-2.5 rounded bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-on-gold">
                          Cover
                        </span>
                      )}
                      <button
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute top-2.5 right-2.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-hairline/70 bg-canvas/85 text-ink opacity-100 transition-opacity duration-200 hover:border-ink-subtle focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                        onClick={() => handleRemoveImage(item.id)}
                        type="button"
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  ))}

                  {!isLimitReached && (
                    <label
                      aria-label="Add another image"
                      className="flex aspect-[3/4] cursor-pointer items-center justify-center rounded-xl border border-dashed border-hairline/60 bg-canvas/40 text-ink-muted transition-colors duration-200 hover:border-ink-subtle hover:text-ink"
                      htmlFor="images"
                    >
                      <PlusIcon />
                    </label>
                  )}
                </div>
              )}
            </section>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-hairline/40 pt-8 sm:flex-row">
            <p className="text-[13px] text-ink-muted">
              {isSubmitting
                ? 'Publishing product to catalog...'
                : successMessage || 'All changes ready to publish'}
            </p>

            <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
              <button
                className="cursor-pointer rounded-lg border border-hairline/60 px-5 py-2.5 text-sm font-semibold tracking-wide text-ink transition-colors duration-200 hover:border-ink-subtle focus:outline-none focus:ring-2 focus:ring-hairline/50 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSubmitting}
                onClick={handleDiscard}
                type="button"
              >
                Discard
              </button>
              <button
                className="cursor-pointer rounded-lg bg-gold px-6 py-2.5 text-sm font-semibold tracking-wide text-on-gold transition-colors duration-200 hover:bg-gold-hover focus:outline-none focus:ring-2 focus:ring-gold/50 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'Publishing...' : 'Publish Product'}
              </button>
            </div>
          </div>
        </form>
      </main>

      <footer className="mt-auto w-full border-t border-hairline/30 bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 sm:px-8 md:flex-row">
          <p className="text-xs text-ink-muted/80">
            © 2026 Snitch. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              className="text-[11px] font-medium tracking-wider text-ink-muted/80 transition-colors duration-200 hover:text-ink"
              to="#"
            >
              Privacy Policy
            </Link>
            <Link
              className="text-[11px] font-medium tracking-wider text-ink-muted/80 transition-colors duration-200 hover:text-ink"
              to="#"
            >
              Terms of Service
            </Link>
            <Link
              className="text-[11px] font-medium tracking-wider text-ink-muted/80 transition-colors duration-200 hover:text-ink"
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

export default CreateProduct
