"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Flame, Target, Brain, Zap } from 'lucide-react'

export default function WelcomePage() {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-600 to-red-700 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Bem-vindo ao <span className="text-yellow-300">PrimeMode</span>
          </h1>
          <p className="text-xl text-white/90">
            Sua jornada para performance máxima começa agora
          </p>
        </div>

        {/* Cards de Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white dark:bg-[#191919] rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-orange-50 dark:bg-orange-950/20 rounded-xl flex items-center justify-center mb-4">
              <Brain className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Foco Intenso
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Timer Pomodoro avançado para sessões de concentração máxima e produtividade real.
            </p>
          </div>

          <div className="bg-white dark:bg-[#191919] rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-yellow-50 dark:bg-yellow-950/20 rounded-xl flex items-center justify-center mb-4">
              <Target className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Metas Claras
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Defina e acompanhe suas metas diárias com sistema de tracking completo.
            </p>
          </div>

          <div className="bg-white dark:bg-[#191919] rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-orange-50 dark:bg-orange-950/20 rounded-xl flex items-center justify-center mb-4">
              <Flame className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Biohacking
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Monitore sono, hidratação, exposição solar e outras métricas vitais.
            </p>
          </div>

          <div className="bg-white dark:bg-[#191919] rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-yellow-50 dark:bg-yellow-950/20 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Energia Total
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Otimize seus níveis de energia com insights baseados em dados reais.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <button
            onClick={() => router.push('/')}
            className="bg-white hover:bg-gray-100 text-orange-600 py-4 px-12 rounded-xl font-bold text-lg transition-all active:scale-95 shadow-2xl"
          >
            Começar Agora
          </button>
          <p className="text-white/80 mt-4 text-sm">
            Todos os seus dados são sincronizados automaticamente
          </p>
        </div>
      </div>
    </div>
  )
}
