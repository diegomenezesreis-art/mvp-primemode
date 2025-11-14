"use client"

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { Flame, Mail, ArrowLeft, Loader2, CheckCircle } from 'lucide-react'
import { toast, Toaster } from 'sonner'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password/confirm`,
      })

      if (error) throw error

      setEmailSent(true)
      toast.success('Email de recuperação enviado!')
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar email')
    } finally {
      setLoading(false)
    }
  }

  if (emailSent) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
        <Toaster position="top-right" richColors />
        
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-[#2d4a2b]/20 to-[#2d4a2b]/5 rounded-2xl border-2 border-[#2d4a2b]/30 mb-4">
              <CheckCircle className="w-12 h-12 text-[#2d4a2b]" />
            </div>
            <h1 className="text-3xl font-black text-white mb-2">
              EMAIL ENVIADO
            </h1>
            <p className="text-gray-400 font-medium">
              Verifique sua caixa de entrada
            </p>
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-8">
            <p className="text-gray-300 text-center mb-6">
              Enviamos um link de recuperação para <strong className="text-white">{email}</strong>.
              Clique no link para redefinir sua senha.
            </p>

            <div className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20 mb-6">
              <p className="text-sm text-gray-400">
                <strong className="text-white">Dica:</strong> Se não encontrar o email, verifique sua pasta de spam.
              </p>
            </div>

            <Link
              href="/login"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4a574] to-[#c49563] hover:from-[#e5b685] hover:to-[#d4a574] text-[#1a1a1a] px-6 py-4 rounded-xl font-black transition-all active:scale-95 shadow-lg"
            >
              VOLTAR PARA LOGIN
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
      <Toaster position="top-right" richColors />
      
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-[#d4a574]/20 to-[#d4a574]/5 rounded-2xl border-2 border-[#d4a574]/30 mb-4">
            <Flame className="w-12 h-12 text-[#d4a574]" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">
            RECUPERAR SENHA
          </h1>
          <p className="text-gray-400 font-medium">
            Digite seu email para receber o link de recuperação
          </p>
        </div>

        {/* Form */}
        <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-8">
          <form onSubmit={handleResetPassword} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-3 bg-[#0f0f0f] border-2 border-[#2d4a2b]/30 rounded-xl focus:border-[#d4a574] focus:outline-none text-white font-medium transition-colors"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4a574] to-[#c49563] hover:from-[#e5b685] hover:to-[#d4a574] disabled:from-gray-600 disabled:to-gray-700 text-[#1a1a1a] px-6 py-4 rounded-xl font-black transition-all active:scale-95 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Enviando...
                </>
              ) : (
                'ENVIAR LINK'
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-6">
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 text-gray-400 hover:text-[#d4a574] font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para login
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 font-medium mt-6">
          Dieta ancestral para máxima performance
        </p>
      </div>
    </div>
  )
}
