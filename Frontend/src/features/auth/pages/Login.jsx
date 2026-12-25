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
  email: '',
  password: '',
}

const Login = () => {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [submittedSuccess, setSubmittedSuccess] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { handleLogin } = useAuth()
  const { loading, error } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(setError(null))
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValidationError('')
    setSubmittedSuccess(false)
    if (error) dispatch(setError(null))
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const validate = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return 'Please enter a valid email address.'
    }
    if (!formData.password) {
      return 'Password is required.'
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

  const user = await handleLogin({
    email: formData.email.trim(),
    password: formData.password,
  })

  console.log("Login response:", user)
  console.log("User role:", user?.role)

  if (user) {
    setSubmittedSuccess(true)
    setFormData(INITIAL_FORM)

    if (user.role === "buyer") {
      navigate("/")
    } else if (user.role === "seller") {
      navigate("/seller/dashboard")
    } else {
      console.log("Unknown user role:", user.role)
    }
  } else {
    console.log("handleLogin returned undefined or null")
  }
}

  return (
    <AuthLayout
      errorMessage={validationError || error}
      eyebrow="Sign In"
      subtitle="Access your curated wardrobe, saved pieces, and order history."
      successMessage={
        submittedSuccess ? 'Signed in successfully. Welcome back to Snitch.' : ''
      }
      switchLinkText="Create an account"
      switchPrompt="New to Snitch?"
      switchTo="/register"
      title="Welcome back"
    >
      <form className="space-y-6" noValidate onSubmit={handleSubmit}>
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
          <label className={AUTH_LABEL_CLASS} htmlFor="password">
            Password
          </label>
          <PasswordInput
            autoComplete="current-password"
            onChange={handleChange}
            onToggleVisibility={() => setShowPassword((prev) => !prev)}
            placeholder="Enter your password"
            showPassword={showPassword}
            value={formData.password}
          />
        </div>

        <div className="pt-3">
          <button
            className="w-full cursor-pointer rounded-lg bg-gold px-4 py-3.5 text-sm font-semibold tracking-wide text-on-gold transition-colors duration-200 hover:bg-gold-hover focus:outline-none focus:ring-2 focus:ring-gold/50 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={loading}
            type="submit"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </div>
      </form>
    </AuthLayout>
  )
}

export default Login
