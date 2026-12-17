'use client'

import { useEffect, useRef, useState } from 'react'

type TurnstileRenderOptions = {
  sitekey: string
  action?: string
  theme?: 'light' | 'dark' | 'auto'
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
}

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string
  reset: (widgetId?: string) => void
  remove: (widgetId?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let scriptLoadPromise: Promise<TurnstileApi> | null = null

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is unavailable'))
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile)
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT_SRC}"]`,
    )
    const onReady = () => {
      if (window.turnstile) {
        resolve(window.turnstile)
      } else {
        scriptLoadPromise = null
        reject(new Error('Cloudflare Turnstile API failed to initialize.'))
      }
    }
    const onError = () => {
      scriptLoadPromise = null
      reject(new Error('Unable to load Cloudflare Turnstile verification script.'))
    }

    if (existing) {
      existing.addEventListener('load', onReady, { once: true })
      existing.addEventListener('error', onError, { once: true })
      return
    }

    const script = document.createElement('script')
    script.src = TURNSTILE_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.addEventListener('load', onReady, { once: true })
    script.addEventListener('error', onError, { once: true })
    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

export default function TurnstileWidget({
  siteKey,
  action = 'admin_login',
  resetKey,
  onToken,
  onError,
}: {
  siteKey: string
  action?: string
  resetKey: number
  onToken: (token: string) => void
  onError?: (message: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | null>(null)
  const onTokenRef = useRef(onToken)
  const onErrorRef = useRef(onError)
  const [widgetState, setWidgetState] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )

  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    onErrorRef.current = onError
  }, [onError])

  useEffect(() => {
    let active = true

    loadTurnstileScript()
      .then((api) => {
        if (!active || !containerRef.current) return
        const isDark = document.documentElement.dataset.theme === 'dark'
        const widgetId = api.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme: isDark ? 'dark' : 'light',
          callback: (token) => {
            onTokenRef.current(token)
          },
          'expired-callback': () => {
            onTokenRef.current('')
          },
          'error-callback': () => {
            onTokenRef.current('')
            onErrorRef.current?.(
              'Cloudflare bot verification could not complete. Please retry.',
            )
          },
        })
        widgetIdRef.current = widgetId
        setWidgetState('ready')
      })
      .catch((err) => {
        if (!active) return
        setWidgetState('error')
        onErrorRef.current?.(
          err instanceof Error
            ? err.message
            : 'Unable to load Cloudflare bot verification.',
        )
      })

    return () => {
      active = false
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // Ignore widget teardown errors
        }
        widgetIdRef.current = null
      }
    }
  }, [action, siteKey])

  useEffect(() => {
    if (resetKey === 0) return
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current)
      } catch {
        // Ignore reset errors
      }
    }
  }, [resetKey])

  return (
    <div className="admin-turnstile-slot">
      <div ref={containerRef} />
      {widgetState === 'loading' && (
        <p className="admin-turnstile-status">
          Loading Cloudflare verification…
        </p>
      )}
      {widgetState === 'error' && (
        <p className="admin-turnstile-status">
          Verification widget unavailable. Refresh the page or check network rules.
        </p>
      )}
    </div>
  )
}
