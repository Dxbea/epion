// src/layout/HeaderUserMenu.tsx
import React, { JSX } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSavedArticles } from '@/hooks/useSavedArticles'
import { useMe } from '@/hooks/useMe'

/* Petit avatar rond avec fallback lettre */
function Avatar({
  size = 28,
  label = 'U',
}: {
  size?: number
  label?: string
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className="
        inline-flex select-none items-center justify-center
        rounded-full bg-neutral-200 text-[11px] font-semibold leading-none text-neutral-700
        dark:bg-neutral-800 dark:text-neutral-200
      "
    >
      {label}
    </div>
  )
}

export default function HeaderUserMenu(): JSX.Element {
  const [open, setOpen] = React.useState(false)
  const btnRef = React.useRef<HTMLButtonElement | null>(null)
  const menuRef = React.useRef<HTMLDivElement | null>(null)
  const loc = useLocation()
  const { ids } = useSavedArticles()
  const { me, logout } = useMe()

  // fermer si clic à l'extérieur
  React.useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!open) return
      const t = e.target as Node
      if (!menuRef.current || !btnRef.current) return
      if (!menuRef.current.contains(t) && !btnRef.current.contains(t)) {
        setOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // fermer le menu quand l'URL change
  React.useEffect(() => {
    setOpen(false)
  }, [loc.pathname, loc.hash])

  // nom à afficher dans le bouton
  const displayName =
    me?.displayName?.trim() ||
    me?.username?.trim() ||
    me?.email?.split('@')[0] ||
    'Guest'

  // lettre dans l'avatar
  const avatarLetter = (
    me?.displayName?.[0] ||
    me?.username?.[0] ||
    me?.email?.[0] ||
    'U'
  ).toUpperCase()

  // état de vérif email pour bandeau dans le dropdown
  const verified = Boolean(me?.emailVerifiedAt)

  return (
    <div className="relative">
      {/* bouton qui ouvre le menu */}
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`
          inline-flex items-center gap-2 rounded-xl border px-2 py-1 text-[13px] font-medium leading-none
          transition
          border-black/10 bg-white/80 text-neutral-900 hover:bg-white
          dark:border-white/10 dark:bg-neutral-900/80 dark:text-neutral-100 dark:hover:bg-neutral-900
        `}
      >
        <Avatar label={avatarLetter} />

       <div className="min-w-0 flex-1 text-[12px] leading-tight">
  <div className="font-semibold text-neutral-900 dark:text-neutral-100">
    {displayName}
  </div>
</div>


        <svg
          className="ml-1 h-4 w-4 opacity-60"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" />
        </svg>
      </button>

      {/* dropdown */}
      {open && (
  <div
    ref={menuRef}
    role="menu"
    aria-label="User menu"
    className={`
      absolute right-0 z-50 mt-2 w-64 rounded-2xl border p-2
      border-black/10 bg-white text-neutral-900
      shadow-[0_12px_24px_rgba(0,0,0,0.12)]
      dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100
      dark:shadow-[0_12px_24px_rgba(0,0,0,0.8)]
    `}
  >

          {/* top status row = déplacé en haut comme tu voulais */}
          <div className="flex items-start gap-2 rounded-xl border border-black/5 bg-black/[0.03] px-3 py-2 dark:border-white/5 dark:bg-white/[0.03]">
            <Avatar size={32} label={avatarLetter} />
            <div className="min-w-0 flex-1 text-[12px] leading-tight">
              {me ? (
                <>
                  <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                    {displayName}
                  </div>
                  <div className="truncate text-neutral-500 dark:text-neutral-400">
                    {me.email}
                  </div>

                  {/* accent turquoise pour l'état de vérif */}
                  <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium">
                    <span
                      className={`
                        inline-block h-1.5 w-1.5 rounded-full
                        ${verified ? 'bg-[var(--brand-turquoise)]' : 'bg-yellow-400 dark:bg-yellow-500'}
                      `}
                    />
                    <span
                      className={
                        verified
                          ? 'text-[var(--brand-turquoise)]'
                          : 'text-yellow-600 dark:text-yellow-400'
                      }
                    >
                      {verified ? 'Verified' : 'Not verified'}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                    Guest
                  </div>
                  <div className="text-neutral-500 dark:text-neutral-400">
                    Not signed in
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--brand-turquoise)]">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--brand-turquoise)]" />
                    <span>Limited mode</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-2 space-y-1 text-[13px] leading-none">
  {!me && (
    <Link
      to="/settings#account"
      role="menuitem"
      className="
        block rounded-lg px-3 py-2 font-medium hover:bg-black/[0.04]
        dark:hover:bg-white/[0.07]
      "
    >
      Sign in / Create account
    </Link>
  )}

  {me && (
    <Link
      to="/account"
      role="menuitem"
      className="
        block rounded-lg px-3 py-2 font-medium hover:bg-black/[0.04]
        dark:hover:bg-white/[0.07]
      "
    >
      My account
    </Link>
  )}

  <Link
    to="/account/articles"
    role="menuitem"
    className="
      block rounded-lg px-3 py-2 hover:bg-black/[0.04]
      dark:hover:bg-white/[0.07]
    "
  >
    <div className="font-medium">My articles</div>
  </Link>

  <Link
    to="/account/saved"
    role="menuitem"
    className="
      flex items-center justify-between rounded-lg px-3 py-2
      hover:bg-black/[0.04] dark:hover:bg-white/[0.07]
    "
  >
    <span className="font-medium">Saved</span>
    <span
      className="
        ml-2 inline-flex min-w-[1.5rem] items-center justify-center rounded-full
        border border-black/10 bg-white px-2 text-[11px] leading-none text-neutral-900
        dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100
      "
    >
      {ids.length}
    </span>
  </Link>

  <Link
    to="/settings"
    role="menuitem"
    className="
      block rounded-lg px-3 py-2 hover:bg-black/[0.04]
      dark:hover:bg-white/[0.07]
    "
  >
    <div className="font-medium">Settings</div>
  </Link>

  {me && (
    <button
      type="button"
      role="menuitem"
      onClick={logout}
      className="
        w-full text-left rounded-lg px-3 py-2 text-[12px] font-medium
        text-neutral-500 hover:bg-black/[0.04] hover:text-neutral-900
        dark:text-neutral-400 dark:hover:bg-white/[0.07] dark:hover:text-neutral-100
      "
    >
      Log out
    </button>
  )}
</div>

        </div>
      )}
    </div>
  )
}
