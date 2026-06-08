'use client'

import { useState, useCallback, useRef } from 'react'
import { QUOTA_MESSAGE } from '@/lib/quotaError'

export interface ChatMessage {
  role: 'user' | 'labi'
  text: string
}

export type LabiContextInput =
  | { context: 'general' }
  | { context: 'module'; moduleId: string }
  | { context: 'research'; thema: string; moduleIds?: string[] }
  | { context: 'chat'; moduleId?: string }

export function useLabiChat(defaultContext: LabiContextInput = { context: 'general' }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  // Ref keeps history in sync without being a useCallback dep
  const messagesRef = useRef<ChatMessage[]>([])

  const addMessages = useCallback((updater: (prev: ChatMessage[]) => ChatMessage[]) => {
    setMessages((prev) => {
      const next = updater(prev)
      messagesRef.current = next
      return next
    })
  }, [])

  const sendMessage = useCallback(
    async (text: string, context: LabiContextInput = defaultContext) => {
      if (!text.trim() || isStreaming) return

      const history = messagesRef.current.map((m) => ({
        role: m.role === 'user' ? 'user' as const : 'model' as const,
        text: m.text,
      }))

      addMessages((prev) => [...prev, { role: 'user', text }])
      setIsStreaming(true)
      addMessages((prev) => [...prev, { role: 'labi', text: '' }])

      let accumulated = ''

      try {
        const res = await fetch('/api/labi/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, context, history }),
        })

        if (!res.ok || !res.body) throw new Error(res.status === 429 ? 'QUOTA_EXCEEDED' : 'Stream-Fehler')

        const reader = res.body.getReader()
        const decoder = new TextDecoder()

        while (true) {
          const { done, value } = await reader.read()
          if (done) {
            const tail = decoder.decode()
            if (tail) {
              accumulated += tail
              addMessages((prev) => {
                const next = [...prev]
                next[next.length - 1] = { role: 'labi', text: accumulated }
                return next
              })
            }
            break
          }
          accumulated += decoder.decode(value, { stream: true })
          addMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = { role: 'labi', text: accumulated }
            return next
          })
        }
      } catch (err) {
        const isQuota = err instanceof Error && err.message === 'QUOTA_EXCEEDED'
        addMessages((prev) => {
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
    [isStreaming, defaultContext, addMessages],
  )

  return { messages, isStreaming, sendMessage }
}
