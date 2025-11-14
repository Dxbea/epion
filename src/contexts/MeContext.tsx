// src/contexts/MeContext.tsx
import * as React from 'react'
import { API_BASE } from '@/config/api'

/**
 * Shape utilisateur global – doit matcher ce que renvoie GET /api/me
 * (et pas juste /api/auth/me, parce que /api/me est plus complet)
 */
export type Me = {
  id: string
  email: string
  emailVerifiedAt: string | null
  displayName: string
  username: string
  phone: string | null
  avatarUrl: string | null
  role: string
}

/**
 * Ce que le contexte expose à toute l'app
 */
type MeCtxShape = {
  me: Me | null
  loading: boolean

  // force un refetch serveur (/api/me)
  refresh: () => Promise<void>

  // auth flows
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => Promise<void>

  // patch optimiste local après un PUT /api/me (pour mettre à jour header instantanément)
  updateLocal: (patch: Partial<Me>) => void
}

const MeCtx = React.createContext<MeCtxShape | null>(null)

/**
 * util: va chercher /api/me côté backend
 */
async function fetchFullMe(): Promise<Me | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/me?t=${Date.now()}`, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) return null
    const data = (await res.json()) as Me
    return data
  } catch {
    return null
  }
}

/**
 * Provider global.
 * - wrap dans main.tsx autour du <BrowserRouter>
 * - toute l'app lit l'utilisateur à partir d'ici
 */
export function MeProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = React.useState<Me | null>(null)
  const [loading, setLoading] = React.useState(true)

  // au montage : charge /api/me
  React.useEffect(() => {
    let alive = true

    ;(async () => {
      setLoading(true)
      const data = await fetchFullMe()
      if (!alive) return
      setMe(data)
      setLoading(false)
    })()

    return () => {
      alive = false
    }
  }, [])

  /**
   * refresh() : refetch /api/me depuis le serveur
   * utile après vérification d'email, changement d'email confirmé, etc.
   */
  const refresh = React.useCallback(async () => {
    setLoading(true)
    const data = await fetchFullMe()
    setMe(data)
    setLoading(false)
  }, [])

  /**
   * login() :
   * - POST /api/auth/login
   * - si ok => refresh() pour sync complète avec serveur
   * - si pas ok => throw pour que l'appelant affiche l'erreur
   */
  const login = React.useCallback(
    async (email: string, password: string) => {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        // on throw pour laisser le composant (AccountAuthBox par ex)
        // décider du message d'erreur à afficher
        const text = await res.text().catch(() => `HTTP ${res.status}`)
        throw new Error(text || `HTTP ${res.status}`)
      }

      // succès => on recharge l'utilisateur complet
      await refresh()
    },
    [refresh]
  )

  /**
   * signup() :
   * - POST /api/auth/signup
   * - si ok => refresh() pour être loggé direct
   */
  const signup = React.useCallback(
    async (email: string, password: string, displayName: string) => {
      const res = await fetch(`${API_BASE}/api/auth/signup`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => `HTTP ${res.status}`)
        throw new Error(text || `HTTP ${res.status}`)
      }

      await refresh()
    },
    [refresh]
  )

  /**
   * logout() :
   * - POST /api/auth/logout
   * - setMe(null)
   */
  const logout = React.useCallback(async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      // même si l'appel réseau foire on nettoie local
    }
    setMe(null)
    setLoading(false)
  }, [])

  /**
   * updateLocal() :
   * patch optimiste du profil utilisateur dans le contexte
   * quand on vient de sauvegarder /api/me avec succès.
   *
   * Par ex:
   *   updateLocal({ displayName: "Alex", avatarUrl: "data:..." })
   *
   * Ça mettra à jour le header / menus instantanément sans re-fetch.
   */
  const updateLocal = React.useCallback((patch: Partial<Me>) => {
    setMe(prev => (prev ? { ...prev, ...patch } : prev))
  }, [])

  // valeur du contexte
  const value = React.useMemo(
    () => ({
      me,
      loading,
      refresh,
      login,
      signup,
      logout,
      updateLocal,
    }),
    [me, loading, refresh, login, signup, logout, updateLocal]
  )

  return <MeCtx.Provider value={value}>{children}</MeCtx.Provider>
}

/**
 * Hook public:
 * partout dans l'app : const { me, login, logout, ... } = useMe()
 */
export function useMe(): MeCtxShape {
  const ctx = React.useContext(MeCtx)
  if (!ctx) {
    throw new Error('useMe must be used inside <MeProvider>')
  }
  return ctx
}
