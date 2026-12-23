import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router'
import AuthLayout, {
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  PasswordInput,
} from '../components/AuthLayout'
import { useAuth } from '../hooks/useAuth'
import { setError } from '../state/auth.slice'

const INITIAL_FORM = {
  fullname: '',
  email: '',
  contact: '',
  password: '',
  isSeller: false,
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 stroke-[2.5]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

const Register = () => {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [submittedSuccess, setSubmittedSuccess] = useState(false)

  const dispatch = useDispatch()
    const navigate = useNavigate()
  const { handleRegister } = useAuth()
  const { loading, error } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(setError(null))
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setValidationError('')
    setSubmittedSuccess(false)
    if (error) dispatch(setError(null))
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const validate = () => {
    if (!formData.fullname.trim()) return 'Full name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return 'Please enter a valid email address.'
    }
    if (!/^\d{10}$/.test(formData.contact.trim())) {
      return 'Contact number must be 10 digits.'
    }
    if (formData.password.length < 6) {
      return 'Password must be at least 6 characters.'
    }
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const clientError = validate()
    if (clientError) {
      setValidationError(clientError)
      return
    }

    const ok = await handleRegister({
      fullname: formData.fullname.trim(),
      email: formData.email.trim(),
      contact: formData.contact.trim(),
      password: formData.password,
      isSeller: formData.isSeller,
    })

    if (ok) {
      setSubmittedSuccess(true)
      setFormData(INITIAL_FORM)
        navigate('/login')
    }
  }

  return (
    <AuthLayout
      errorMessage={validationError || error}
      eyebrow="Create Account"
      subtitle="Enter your details below to begin your curated menswear experience."
      successMessage={
        submittedSuccess ? 'Account created successfully. Welcome to Snitch.' : ''
      }
      switchLinkText="Sign in"
      switchPrompt="Already have an account?"
      switchTo="/login"
      title="Join Snitch"
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        <div>
          <label className={AUTH_LABEL_CLASS} htmlFor="fullname">
            Full Name
          </label>
          <input
            autoComplete="name"
            className={AUTH_INPUT_CLASS}
            id="fullname"
            name="fullname"
            onChange={handleChange}
            placeholder="Alex Mercer"
            required
            type="text"
            value={formData.fullname}
          />
        </div>

        <div>
          <label className={AUTH_LABEL_CLASS} htmlFor="email">
            Email Address
          </label>
          <input
            autoComplete="email"
            className={AUTH_INPUT_CLASS}
            id="email"
            name="email"
            onChange={handleChange}
            placeholder="alex@example.com"
            required
            type="email"
            value={formData.email}
          />
        </div>

        <div>
          <label className={AUTH_LABEL_CLASS} htmlFor="contact">
            Contact Number
          </label>
          <input
            autoComplete="tel"
            className={AUTH_INPUT_CLASS}
            id="contact"
            inputMode="numeric"
            maxLength={10}
            name="contact"
            onChange={handleChange}
            placeholder="9876543210"
            required
            type="tel"
            value={formData.contact}
          />
        </div>

        <div>
          <label className={AUTH_LABEL_CLASS} htmlFor="password">
            Password
          </label>
          <PasswordInput
            autoComplete="new-password"
            onChange={handleChange}
            onToggleVisibility={() => setShowPassword((prev) => !prev)}
            placeholder="Create a password"
            showPassword={showPassword}
            value={formData.password}
          />
        </div>

        <div className="pt-1.5">
          <label className="group flex cursor-pointer items-start gap-3.5" htmlFor="isSeller">
            <div className="relative mt-0.5 flex items-center justify-center">
              <input
                checked={formData.isSeller}
                className="peer sr-only"
                id="isSeller"
                name="isSeller"
                onChange={handleChange}
                type="checkbox"
              />
              <span
                aria-hidden="true"
                className={`flex h-5 w-5 items-center justify-center rounded border transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-gold/50 ${
                  formData.isSeller
                    ? 'border-gold bg-gold text-on-gold'
                    : 'border-hairline/50 bg-canvas text-transparent'
                }`}
              >
                <CheckIcon />
              </span>
            </div>
            <div className="flex-1">
              <span className="block text-sm font-semibold tracking-wide text-ink transition-colors duration-200 group-hover:text-gold-soft">
                Register as a Seller
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-ink-muted">
                List and manage your own curated products on the Snitch marketplace.
              </span>
            </div>
          </label>
          <a href="/api/auth/google" className="ml-4 text-sm font-semibold text-gold-soft transition-colors duration-200 hover:text-gold">
              Sign up with Google
            </a>
        </div>

        <div className="pt-3">
          <button
            className="w-full cursor-pointer rounded-lg bg-gold px-4 py-3.5 text-sm font-semibold tracking-wide text-on-gold transition-colors duration-200 hover:bg-gold-hover focus:outline-none focus:ring-2 focus:ring-gold/50 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={loading}
            type="submit"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </div>
      </form>
    </AuthLayout>
  )
}

export default Register
