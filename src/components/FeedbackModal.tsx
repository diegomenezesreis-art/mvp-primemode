"use client"

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { X, MessageSquare, Bug, Lightbulb, AlertCircle, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface FeedbackModalProps {
  isOpen: boolean
  onClose: () => void
  userId?: string
}

export function FeedbackModal({ isOpen, onClose, userId }: FeedbackModalProps) {
  const [type, setType] = useState<'bug' | 'feature' | 'improvement' | 'other'>('feature')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.from('feedback').insert({
        user_id: userId || null,
        type,
        message,
      })

      if (error) throw error

      toast.success('Feedback enviado com sucesso! Obrigado.')
      setMessage('')
      onClose()
    } catch (error: any) {
      toast.error('Erro ao enviar feedback. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const feedbackTypes = [
    { value: 'bug', label: 'Reportar Bug', icon: Bug, color: 'text-red-600' },
    { value: 'feature', label: 'Sugerir Funcionalidade', icon: Lightbulb, color: 'text-yellow-600' },
    { value: 'improvement', label: 'Melhoria', icon: AlertCircle, color: 'text-orange-600' },
    { value: 'other', label: 'Outro', icon: MessageSquare, color: 'text-gray-600' },
  ]

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#191919] rounded-2xl max-w-2xl w-full shadow-2xl border border-gray-200 dark:border-gray-800">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Enviar Feedback</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
              Tipo de Feedback
            </label>
            <div className="grid grid-cols-2 gap-3">
              {feedbackTypes.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setType(item.value as any)}
                    className={`p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${
                      type === item.value
                        ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/20'
                        : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${type === item.value ? 'text-orange-600' : item.color}`} />
                    <span className={`text-sm font-medium ${
                      type === item.value ? 'text-orange-600' : 'text-gray-700 dark:text-gray-300'
                    }`}>
                      {item.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Mensagem
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-lg focus:border-orange-500 focus:outline-none text-gray-900 dark:text-white resize-none"
              placeholder="Descreva seu feedback em detalhes..."
              rows={6}
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 dark:bg-[#0f0f0f] hover:bg-gray-200 dark:hover:bg-gray-900 text-gray-700 dark:text-gray-300 py-3 px-6 rounded-lg font-semibold transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white py-3 px-6 rounded-lg font-semibold transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              Enviar Feedback
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
