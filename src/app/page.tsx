"use client"

import { useState, useEffect } from "react"
import { 
  Beef, Sun, Dumbbell, Moon, Zap, Target, TrendingUp, 
  Clock, Calendar, Check, Plus, ChevronRight, User, LogOut,
  Flame, Droplets, Apple, Egg, Coffee, Sparkles, Brain
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { toast, Toaster } from "sonner"
import { format, startOfWeek } from "date-fns"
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

interface PrimalFood {
  id: string
  name: string
  category: string
  calories_per_100g: number
  protein_per_100g: number
  benefits: string[]
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function PrimalNutritionPlanner() {
  const { user, loading: authLoading, signOut } = useAuth()
  const [currentView, setCurrentView] = useState<"dashboard" | "meal-plan" | "protocols">("dashboard")
  
  // Estados de dados
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null)
  const [dailyProtocol, setDailyProtocol] = useState<DailyProtocol>({
    date: format(new Date(), 'yyyy-MM-dd'),
    morning_sun_minutes: 0,
    workout_completed: false,
    dopamine_ritual_completed: false,
    evening_routine_completed: false,
  })
  const [primalFoods, setPrimalFoods] = useState<PrimalFood[]>([])
  const [loading, setLoading] = useState(false)

  // ============================================
  // CARREGAR DADOS DO SUPABASE
  // ============================================

  useEffect(() => {
    if (user) {
      loadTodayData()
      loadPrimalFoods()
    }
  }, [user])

  const loadPrimalFoods = async () => {
    try {
      const { data, error } = await supabase
        .from('primal_foods')
        .select('*')
        .order('category')

      if (error) throw error
      if (data) setPrimalFoods(data)
    } catch (error) {
      console.error('Erro ao carregar alimentos:', error)
    }
  }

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
  // GERAR CARDÁPIO PRIMITIVO
  // ============================================

  const generateMealPlan = async () => {
    setLoading(true)
    
    try {
      // Cardápio primitivo otimizado para testosterona, energia e foco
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
        // Salvar no banco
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
      toast.success('Cardápio primitivo gerado com sucesso!')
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
        
        toast.success('Protocolo atualizado!')
      } catch (error) {
        console.error('Erro ao atualizar protocolo:', error)
      }
    }
  }

  // ============================================
  // RENDERIZAÇÃO - DASHBOARD
  // ============================================

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-orange-600 to-red-700 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-4 mb-4">
          <Flame className="w-12 h-12" />
          <div>
            <h2 className="text-3xl font-bold">Primal Nutrition Planner</h2>
            <p className="text-white/90">Dieta ancestral para máxima performance</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">{mealPlan?.total_calories || 0}</div>
            <div className="text-sm text-white/80">Calorias Hoje</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">{mealPlan?.total_protein || 0}g</div>
            <div className="text-sm text-white/80">Proteína</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">{dailyProtocol.morning_sun_minutes}min</div>
            <div className="text-sm text-white/80">Sol Hoje</div>
          </div>
        </div>
      </div>

      {/* Cards de Ação Rápida */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gerar Cardápio */}
        <div 
          onClick={() => setCurrentView("meal-plan")}
          className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6 cursor-pointer hover:border-orange-500 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg group-hover:scale-110 transition-transform">
              <Beef className="w-6 h-6 text-orange-600" />
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-orange-600 transition-colors" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Cardápio do Dia</h3>
          <p className="text-sm text-gray-500">Gere seu plano alimentar primitivo</p>
        </div>

        {/* Protocolos */}
        <div 
          onClick={() => setCurrentView("protocols")}
          className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6 cursor-pointer hover:border-yellow-500 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg group-hover:scale-110 transition-transform">
              <Target className="w-6 h-6 text-yellow-600" />
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-yellow-600 transition-colors" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Protocolos Ancestrais</h3>
          <p className="text-sm text-gray-500">Sol, treino, ritual matinal e sono</p>
        </div>
      </div>

      {/* Protocolo Rápido */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Checklist Diário</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0f0f0f] rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors">
            <input
              type="checkbox"
              checked={dailyProtocol.dopamine_ritual_completed}
              onChange={(e) => updateProtocol({ dopamine_ritual_completed: e.target.checked })}
              className="w-5 h-5 text-orange-600 rounded"
            />
            <div className="flex-1">
              <div className="font-semibold text-sm text-gray-900 dark:text-white">Ritual Matinal de Dopamina</div>
              <div className="text-xs text-gray-500">Exposição solar + água gelada</div>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0f0f0f] rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors">
            <input
              type="checkbox"
              checked={dailyProtocol.workout_completed}
              onChange={(e) => updateProtocol({ workout_completed: e.target.checked })}
              className="w-5 h-5 text-orange-600 rounded"
            />
            <div className="flex-1">
              <div className="font-semibold text-sm text-gray-900 dark:text-white">Microtreino de Força</div>
              <div className="text-xs text-gray-500">15-20 minutos de exercícios compostos</div>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0f0f0f] rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors">
            <input
              type="checkbox"
              checked={dailyProtocol.evening_routine_completed}
              onChange={(e) => updateProtocol({ evening_routine_completed: e.target.checked })}
              className="w-5 h-5 text-orange-600 rounded"
            />
            <div className="flex-1">
              <div className="font-semibold text-sm text-gray-900 dark:text-white">Rotina Noturna</div>
              <div className="text-xs text-gray-500">Sem telas + ambiente escuro</div>
            </div>
          </label>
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
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Cardápio Primitivo</h2>
        <button
          onClick={generateMealPlan}
          disabled={loading}
          className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-all active:scale-95"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Gerando...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Gerar Novo Cardápio
            </>
          )}
        </button>
      </div>

      {mealPlan ? (
        <>
          {/* Resumo Nutricional */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
              <Flame className="w-6 h-6 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{mealPlan.total_calories}</div>
              <div className="text-xs text-gray-500">Calorias</div>
            </div>
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
              <Beef className="w-6 h-6 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{mealPlan.total_protein}g</div>
              <div className="text-xs text-gray-500">Proteína</div>
            </div>
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
              <Zap className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">Alta</div>
              <div className="text-xs text-gray-500">Energia</div>
            </div>
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
              <Brain className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">Máximo</div>
              <div className="text-xs text-gray-500">Foco</div>
            </div>
          </div>

          {/* Refeições */}
          <div className="space-y-4">
            {/* Café da Manhã */}
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Coffee className="w-6 h-6 text-orange-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Café da Manhã</h3>
                <span className="ml-auto text-sm text-gray-500">{mealPlan.breakfast.calories} kcal | {mealPlan.breakfast.protein}g proteína</span>
              </div>
              <ul className="space-y-2">
                {mealPlan.breakfast.foods.map((food, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Check className="w-4 h-4 text-orange-600" />
                    {food}
                  </li>
                ))}
              </ul>
            </div>

            {/* Almoço */}
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Beef className="w-6 h-6 text-orange-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Almoço</h3>
                <span className="ml-auto text-sm text-gray-500">{mealPlan.lunch.calories} kcal | {mealPlan.lunch.protein}g proteína</span>
              </div>
              <ul className="space-y-2">
                {mealPlan.lunch.foods.map((food, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Check className="w-4 h-4 text-orange-600" />
                    {food}
                  </li>
                ))}
              </ul>
            </div>

            {/* Jantar */}
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Moon className="w-6 h-6 text-yellow-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Jantar</h3>
                <span className="ml-auto text-sm text-gray-500">{mealPlan.dinner.calories} kcal | {mealPlan.dinner.protein}g proteína</span>
              </div>
              <ul className="space-y-2">
                {mealPlan.dinner.foods.map((food, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Check className="w-4 h-4 text-yellow-600" />
                    {food}
                  </li>
                ))}
              </ul>
            </div>

            {/* Snacks */}
            {mealPlan.snacks && (
              <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Apple className="w-6 h-6 text-orange-600" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Lanches</h3>
                  <span className="ml-auto text-sm text-gray-500">{mealPlan.snacks.calories} kcal</span>
                </div>
                <ul className="space-y-2">
                  {mealPlan.snacks.foods.map((food, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <Check className="w-4 h-4 text-orange-600" />
                      {food}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
          <Beef className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Nenhum cardápio gerado</h3>
          <p className="text-gray-500 mb-6">Clique no botão acima para gerar seu cardápio primitivo do dia</p>
        </div>
      )}
    </div>
  )

  // ============================================
  // RENDERIZAÇÃO - PROTOCOLOS
  // ============================================

  const renderProtocols = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Protocolos Ancestrais</h2>

      {/* Protocolo Matinal */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Sun className="w-6 h-6 text-yellow-600" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Ritual Matinal</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Exposição Solar (minutos)
            </label>
            <input
              type="number"
              value={dailyProtocol.morning_sun_minutes}
              onChange={(e) => updateProtocol({ morning_sun_minutes: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-lg focus:border-orange-500 focus:outline-none text-gray-900 dark:text-white"
              placeholder="15-30 minutos"
            />
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-lg p-4">
            <h4 className="font-semibold text-sm mb-2 text-gray-900 dark:text-white">Protocolo Ideal:</h4>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <li>• Acordar com o sol (06:00 - 07:00)</li>
              <li>• 15-30 minutos de exposição solar direta</li>
              <li>• Água gelada ou banho frio (2-3 minutos)</li>
              <li>• Respiração profunda (5 minutos)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Microtreino */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Dumbbell className="w-6 h-6 text-orange-600" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Microtreino de Força</h3>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0f0f0f] rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={dailyProtocol.workout_completed}
              onChange={(e) => updateProtocol({ workout_completed: e.target.checked })}
              className="w-5 h-5 text-orange-600 rounded"
            />
            <span className="text-gray-900 dark:text-white font-semibold">Treino Concluído</span>
          </label>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-lg p-4">
            <h4 className="font-semibold text-sm mb-2 text-gray-900 dark:text-white">Exercícios Compostos (15-20min):</h4>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <li>• Agachamento: 3x10</li>
              <li>• Flexão: 3x15</li>
              <li>• Levantamento terra: 3x8</li>
              <li>• Barra fixa: 3x máximo</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Rotina Noturna */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Moon className="w-6 h-6 text-yellow-600" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Rotina Noturna</h3>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0f0f0f] rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={dailyProtocol.evening_routine_completed}
              onChange={(e) => updateProtocol({ evening_routine_completed: e.target.checked })}
              className="w-5 h-5 text-yellow-600 rounded"
            />
            <span className="text-gray-900 dark:text-white font-semibold">Rotina Concluída</span>
          </label>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-lg p-4">
            <h4 className="font-semibold text-sm mb-2 text-gray-900 dark:text-white">Protocolo para Sono Profundo:</h4>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <li>• Sem telas 2h antes de dormir</li>
              <li>• Ambiente totalmente escuro</li>
              <li>• Temperatura 18-20°C</li>
              <li>• Leitura ou meditação (20min)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Métricas */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Métricas do Dia</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Qualidade do Sono (1-10)
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={dailyProtocol.sleep_quality || ''}
              onChange={(e) => updateProtocol({ sleep_quality: parseInt(e.target.value) || undefined })}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-lg focus:border-orange-500 focus:outline-none text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Nível de Energia (1-10)
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={dailyProtocol.energy_level || ''}
              onChange={(e) => updateProtocol({ energy_level: parseInt(e.target.value) || undefined })}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-lg focus:border-orange-500 focus:outline-none text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Nível de Foco (1-10)
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={dailyProtocol.focus_level || ''}
              onChange={(e) => updateProtocol({ focus_level: parseInt(e.target.value) || undefined })}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-lg focus:border-orange-500 focus:outline-none text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>
    </div>
  )

  // ============================================
  // RENDER PRINCIPAL
  // ============================================

  if (authLoading) {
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
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f0f0f]">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#191919] sticky top-0 z-40 backdrop-blur-sm bg-white/80 dark:bg-[#191919]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 
              className="text-2xl sm:text-3xl font-bold tracking-tight cursor-pointer"
              onClick={() => setCurrentView('dashboard')}
            >
              <span className="text-gray-900 dark:text-white">Primal</span>
              <span className="text-orange-600">Nutrition</span>
            </h1>

            <div className="flex items-center gap-3">
              {user ? (
                <div className="relative group">
                  <button className="p-2.5 bg-gray-100 dark:bg-[#1a1a1a] hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors">
                    <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#191919] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="p-3 border-b border-gray-200 dark:border-gray-800">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      onClick={() => signOut()}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-[#0f0f0f] transition-colors"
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
                    className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-orange-600 transition-colors"
                  >
                    Entrar
                  </Link>
                  <Link 
                    href="/signup"
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold text-sm transition-all active:scale-95"
                  >
                    Criar Conta
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
            <button
              onClick={() => setCurrentView("dashboard")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                currentView === "dashboard"
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
              }`}
            >
              <Target className="w-4 h-4" />
              Dashboard
            </button>
            <button
              onClick={() => setCurrentView("meal-plan")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                currentView === "meal-plan"
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
              }`}
            >
              <Beef className="w-4 h-4" />
              Cardápio
            </button>
            <button
              onClick={() => setCurrentView("protocols")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                currentView === "protocols"
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
              }`}
            >
              <Sun className="w-4 h-4" />
              Protocolos
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === "dashboard" && renderDashboard()}
        {currentView === "meal-plan" && renderMealPlan()}
        {currentView === "protocols" && renderProtocols()}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#191919] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            © 2024 Primal Nutrition Planner. Dieta ancestral para máxima performance.
          </div>
        </div>
      </footer>
    </div>
  )
}
