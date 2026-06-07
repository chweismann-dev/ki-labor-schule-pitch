'use client'

import { useState, useCallback } from 'react'
import { QUOTA_MESSAGE } from '@/lib/quotaError'

export interface ChatMessage {
  role: 'user' | 'labi'
  text: string
}

export type LabiContextInput =
  | { context: 'general' }
  | { context: 'module'; moduleId: string }
  | { context: 'research'; thema: string; moduleIds?: string[] }

export function useLabiChat(defaultContext: LabiContextInput = { context: 'general' }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)

  const sendMessage = useCallback(
    async (text: string, context: LabiContextInput = defaultContext) => {
      if (!text.trim() || isStreaming) return

      setMessages((prev) => [...prev, { role: 'user', text }])
      setIsStreaming(true)
      setMessages((prev) => [...prev, { role: 'labi', text: '' }])

      let accumulated = ''

      try {
        const res = await fetch('/api/labi/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, context }),
        })

        if (!res.ok || !res.body) throw new Error(res.status === 429 ? 'QUOTA_EXCEEDED' : 'Stream-Fehler')

        const reader = res.body.getReader()
        const decoder = new TextDecoder()

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          accumulated += decoder.decode(value, { stream: true })
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = { role: 'labi', text: accumulated }
            return next
          })
        }
      } catch (err) {
        const isQuota = err instanceof Error && err.message === 'QUOTA_EXCEEDED'
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            role: 'labi',
            text: isQuota ? QUOTA_MESSAGE : 'Entschuldigung, es gab einen Fehler. Bitte versuche es erneut.',
          }
          return next
        })
      } finally {
        setIsStreaming(false)
      }
    },
    [isStreaming, defaultContext],
  )

  return { messages, isStreaming, sendMessage }
}
