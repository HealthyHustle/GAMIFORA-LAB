import type { AiLearningRequest, AiLearningResponse, ChatMessage } from '../types.ts'

export const DEFAULT_AI_WEBHOOK_URL =
  'https://tree-discusses-nickel-shortcuts.trycloudflare.com/webhook/ai-learning-informatika'

export function getAiWebhookUrl(): string {
  const envUrl = import.meta.env.VITE_AI_LEARNING_WEBHOOK_URL
  if (typeof envUrl === 'string' && envUrl.trim().length > 0) {
    return envUrl.trim()
  }
  return DEFAULT_AI_WEBHOOK_URL
}

export function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `session-${crypto.randomUUID()}`
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function resolveUserId(email?: string | null): string {
  if (email && email.trim()) {
    return email.trim().toLowerCase()
  }
  const key = 'gamifora_ai_guest_id'
  try {
    let guest = localStorage.getItem(key)
    if (!guest) {
      guest = `user-guest-${Math.random().toString(36).slice(2, 9)}`
      localStorage.setItem(key, guest)
    }
    return guest
  } catch {
    return `user-guest-${Math.random().toString(36).slice(2, 9)}`
  }
}

const SESSION_STORAGE_PREFIX = 'gamifora_ai_chat_'
const ACTIVE_SESSION_KEY = 'gamifora_ai_active_session'

export function getStoredActiveSessionId(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_SESSION_KEY)
  } catch {
    return null
  }
}

export function setStoredActiveSessionId(sessionId: string): void {
  try {
    sessionStorage.setItem(ACTIVE_SESSION_KEY, sessionId)
  } catch {
  }
}

export function loadStoredMessages(sessionId: string): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(`${SESSION_STORAGE_PREFIX}${sessionId}`)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveStoredMessages(sessionId: string, messages: ChatMessage[]): void {
  try {
    sessionStorage.setItem(`${SESSION_STORAGE_PREFIX}${sessionId}`, JSON.stringify(messages))
  } catch {
  }
}

function extractReplyFromObject(obj: Record<string, unknown>): { reply: string; success: boolean } | null {
  const candidates = [obj.reply, obj.response, obj.output, obj.text, obj.message]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().length > 0) {
      return { reply: c, success: obj.success !== false }
    }
  }
  if (obj.json && typeof obj.json === 'object' && obj.json !== null) {
    return extractReplyFromObject(obj.json as Record<string, unknown>)
  }
  if (obj.data && typeof obj.data === 'object' && obj.data !== null) {
    return extractReplyFromObject(obj.data as Record<string, unknown>)
  }
  return null
}

export async function sendAiLearningMessage(
  payload: AiLearningRequest,
  signal?: AbortSignal
): Promise<AiLearningResponse> {
  const url = getAiWebhookUrl()

  if (!url) {
    return {
      success: false,
      reply: 'Layanan AI belum dikonfigurasi. Hubungi guru atau admin.',
    }
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: payload.user_id,
        session_id: payload.session_id,
        message: payload.message,
      }),
      signal,
    })

    const rawText = await response.text().catch(() => '')

    if (!response.ok) {
      let parsedError = ''
      try {
        const json = JSON.parse(rawText)
        parsedError = json.message || json.error || ''
      } catch {
      }
      return {
        success: false,
        reply:
          parsedError ||
          `Server mengembalikan status HTTP ${response.status} (${response.statusText || 'Error'}). Silakan periksa alur kerja n8n.`,
      }
    }

    if (!rawText.trim()) {
      return {
        success: false,
        reply: 'Respon dari n8n kosong. Pastikan node Respond to Webhook di n8n aktif.',
      }
    }

    try {
      const data: unknown = JSON.parse(rawText)
      const target = Array.isArray(data) ? data[0] : data

      if (typeof target === 'string' && target.trim().length > 0) {
        return { success: true, reply: target }
      }

      if (typeof target === 'object' && target !== null) {
        const extracted = extractReplyFromObject(target as Record<string, unknown>)
        if (extracted) {
          return extracted
        }
      }
    } catch {
      // Plain text response from n8n webhook
      return { success: true, reply: rawText.trim() }
    }

    return {
      success: false,
      reply: 'Format respon dari backend n8n tidak sesuai. Respon tidak memuat teks balasan.',
    }
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        success: false,
        reply: 'Pengiriman pesan dibatalkan.',
      }
    }

    const message = err instanceof Error ? err.message : String(err)
    return {
      success: false,
      reply: `Tidak dapat terhubung ke server n8n (${url}). Pastikan backend n8n aktif, CORS diizinkan, dan siap menerima webhook POST. Detail: ${message}`,
    }
  }
}
