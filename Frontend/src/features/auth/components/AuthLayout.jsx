import { Link } from 'react-router'
import editorialPortrait from '../../../assets/menswear-editorial.png'

const MEMBERSHIP_PILLARS = [
  'Early Drop Access',
  'Private Concierge',
  'Seller Studio',
]

export const AUTH_INPUT_CLASS =
  'w-full rounded-lg border border-hairline/40 bg-canvas px-4 py-3.5 text-sm text-ink placeholder:text-ink-subtle/60 transition-colors duration-200 focus:border-gold focus:outline-none'

export const AUTH_LABEL_CLASS =
  'mb-2 block text-xs font-semibold tracking-wider text-ink-muted'

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg
        aria-hidden="true"
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        viewBox="0 0 24 24"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" x2="23" y1="1" y2="23" />
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export function PasswordInput({
  id = 'password',
  name = 'password',
  value,
  onChange,
  showPassword,
  onToggleVisibility,
  autoComplete,
  placeholder = 'Enter your password',
}) {
  return (
    <div className="relative">
      <input
        autoComplete={autoComplete}
        className={`${AUTH_INPUT_CLASS} pr-12`}
        id={id}
        name={name}
        onChange={onChange}
        placeholder={placeholder}
        required
        type={showPassword ? 'text' : 'password'}
        value={value}
      />
      <button
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 flex items-center px-3.5 text-ink-muted transition-colors duration-200 hover:text-ink focus:outline-none"
        onClick={onToggleVisibility}
        type="button"
      >
        <EyeIcon open={showPassword} />
      </button>
    </div>
  )
}

export default function AuthLayout({
  eyebrow,
  title,
  subtitle,
  errorMessage,
  successMessage,
  switchPrompt,
  switchLinkText,
  switchTo,
  children,
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0B0D] text-ink antialiased selection:bg-gold selection:text-on-gold lg:flex-row">
      <aside className="relative hidden overflow-hidden bg-canvas lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-1/2">
        <img
          alt="Moody high-fashion luxury menswear studio portrait"
          className="absolute inset-0 h-full w-full object-cover object-center"
          src={editorialPortrait}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/95 via-[#0B0B0D]/30 to-[#0B0B0D]/50" />

        <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center justify-between">
            <Link
              className="inline-block text-sm font-semibold uppercase tracking-[0.3em] text-white transition-colors duration-200 hover:text-gold-soft"
              to="/"
            >
              Snitch
            </Link>
            <span className="border-b border-gold/50 pb-0.5 text-[11px] font-medium uppercase tracking-[0.2em] text-gold-soft">
              Menswear Atelier
            </span>
          </div>

          <div className="max-w-md">
            <p className="mb-8 text-xl font-medium leading-relaxed text-white/95 xl:text-2xl">
              Tailored restraint. Designed for the modern silhouette.
            </p>
            <div className="grid grid-cols-3 border-t border-white/15 pt-5">
              {MEMBERSHIP_PILLARS.map((pillar, index) => (
                <div
                  className={
                    index === 0
                      ? 'border-r border-white/15 pr-3'
                      : index === 1
                        ? 'border-r border-white/15 px-3'
                        : 'pl-3'
                  }
                  key={pillar}
                >
                  <span className="block text-[11px] font-medium uppercase tracking-[0.12em] text-white/80">
                    {pillar}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen w-full flex-col justify-between bg-[#0B0B0D] lg:w-1/2">
        <main className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12 lg:py-16 xl:px-16">
          <section className="w-full max-w-[420px]">
            <header className="mb-9">
              <Link
                className="mb-8 inline-block text-sm font-semibold uppercase tracking-[0.3em] text-white transition-colors duration-200 hover:text-gold-soft lg:hidden"
                to="/"
              >
                Snitch
              </Link>
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-gold-soft/90">
                {eyebrow}
              </p>
              <h1 className="mb-2.5 text-2xl font-medium tracking-tight text-ink sm:text-[26px]">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-ink-muted">{subtitle}</p>
            </header>

            {errorMessage && (
              <div
                className="mb-6 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-xs leading-relaxed text-danger"
                role="alert"
              >
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div
                className="mb-6 rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-gold-soft"
                role="status"
              >
                {successMessage}
              </div>
            )}

            {children}

            <div className="mt-8 border-t border-hairline/25 pt-6 text-center">
              <p className="text-xs text-ink-muted">
                {switchPrompt}
                <Link
                  className="ml-1.5 font-semibold tracking-wide text-gold-soft transition-colors duration-200 hover:text-gold"
                  to={switchTo}
                >
                  {switchLinkText}
                </Link>
              </p>
            </div>
          </section>
        </main>

        <footer className="w-full border-t border-hairline/20">
          <div className="mx-auto flex w-full max-w-[420px] flex-col items-center justify-between gap-3 px-6 py-5 sm:px-12 lg:max-w-none lg:flex-row">
            <p className="text-xs text-ink-muted/70">
              © 2026 Snitch. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                className="text-[11px] font-medium tracking-wider text-ink-muted/70 transition-colors duration-200 hover:text-ink"
                to="#"
              >
                Privacy Policy
              </Link>
              <Link
                className="text-[11px] font-medium tracking-wider text-ink-muted/70 transition-colors duration-200 hover:text-ink"
                to="#"
              >
                Terms of Service
              </Link>
              <Link
                className="text-[11px] font-medium tracking-wider text-ink-muted/70 transition-colors duration-200 hover:text-ink"
                to="#"
              >
                Help
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
