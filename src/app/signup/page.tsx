"use client"

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Flame, Mail, Lock, Eye, EyeOff, Loader2, User } from 'lucide-react'
import { toast, Toaster } from 'sonner'

export default function SignUpPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validações
    if (password.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres')
      return
    }

    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/welcome`,
        }
      })

      if (error) throw error

      if (data.user) {
        // Criar estatísticas iniciais do usuário
        await supabase.from('user_stats').insert({
          user_id: data.user.id,
          daily_score: 0,
          weekly_streak: 0,
          total_points: 0,
          rank: 999,
          level: 1,
          challenges_completed: 0
        })

        toast.success('Conta criada com sucesso!')
        router.push('/welcome')
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar conta')
    } finally {
      setLoading(false)
    }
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
            PRIMAL<span className="text-[#d4a574]">NUTRITION</span>
          </h1>
          <p className="text-gray-400 font-medium">Crie sua conta e comece sua jornada</p>
        </div>

        {/* Form */}
        <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-8">
          <form onSubmit={handleSignUp} className="space-y-6">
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

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-12 pr-12 py-3 bg-[#0f0f0f] border-2 border-[#2d4a2b]/30 rounded-xl focus:border-[#d4a574] focus:outline-none text-white font-medium transition-colors"
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">
                Confirmar Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-12 pr-12 py-3 bg-[#0f0f0f] border-2 border-[#2d4a2b]/30 rounded-xl focus:border-[#d4a574] focus:outline-none text-white font-medium transition-colors"
                  placeholder="Digite a senha novamente"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400 transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Terms */}
            <div className="text-sm text-gray-400">
              Ao criar uma conta, você concorda com nossos{' '}
              <a href="#" className="text-[#d4a574] hover:text-[#e5b685] font-bold">
                Termos de Uso
              </a>{' '}
              e{' '}
              <a href="#" className="text-[#d4a574] hover:text-[#e5b685] font-bold">
                Política de Privacidade
              </a>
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
                  Criando conta...
                </>
              ) : (
                'CRIAR CONTA'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#2d4a2b]/30"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#1a1a1a] text-gray-500 font-bold">OU</span>
            </div>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <p className="text-gray-400 font-medium">
              Já tem uma conta?{' '}
              <Link
                href="/login"
                className="text-[#d4a574] hover:text-[#e5b685] font-black transition-colors"
              >
                Fazer login
              </Link>
            </p>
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
