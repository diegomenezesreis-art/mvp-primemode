"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Flame, Loader2, CheckCircle, Trophy, Target, Zap } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'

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
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#d4a574] animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-6 bg-gradient-to-br from-[#2d4a2b]/30 to-[#2d4a2b]/10 rounded-3xl border-2 border-[#2d4a2b] mb-6 animate-pulse">
            <CheckCircle className="w-16 h-16 text-[#2d4a2b]" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3">
            BEM-VINDO, GUERREIRO!
          </h1>
          <p className="text-xl text-gray-400 font-medium">
            Sua jornada ancestral começa agora
          </p>
        </div>

        {/* Welcome Card */}
        <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-4 bg-[#d4a574]/10 rounded-2xl">
              <Flame className="w-8 h-8 text-[#d4a574]" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">PRIMAL NUTRITION</h2>
              <p className="text-gray-400 font-medium">Dieta ancestral para máxima performance</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#d4a574]/10 rounded-lg">
                  <Target className="w-5 h-5 text-[#d4a574]" />
                </div>
                <div>
                  <h3 className="font-black text-white mb-1">Cardápios Primitivos</h3>
                  <p className="text-sm text-gray-400">
                    Gere planos alimentares otimizados com carne vermelha, gordura animal, frutas, mel e ovos
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#2d4a2b]/20 rounded-lg">
                  <Trophy className="w-5 h-5 text-[#2d4a2b]" />
                </div>
                <div>
                  <h3 className="font-black text-white mb-1">Protocolos Ancestrais</h3>
                  <p className="text-sm text-gray-400">
                    Rituais diários de exposição solar, microtreinos e rotinas para sono profundo
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-500/10 rounded-lg">
                  <Zap className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-black text-white mb-1">Gamificação Completa</h3>
                  <p className="text-sm text-gray-400">
                    Score diário, desafios, ranking global e sistema de pontos para manter você motivado
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4a574] to-[#c49563] hover:from-[#e5b685] hover:to-[#d4a574] text-[#1a1a1a] px-8 py-5 rounded-xl font-black text-lg transition-all active:scale-95 shadow-lg"
        >
          <Flame className="w-6 h-6" />
          COMEÇAR AGORA
        </Link>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 font-medium mt-6">
          Você ganhou +100 pontos de boas-vindas! 🔥
        </p>
      </div>
    </div>
  )
}
