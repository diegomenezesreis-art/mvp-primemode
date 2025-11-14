"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Mail, Loader2, ArrowLeft } from 'lucide-react'
import { toast, Toaster } from 'sonner'
import Link from 'next/link'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update-password`,
      })

      if (error) throw error

      toast.success('Email de recuperação enviado!')
      setSent(true)
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-600 to-red-700 flex items-center justify-center p-4">
      <Toaster position="top-right" richColors />
      
      <div className="w-full max-w-md">
        {/* Logo e Título */}
        <div className="text-center mb-8">
          <Link href="/login" className="inline-flex items-center gap-2 text-white hover:opacity-80 transition-opacity mb-6">
            <ArrowLeft className="w-5 h-5" />
            Voltar para login
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">
            Prime<span className="text-yellow-300">Mode</span>
          </h1>
          <p className="text-white/80">Recuperar senha</p>
        </div>

        {/* Card de Reset */}
        <div className="bg-white dark:bg-[#191919] rounded-2xl shadow-2xl p-8">
          {!sent ? (
            <form onSubmit={handleReset} className="space-y-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Digite seu email e enviaremos um link para redefinir sua senha.
                </p>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-lg focus:border-orange-500 focus:outline-none text-gray-900 dark:text-white"
                    placeholder="seu@email.com"
                    required
                  />
                </div>
              </div>

              {/* Botão */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white py-3 px-6 rounded-lg font-semibold transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                Enviar Email
              </button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Email Enviado!
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
              </p>
              <Link
                href="/login"
                className="inline-block text-sm text-orange-600 hover:text-orange-700 font-semibold"
              >
                Voltar para login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
