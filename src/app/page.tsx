"use client"

import { useState, useEffect } from "react"
import { 
  Beef, Sun, Dumbbell, Moon, Zap, Target, TrendingUp, 
  Clock, Calendar, Check, Plus, ChevronRight, User, LogOut,
  Flame, Droplets, Apple, Egg, Coffee, Sparkles, Brain,
  Trophy, Award, Share2, Video, MessageCircle, Bell,
  Star, Crown, Swords, Shield, Heart, Footprints
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { toast, Toaster } from "sonner"
import { format } from "date-fns"
import Link from "next/link"

// ============================================
// TIPOS E INTERFACES
// ============================================

interface MealPlan {
  id?: string
  date: string
  breakfast: {
    foods: string[]
    calories: number
    protein: number
  }
  lunch: {
    foods: string[]
    calories: number
    protein: number
  }
  dinner: {
    foods: string[]
    calories: number
    protein: number
  }
  snacks?: {
    foods: string[]
    calories: number
  }
  total_calories: number
  total_protein: number
}

interface DailyProtocol {
  id?: string
  date: string
  morning_sun_minutes: number
  workout_completed: boolean
  workout_type?: string
  dopamine_ritual_completed: boolean
  evening_routine_completed: boolean
  sleep_quality?: number
  energy_level?: number
  focus_level?: number
}

interface UserStats {
  daily_score: number
  weekly_streak: number
  total_points: number
  rank: number
  level: number
  challenges_completed: number
}

interface Challenge {
  id: string
  title: string
  description: string
  points: number
  completed: boolean
  icon: any
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function PrimalNutritionPlanner() {
  const { user, loading: authLoading, signOut } = useAuth()
  const [currentView, setCurrentView] = useState<"dashboard" | "meal-plan" | "protocols" | "challenges" | "ranking" | "ai-mentor">("dashboard")
  
  // Estados de dados
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null)
  const [dailyProtocol, setDailyProtocol] = useState<DailyProtocol>({
    date: format(new Date(), 'yyyy-MM-dd'),
    morning_sun_minutes: 0,
    workout_completed: false,
    dopamine_ritual_completed: false,
    evening_routine_completed: false,
  })
  const [userStats, setUserStats] = useState<UserStats>({
    daily_score: 0,
    weekly_streak: 3,
    total_points: 1250,
    rank: 42,
    level: 8,
    challenges_completed: 12
  })
  const [loading, setLoading] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  // Desafios diários
  const [challenges, setChallenges] = useState<Challenge[]>([
    {
      id: '1',
      title: 'Guerreiro do Sol',
      description: '30 minutos de exposição solar',
      points: 50,
      completed: false,
      icon: Sun
    },
    {
      id: '2',
      title: 'Força Primitiva',
      description: 'Complete o microtreino',
      points: 100,
      completed: false,
      icon: Dumbbell
    },
    {
      id: '3',
      title: 'Carnívoro Supremo',
      description: 'Consuma 150g+ de proteína',
      points: 75,
      completed: false,
      icon: Beef
    },
    {
      id: '4',
      title: 'Ritual Ancestral',
      description: 'Complete o ritual matinal',
      points: 80,
      completed: false,
      icon: Sparkles
    }
  ])

  // ============================================
  // CARREGAR DADOS DO SUPABASE
  // ============================================

  useEffect(() => {
    if (user) {
      loadTodayData()
      calculateDailyScore()
    }
  }, [user, dailyProtocol, mealPlan])

  const loadTodayData = async () => {
    if (!user) return

    const today = format(new Date(), 'yyyy-MM-dd')

    try {
      // Carregar cardápio do dia
      const { data: mealData } = await supabase
        .from('daily_meal_plans')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .single()

      if (mealData) {
        setMealPlan({
          id: mealData.id,
          date: mealData.date,
          breakfast: mealData.breakfast,
          lunch: mealData.lunch,
          dinner: mealData.dinner,
          snacks: mealData.snacks,
          total_calories: mealData.total_calories,
          total_protein: mealData.total_protein,
        })
      }

      // Carregar protocolo do dia
      const { data: protocolData } = await supabase
        .from('daily_protocols')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .single()

      if (protocolData) {
        setDailyProtocol({
          id: protocolData.id,
          date: protocolData.date,
          morning_sun_minutes: protocolData.morning_sun_minutes,
          workout_completed: protocolData.workout_completed,
          workout_type: protocolData.workout_type,
          dopamine_ritual_completed: protocolData.dopamine_ritual_completed,
          evening_routine_completed: protocolData.evening_routine_completed,
          sleep_quality: protocolData.sleep_quality,
          energy_level: protocolData.energy_level,
          focus_level: protocolData.focus_level,
        })
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    }
  }

  // ============================================
  // SISTEMA DE GAMIFICAÇÃO
  // ============================================

  const calculateDailyScore = () => {
    let score = 0
    
    // Pontos por cardápio gerado
    if (mealPlan) score += 50
    
    // Pontos por protocolos completados
    if (dailyProtocol.dopamine_ritual_completed) score += 80
    if (dailyProtocol.workout_completed) score += 100
    if (dailyProtocol.evening_routine_completed) score += 70
    if (dailyProtocol.morning_sun_minutes >= 20) score += 50
    
    // Pontos por métricas
    if (dailyProtocol.sleep_quality && dailyProtocol.sleep_quality >= 8) score += 40
    if (dailyProtocol.energy_level && dailyProtocol.energy_level >= 8) score += 30
    if (dailyProtocol.focus_level && dailyProtocol.focus_level >= 8) score += 30
    
    setUserStats(prev => ({ ...prev, daily_score: score }))
    
    // Atualizar desafios
    updateChallenges()
  }

  const updateChallenges = () => {
    setChallenges(prev => prev.map(challenge => {
      if (challenge.id === '1' && dailyProtocol.morning_sun_minutes >= 30) {
        return { ...challenge, completed: true }
      }
      if (challenge.id === '2' && dailyProtocol.workout_completed) {
        return { ...challenge, completed: true }
      }
      if (challenge.id === '3' && mealPlan && mealPlan.total_protein >= 150) {
        return { ...challenge, completed: true }
      }
      if (challenge.id === '4' && dailyProtocol.dopamine_ritual_completed) {
        return { ...challenge, completed: true }
      }
      return challenge
    }))
  }

  // ============================================
  // GERAR CARDÁPIO PRIMITIVO
  // ============================================

  const generateMealPlan = async () => {
    setLoading(true)
    
    try {
      const newMealPlan: MealPlan = {
        date: format(new Date(), 'yyyy-MM-dd'),
        breakfast: {
          foods: ['4 Ovos Inteiros', '2 fatias de Bacon', '1 Abacate', '1 colher de Mel'],
          calories: 650,
          protein: 35
        },
        lunch: {
          foods: ['300g Carne Vermelha', '2 Batatas Doces', 'Manteiga Ghee', 'Salada Verde'],
          calories: 850,
          protein: 65
        },
        dinner: {
          foods: ['250g Salmão Selvagem', '1 Abacate', 'Aspargos', 'Azeite Extra Virgem'],
          calories: 700,
          protein: 55
        },
        snacks: {
          foods: ['100g Fígado Bovino', '2 Bananas', 'Castanhas'],
          calories: 400
        },
        total_calories: 2600,
        total_protein: 155
      }

      if (user) {
        const { data, error } = await supabase
          .from('daily_meal_plans')
          .upsert({
            user_id: user.id,
            date: newMealPlan.date,
            breakfast: newMealPlan.breakfast,
            lunch: newMealPlan.lunch,
            dinner: newMealPlan.dinner,
            snacks: newMealPlan.snacks,
            total_calories: newMealPlan.total_calories,
            total_protein: newMealPlan.total_protein,
          })
          .select()
          .single()

        if (error) throw error
        if (data) newMealPlan.id = data.id
      }

      setMealPlan(newMealPlan)
      toast.success('🔥 Cardápio primitivo gerado! +50 pontos')
    } catch (error) {
      console.error('Erro ao gerar cardápio:', error)
      toast.error('Erro ao gerar cardápio')
    } finally {
      setLoading(false)
    }
  }

  // ============================================
  // ATUALIZAR PROTOCOLO DIÁRIO
  // ============================================

  const updateProtocol = async (updates: Partial<DailyProtocol>) => {
    const updated = { ...dailyProtocol, ...updates }
    setDailyProtocol(updated)

    if (user) {
      try {
        await supabase
          .from('daily_protocols')
          .upsert({
            user_id: user.id,
            ...updated,
          })
        
        toast.success('✅ Protocolo atualizado!')
      } catch (error) {
        console.error('Erro ao atualizar protocolo:', error)
      }
    }
  }

  // ============================================
  // COMPARTILHAMENTO SOCIAL
  // ============================================

  const shareProgress = () => {
    const text = `🔥 Meu score hoje no Primal Nutrition: ${userStats.daily_score} pontos!\n💪 Streak: ${userStats.weekly_streak} dias\n🏆 Rank: #${userStats.rank}\n\nDieta ancestral para máxima performance!`
    
    if (navigator.share) {
      navigator.share({
        title: 'Meu Progresso Primal',
        text: text,
      })
    } else {
      navigator.clipboard.writeText(text)
      toast.success('📋 Copiado para área de transferência!')
    }
    setShowShareModal(false)
  }

  // ============================================
  // RENDERIZAÇÃO - DASHBOARD
  // ============================================

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Hero Section com Score */}
      <div className="relative bg-gradient-to-br from-[#1a1a1a] via-[#2d4a2b] to-[#1a1a1a] rounded-3xl p-8 text-white overflow-hidden border-2 border-[#d4a574]/30">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#d4a574]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#2d4a2b]/20 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-[#d4a574]/20 backdrop-blur-sm rounded-2xl border border-[#d4a574]/30">
                <Flame className="w-10 h-10 text-[#d4a574]" />
              </div>
              <div>
                <h2 className="text-3xl font-black tracking-tight">PRIMAL MODE</h2>
                <p className="text-white/70 font-medium">Nível {userStats.level} • Guerreiro Ancestral</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end mb-1">
                <Crown className="w-5 h-5 text-[#d4a574]" />
                <span className="text-sm text-white/70">Rank</span>
              </div>
              <div className="text-4xl font-black text-[#d4a574]">#{userStats.rank}</div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
              <div className="text-3xl font-black text-[#d4a574]">{userStats.daily_score}</div>
              <div className="text-xs text-white/70 font-semibold mt-1">SCORE HOJE</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Flame className="w-5 h-5 text-orange-500" />
                <div className="text-3xl font-black">{userStats.weekly_streak}</div>
              </div>
              <div className="text-xs text-white/70 font-semibold">DIAS STREAK</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
              <div className="text-3xl font-black text-[#d4a574]">{userStats.total_points}</div>
              <div className="text-xs text-white/70 font-semibold mt-1">PONTOS TOTAL</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
              <div className="text-3xl font-black">{userStats.challenges_completed}</div>
              <div className="text-xs text-white/70 font-semibold mt-1">DESAFIOS</div>
            </div>
          </div>
        </div>
      </div>

      {/* Desafios Diários */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-[#d4a574]" />
            <h3 className="text-xl font-black text-white">DESAFIOS DIÁRIOS</h3>
          </div>
          <button 
            onClick={() => setCurrentView('challenges')}
            className="text-sm font-bold text-[#d4a574] hover:text-[#e5b685] transition-colors"
          >
            Ver Todos →
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {challenges.slice(0, 4).map((challenge) => {
            const Icon = challenge.icon
            return (
              <div 
                key={challenge.id}
                className={`relative p-4 rounded-xl border-2 transition-all ${
                  challenge.completed 
                    ? 'bg-[#2d4a2b]/20 border-[#2d4a2b]' 
                    : 'bg-[#0f0f0f] border-[#2d4a2b]/30 hover:border-[#2d4a2b]/50'
                }`}
              >
                {challenge.completed && (
                  <div className="absolute top-2 right-2">
                    <Check className="w-5 h-5 text-[#2d4a2b]" />
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <div className={`p-3 rounded-lg ${challenge.completed ? 'bg-[#2d4a2b]/30' : 'bg-[#d4a574]/10'}`}>
                    <Icon className={`w-5 h-5 ${challenge.completed ? 'text-[#2d4a2b]' : 'text-[#d4a574]'}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-white mb-1">{challenge.title}</h4>
                    <p className="text-sm text-gray-400 mb-2">{challenge.description}</p>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#d4a574]" />
                      <span className="text-sm font-bold text-[#d4a574]">+{challenge.points} pts</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Ações Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setCurrentView("meal-plan")}
          className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#2d4a2b]/20 rounded-2xl p-6 border-2 border-[#2d4a2b]/30 hover:border-[#d4a574]/50 transition-all overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4a574]/5 rounded-full blur-2xl group-hover:bg-[#d4a574]/10 transition-all" />
          <div className="relative z-10">
            <div className="p-3 bg-[#d4a574]/10 rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform">
              <Beef className="w-8 h-8 text-[#d4a574]" />
            </div>
            <h3 className="text-lg font-black text-white mb-2">CARDÁPIO</h3>
            <p className="text-sm text-gray-400">Gere seu plano alimentar primitivo</p>
          </div>
        </button>

        <button
          onClick={() => setCurrentView("protocols")}
          className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#2d4a2b]/20 rounded-2xl p-6 border-2 border-[#2d4a2b]/30 hover:border-[#d4a574]/50 transition-all overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4a574]/5 rounded-full blur-2xl group-hover:bg-[#d4a574]/10 transition-all" />
          <div className="relative z-10">
            <div className="p-3 bg-[#d4a574]/10 rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform">
              <Sun className="w-8 h-8 text-[#d4a574]" />
            </div>
            <h3 className="text-lg font-black text-white mb-2">PROTOCOLOS</h3>
            <p className="text-sm text-gray-400">Rituais ancestrais diários</p>
          </div>
        </button>

        <button
          onClick={() => setCurrentView("ai-mentor")}
          className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#2d4a2b]/20 rounded-2xl p-6 border-2 border-[#2d4a2b]/30 hover:border-[#d4a574]/50 transition-all overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4a574]/5 rounded-full blur-2xl group-hover:bg-[#d4a574]/10 transition-all" />
          <div className="relative z-10">
            <div className="p-3 bg-[#d4a574]/10 rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform">
              <Brain className="w-8 h-8 text-[#d4a574]" />
            </div>
            <h3 className="text-lg font-black text-white mb-2">MENTOR IA</h3>
            <p className="text-sm text-gray-400">Orientação personalizada</p>
          </div>
        </button>
      </div>

      {/* Protocolo Rápido */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-3">
          <Shield className="w-6 h-6 text-[#d4a574]" />
          CHECKLIST DIÁRIO
        </h3>
        <div className="space-y-3">
          {[
            { 
              key: 'dopamine_ritual_completed', 
              label: 'Ritual Matinal de Dopamina', 
              desc: 'Exposição solar + água gelada',
              points: 80
            },
            { 
              key: 'workout_completed', 
              label: 'Microtreino de Força', 
              desc: '15-20 minutos de exercícios compostos',
              points: 100
            },
            { 
              key: 'evening_routine_completed', 
              label: 'Rotina Noturna', 
              desc: 'Sem telas + ambiente escuro',
              points: 70
            }
          ].map((item) => (
            <label 
              key={item.key}
              className="flex items-center gap-4 p-4 bg-[#0f0f0f] rounded-xl cursor-pointer hover:bg-[#1a1a1a] transition-all border border-[#2d4a2b]/20 hover:border-[#2d4a2b]/40"
            >
              <input
                type="checkbox"
                checked={dailyProtocol[item.key as keyof DailyProtocol] as boolean}
                onChange={(e) => {
                  updateProtocol({ [item.key]: e.target.checked })
                  if (e.target.checked) {
                    toast.success(`🔥 +${item.points} pontos!`)
                  }
                }}
                className="w-6 h-6 text-[#2d4a2b] rounded-lg border-2 border-[#2d4a2b]/50"
              />
              <div className="flex-1">
                <div className="font-bold text-white flex items-center gap-2">
                  {item.label}
                  <span className="text-xs text-[#d4a574] font-bold">+{item.points}</span>
                </div>
                <div className="text-sm text-gray-400">{item.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  )

  // ============================================
  // RENDERIZAÇÃO - CARDÁPIO
  // ============================================

  const renderMealPlan = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-white">CARDÁPIO PRIMITIVO</h2>
        <button
          onClick={generateMealPlan}
          disabled={loading}
          className="flex items-center gap-2 bg-gradient-to-r from-[#d4a574] to-[#c49563] hover:from-[#e5b685] hover:to-[#d4a574] disabled:from-gray-600 disabled:to-gray-700 text-[#1a1a1a] px-6 py-3 rounded-xl font-black transition-all active:scale-95 shadow-lg"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
              Gerando...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Gerar Cardápio
            </>
          )}
        </button>
      </div>

      {mealPlan ? (
        <>
          {/* Resumo Nutricional */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Flame, value: mealPlan.total_calories, label: 'CALORIAS', color: 'text-orange-500' },
              { icon: Beef, value: `${mealPlan.total_protein}g`, label: 'PROTEÍNA', color: 'text-[#d4a574]' },
              { icon: Zap, value: 'ALTA', label: 'ENERGIA', color: 'text-yellow-500' },
              { icon: Brain, value: 'MÁXIMO', label: 'FOCO', color: 'text-[#d4a574]' }
            ].map((stat, i) => {
              const Icon = stat.icon
              return (
                <div key={i} className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-4 text-center">
                  <Icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
                  <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
                  <div className="text-xs text-gray-400 font-bold mt-1">{stat.label}</div>
                </div>
              )
            })}
          </div>

          {/* Refeições */}
          <div className="space-y-4">
            {[
              { meal: mealPlan.breakfast, icon: Coffee, title: 'CAFÉ DA MANHÃ', color: 'text-orange-500', bg: 'bg-orange-500/10' },
              { meal: mealPlan.lunch, icon: Beef, title: 'ALMOÇO', color: 'text-[#d4a574]', bg: 'bg-[#d4a574]/10' },
              { meal: mealPlan.dinner, icon: Moon, title: 'JANTAR', color: 'text-yellow-500', bg: 'bg-yellow-500/10' }
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 ${item.bg} rounded-xl`}>
                      <Icon className={`w-6 h-6 ${item.color}`} />
                    </div>
                    <h3 className="text-lg font-black text-white">{item.title}</h3>
                    <span className="ml-auto text-sm font-bold text-gray-400">
                      {item.meal.calories} kcal | {item.meal.protein}g proteína
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {item.meal.foods.map((food, j) => (
                      <li key={j} className="flex items-center gap-2 text-gray-300">
                        <Check className={`w-4 h-4 ${item.color}`} />
                        {food}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}

            {mealPlan.snacks && (
              <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-[#d4a574]/10 rounded-xl">
                    <Apple className="w-6 h-6 text-[#d4a574]" />
                  </div>
                  <h3 className="text-lg font-black text-white">LANCHES</h3>
                  <span className="ml-auto text-sm font-bold text-gray-400">{mealPlan.snacks.calories} kcal</span>
                </div>
                <ul className="space-y-2">
                  {mealPlan.snacks.foods.map((food, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-300">
                      <Check className="w-4 h-4 text-[#d4a574]" />
                      {food}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Botão Compartilhar */}
          <button
            onClick={() => setShowShareModal(true)}
            className="w-full flex items-center justify-center gap-2 bg-[#2d4a2b]/20 hover:bg-[#2d4a2b]/30 text-white border-2 border-[#2d4a2b]/50 px-6 py-4 rounded-xl font-black transition-all"
          >
            <Share2 className="w-5 h-5" />
            COMPARTILHAR PROGRESSO
          </button>
        </>
      ) : (
        <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-12 text-center">
          <Beef className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-black text-white mb-2">NENHUM CARDÁPIO GERADO</h3>
          <p className="text-gray-400 mb-6">Clique no botão acima para gerar seu cardápio primitivo</p>
        </div>
      )}
    </div>
  )

  // ============================================
  // RENDERIZAÇÃO - PROTOCOLOS
  // ============================================

  const renderProtocols = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">PROTOCOLOS ANCESTRAIS</h2>

      {/* Protocolo Matinal */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-yellow-500/10 rounded-xl">
            <Sun className="w-6 h-6 text-yellow-500" />
          </div>
          <h3 className="text-xl font-black text-white">RITUAL MATINAL</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-2 text-gray-300">
              Exposição Solar (minutos)
            </label>
            <input
              type="number"
              value={dailyProtocol.morning_sun_minutes}
              onChange={(e) => updateProtocol({ morning_sun_minutes: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-3 bg-[#0f0f0f] border-2 border-[#2d4a2b]/30 rounded-xl focus:border-[#d4a574] focus:outline-none text-white font-bold"
              placeholder="15-30 minutos"
            />
          </div>
          <div className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20">
            <h4 className="font-black text-sm mb-3 text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-[#d4a574]" />
              PROTOCOLO IDEAL:
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                Acordar com o sol (06:00 - 07:00)
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                15-30 minutos de exposição solar direta
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                Água gelada ou banho frio (2-3 minutos)
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                Respiração profunda (5 minutos)
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Microtreino */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-[#d4a574]/10 rounded-xl">
            <Dumbbell className="w-6 h-6 text-[#d4a574]" />
          </div>
          <h3 className="text-xl font-black text-white">MICROTREINO DE FORÇA</h3>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-4 p-4 bg-[#0f0f0f] rounded-xl cursor-pointer border border-[#2d4a2b]/20 hover:border-[#2d4a2b]/40 transition-all">
            <input
              type="checkbox"
              checked={dailyProtocol.workout_completed}
              onChange={(e) => {
                updateProtocol({ workout_completed: e.target.checked })
                if (e.target.checked) toast.success('💪 +100 pontos!')
              }}
              className="w-6 h-6 text-[#2d4a2b] rounded-lg border-2 border-[#2d4a2b]/50"
            />
            <span className="text-white font-black">TREINO CONCLUÍDO</span>
          </label>
          <div className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20">
            <h4 className="font-black text-sm mb-3 text-white flex items-center gap-2">
              <Swords className="w-4 h-4 text-[#d4a574]" />
              EXERCÍCIOS COMPOSTOS (15-20min):
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                Agachamento: 3x10
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                Flexão: 3x15
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                Levantamento terra: 3x8
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2d4a2b] mt-0.5" />
                Barra fixa: 3x máximo
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Rotina Noturna */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-yellow-500/10 rounded-xl">
            <Moon className="w-6 h-6 text-yellow-500" />
          </div>
          <h3 className="text-xl font-black text-white">ROTINA NOTURNA</h3>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-4 p-4 bg-[#0f0f0f] rounded-xl cursor-pointer border border-[#2d4a2b]/20 hover:border-[#2d4a2b]/40 transition-all">
            <input
              type="checkbox"
              checked={dailyProtocol.evening_routine_completed}
              onChange={(e) => {
                updateProtocol({ evening_routine_completed: e.target.checked })
                if (e.target.checked) toast.success('🌙 +70 pontos!')
              }}
              className="w-6 h-6 text-yellow-500 rounded-lg border-2 border-yellow-500/50"
            />
            <span className="text-white font-black">ROTINA CONCLUÍDA</span>
          </label>
          <div className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20">
            <h4 className="font-black text-sm mb-3 text-white flex items-center gap-2">
              <Moon className="w-4 h-4 text-yellow-500" />
              PROTOCOLO PARA SONO PROFUNDO:
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-yellow-500 mt-0.5" />
                Sem telas 2h antes de dormir
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-yellow-500 mt-0.5" />
                Ambiente totalmente escuro
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-yellow-500 mt-0.5" />
                Temperatura 18-20°C
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-yellow-500 mt-0.5" />
                Leitura ou meditação (20min)
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Métricas */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-3">
          <TrendingUp className="w-6 h-6 text-[#d4a574]" />
          MÉTRICAS DO DIA
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { key: 'sleep_quality', label: 'Qualidade do Sono', icon: Moon },
            { key: 'energy_level', label: 'Nível de Energia', icon: Zap },
            { key: 'focus_level', label: 'Nível de Foco', icon: Brain }
          ].map((metric) => {
            const Icon = metric.icon
            return (
              <div key={metric.key}>
                <label className="block text-sm font-bold mb-2 text-gray-300 flex items-center gap-2">
                  <Icon className="w-4 h-4 text-[#d4a574]" />
                  {metric.label} (1-10)
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={dailyProtocol[metric.key as keyof DailyProtocol] as number || ''}
                  onChange={(e) => updateProtocol({ [metric.key]: parseInt(e.target.value) || undefined })}
                  className="w-full px-4 py-3 bg-[#0f0f0f] border-2 border-[#2d4a2b]/30 rounded-xl focus:border-[#d4a574] focus:outline-none text-white font-bold"
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  // ============================================
  // RENDERIZAÇÃO - DESAFIOS
  // ============================================

  const renderChallenges = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">DESAFIOS & CONQUISTAS</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {challenges.map((challenge) => {
          const Icon = challenge.icon
          return (
            <div 
              key={challenge.id}
              className={`relative p-6 rounded-2xl border-2 transition-all ${
                challenge.completed 
                  ? 'bg-gradient-to-br from-[#2d4a2b]/30 to-[#2d4a2b]/10 border-[#2d4a2b]' 
                  : 'bg-[#1a1a1a] border-[#2d4a2b]/30 hover:border-[#2d4a2b]/50'
              }`}
            >
              {challenge.completed && (
                <div className="absolute top-4 right-4">
                  <div className="p-2 bg-[#2d4a2b] rounded-full">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                </div>
              )}
              <div className="flex items-start gap-4">
                <div className={`p-4 rounded-xl ${challenge.completed ? 'bg-[#2d4a2b]/30' : 'bg-[#d4a574]/10'}`}>
                  <Icon className={`w-8 h-8 ${challenge.completed ? 'text-[#2d4a2b]' : 'text-[#d4a574]'}`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-black text-white text-lg mb-2">{challenge.title}</h4>
                  <p className="text-sm text-gray-400 mb-3">{challenge.description}</p>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-[#d4a574]" />
                    <span className="text-lg font-black text-[#d4a574]">+{challenge.points} pontos</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Vídeos Explicativos */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-3">
          <Video className="w-6 h-6 text-[#d4a574]" />
          VÍDEOS CURTOS EXPLICATIVOS
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'Ritual Matinal', duration: '2:30', thumb: '☀️' },
            { title: 'Microtreino', duration: '3:15', thumb: '💪' },
            { title: 'Sono Profundo', duration: '2:45', thumb: '🌙' }
          ].map((video, i) => (
            <div key={i} className="bg-[#0f0f0f] rounded-xl p-4 border border-[#2d4a2b]/20 hover:border-[#2d4a2b]/40 cursor-pointer transition-all group">
              <div className="aspect-video bg-gradient-to-br from-[#2d4a2b]/20 to-[#d4a574]/10 rounded-lg mb-3 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform">
                {video.thumb}
              </div>
              <h4 className="font-bold text-white mb-1">{video.title}</h4>
              <p className="text-sm text-gray-400">{video.duration}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  // ============================================
  // RENDERIZAÇÃO - RANKING
  // ============================================

  const renderRanking = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">RANKING GLOBAL</h2>

      {/* Seu Rank */}
      <div className="bg-gradient-to-br from-[#d4a574]/20 to-[#d4a574]/5 rounded-2xl border-2 border-[#d4a574] p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-[#d4a574] rounded-2xl">
              <Crown className="w-8 h-8 text-[#1a1a1a]" />
            </div>
            <div>
              <div className="text-sm text-gray-400 font-bold">SEU RANK</div>
              <div className="text-4xl font-black text-white">#{userStats.rank}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400 font-bold">PONTOS</div>
            <div className="text-3xl font-black text-[#d4a574]">{userStats.total_points}</div>
          </div>
        </div>
      </div>

      {/* Top 10 */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-6">
        <h3 className="text-xl font-black text-white mb-4">TOP 10 GUERREIROS</h3>
        <div className="space-y-3">
          {[
            { rank: 1, name: 'Alpha Warrior', points: 5420, level: 15 },
            { rank: 2, name: 'Primal Beast', points: 4890, level: 14 },
            { rank: 3, name: 'Iron Wolf', points: 4320, level: 13 },
            { rank: 4, name: 'Thunder King', points: 3850, level: 12 },
            { rank: 5, name: 'Stone Giant', points: 3420, level: 11 }
          ].map((player) => (
            <div 
              key={player.rank}
              className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                player.rank <= 3
                  ? 'bg-gradient-to-r from-[#d4a574]/10 to-transparent border-[#d4a574]/30'
                  : 'bg-[#0f0f0f] border-[#2d4a2b]/20'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${
                player.rank === 1 ? 'bg-[#d4a574] text-[#1a1a1a]' :
                player.rank === 2 ? 'bg-gray-400 text-[#1a1a1a]' :
                player.rank === 3 ? 'bg-amber-700 text-white' :
                'bg-[#2d4a2b]/30 text-white'
              }`}>
                {player.rank}
              </div>
              <div className="flex-1">
                <div className="font-black text-white">{player.name}</div>
                <div className="text-sm text-gray-400">Nível {player.level}</div>
              </div>
              <div className="text-right">
                <div className="font-black text-[#d4a574]">{player.points}</div>
                <div className="text-xs text-gray-400">pontos</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  // ============================================
  // RENDERIZAÇÃO - MENTOR IA
  // ============================================

  const renderAIMentor = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">MENTOR IA</h2>

      <div className="bg-gradient-to-br from-[#1a1a1a] via-[#2d4a2b]/20 to-[#1a1a1a] rounded-2xl border-2 border-[#d4a574]/30 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-[#d4a574]/20 rounded-2xl">
            <Brain className="w-10 h-10 text-[#d4a574]" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white">ORIENTAÇÃO PERSONALIZADA</h3>
            <p className="text-gray-400">Baseado nos seus dados e objetivos</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#0f0f0f] rounded-xl p-6 border border-[#2d4a2b]/30">
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2 bg-[#d4a574]/10 rounded-lg">
                <Target className="w-5 h-5 text-[#d4a574]" />
              </div>
              <div>
                <h4 className="font-black text-white mb-2">Análise do Seu Progresso</h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Você está no caminho certo! Seu score diário de {userStats.daily_score} pontos mostra consistência. 
                  Continue focando nos rituais matinais para maximizar sua energia.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0f0f0f] rounded-xl p-6 border border-[#2d4a2b]/30">
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2 bg-[#2d4a2b]/20 rounded-lg">
                <Zap className="w-5 h-5 text-[#2d4a2b]" />
              </div>
              <div>
                <h4 className="font-black text-white mb-2">Recomendação de Hoje</h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Aumente sua exposição solar para 30 minutos. Isso vai otimizar sua produção de vitamina D 
                  e testosterona, melhorando energia e foco.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0f0f0f] rounded-xl p-6 border border-[#2d4a2b]/30">
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2 bg-orange-500/10 rounded-lg">
                <Flame className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h4 className="font-black text-white mb-2">Próximo Nível</h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Faltam apenas 150 pontos para o nível 9! Complete mais 2 desafios diários para desbloquear 
                  novos protocolos premium.
                </p>
              </div>
            </div>
          </div>
        </div>

        <button className="w-full mt-6 flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4a574] to-[#c49563] hover:from-[#e5b685] hover:to-[#d4a574] text-[#1a1a1a] px-6 py-4 rounded-xl font-black transition-all">
          <MessageCircle className="w-5 h-5" />
          CONVERSAR COM MENTOR
        </button>
      </div>

      {/* Módulos Premium */}
      <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#d4a574]/50 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Crown className="w-6 h-6 text-[#d4a574]" />
          <h3 className="text-xl font-black text-white">MÓDULOS PREMIUM</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'Otimização Hormonal', desc: 'Protocolos avançados para testosterona', price: 'R$ 97' },
            { title: 'Performance Máxima', desc: 'Treinos e nutrição de elite', price: 'R$ 147' },
            { title: 'Sono Profundo', desc: 'Técnicas ancestrais de recuperação', price: 'R$ 77' },
            { title: 'Mentalidade Primal', desc: 'Mindset de guerreiro moderno', price: 'R$ 87' }
          ].map((module, i) => (
            <div key={i} className="bg-[#0f0f0f] rounded-xl p-5 border border-[#d4a574]/20 hover:border-[#d4a574]/40 transition-all group cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-black text-white group-hover:text-[#d4a574] transition-colors">{module.title}</h4>
                <Crown className="w-5 h-5 text-[#d4a574]" />
              </div>
              <p className="text-sm text-gray-400 mb-4">{module.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-[#d4a574]">{module.price}</span>
                <button className="px-4 py-2 bg-[#d4a574]/10 hover:bg-[#d4a574]/20 text-[#d4a574] rounded-lg font-bold text-sm transition-all">
                  Desbloquear
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  // ============================================
  // RENDER PRINCIPAL
  // ============================================

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#d4a574] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-bold">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="border-b border-[#2d4a2b]/30 bg-[#1a1a1a]/80 sticky top-0 z-40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 
              className="text-2xl sm:text-3xl font-black tracking-tight cursor-pointer"
              onClick={() => setCurrentView('dashboard')}
            >
              <span className="text-white">PRIMAL</span>
              <span className="text-[#d4a574]">NUTRITION</span>
            </h1>

            <div className="flex items-center gap-3">
              {/* Notificações */}
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 bg-[#0f0f0f] hover:bg-[#2d4a2b]/20 rounded-xl transition-all border border-[#2d4a2b]/30"
              >
                <Bell className="w-5 h-5 text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#d4a574] rounded-full" />
              </button>

              {user ? (
                <div className="relative group">
                  <button className="p-2.5 bg-[#0f0f0f] hover:bg-[#2d4a2b]/20 rounded-xl transition-all border border-[#2d4a2b]/30">
                    <User className="w-5 h-5 text-gray-400" />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-[#1a1a1a] rounded-xl border-2 border-[#2d4a2b]/30 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="p-3 border-b border-[#2d4a2b]/30">
                      <p className="text-sm font-bold text-white truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      onClick={() => signOut()}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-500 hover:bg-[#0f0f0f] transition-colors font-bold"
                    >
                      <LogOut className="w-4 h-4" />
                      Sair
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link 
                    href="/login"
                    className="px-4 py-2 text-sm font-bold text-gray-400 hover:text-[#d4a574] transition-colors"
                  >
                    Entrar
                  </Link>
                  <Link 
                    href="/signup"
                    className="px-4 py-2 bg-gradient-to-r from-[#d4a574] to-[#c49563] hover:from-[#e5b685] hover:to-[#d4a574] text-[#1a1a1a] rounded-xl font-black text-sm transition-all"
                  >
                    Criar Conta
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
            {[
              { view: 'dashboard', icon: Target, label: 'DASHBOARD' },
              { view: 'meal-plan', icon: Beef, label: 'CARDÁPIO' },
              { view: 'protocols', icon: Sun, label: 'PROTOCOLOS' },
              { view: 'challenges', icon: Trophy, label: 'DESAFIOS' },
              { view: 'ranking', icon: Crown, label: 'RANKING' },
              { view: 'ai-mentor', icon: Brain, label: 'MENTOR IA' }
            ].map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.view}
                  onClick={() => setCurrentView(item.view as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-black text-sm transition-all whitespace-nowrap ${
                    currentView === item.view
                      ? 'bg-gradient-to-r from-[#d4a574] to-[#c49563] text-[#1a1a1a] shadow-lg'
                      : 'bg-[#0f0f0f] text-gray-400 hover:bg-[#2d4a2b]/20 border border-[#2d4a2b]/30'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === "dashboard" && renderDashboard()}
        {currentView === "meal-plan" && renderMealPlan()}
        {currentView === "protocols" && renderProtocols()}
        {currentView === "challenges" && renderChallenges()}
        {currentView === "ranking" && renderRanking()}
        {currentView === "ai-mentor" && renderAIMentor()}
      </main>

      {/* Modal de Compartilhamento */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] rounded-2xl border-2 border-[#2d4a2b]/30 p-8 max-w-md w-full">
            <h3 className="text-2xl font-black text-white mb-4">COMPARTILHAR PROGRESSO</h3>
            <p className="text-gray-400 mb-6">
              Mostre seu progresso para seus amigos e inspire outros guerreiros!
            </p>
            <div className="flex gap-3">
              <button
                onClick={shareProgress}
                className="flex-1 bg-gradient-to-r from-[#d4a574] to-[#c49563] hover:from-[#e5b685] hover:to-[#d4a574] text-[#1a1a1a] px-6 py-3 rounded-xl font-black transition-all"
              >
                Compartilhar
              </button>
              <button
                onClick={() => setShowShareModal(false)}
                className="px-6 py-3 bg-[#0f0f0f] hover:bg-[#2d4a2b]/20 text-gray-400 rounded-xl font-bold transition-all border border-[#2d4a2b]/30"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[#2d4a2b]/30 bg-[#1a1a1a] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500 font-bold">
            © 2024 PRIMAL NUTRITION. Dieta ancestral para máxima performance.
          </div>
        </div>
      </footer>
    </div>
  )
}
