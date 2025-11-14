"use client"

import { useState, useEffect, useMemo } from "react"
import { 
  Flame, Droplets, Sun, Moon, Beef, Dumbbell, Brain, 
  Target, TrendingUp, Clock, Zap, Award, Shield, Swords,
  Play, Pause, RotateCcw, X, Check, User, ChevronDown,
  Calendar, Activity, Coffee, Menu, Bell, Settings, BarChart3,
  CheckCircle2, Circle, Plus, Minus, Info, ChevronRight, Apple,
  LogOut, MessageSquare, TrendingDown
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { AuthModal } from "@/components/AuthModal"
import { FeedbackModal } from "@/components/FeedbackModal"
import { NotificationCenter, useNotifications } from "@/components/NotificationCenter"
import { AdvancedCharts } from "@/components/AdvancedCharts"
import { toast, Toaster } from "sonner"
import { format, subDays } from "date-fns"

// ============================================
// TIPOS E INTERFACES
// ============================================

interface Metric {
  value: number
  label: string
  icon: React.ReactNode
  color: string
}

interface TabData {
  id: string
  name: string
  icon: React.ReactNode
}

interface FocusSession {
  id: string
  duration: number
  completed: boolean
  date: string
  type: "focus" | "break"
}

interface Goal {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

interface DailyStats {
  date: string
  focusMinutes: number
  sessionsCompleted: number
  procrastinationMinutes: number
}

interface BiohackingMetrics {
  sleep: number
  water: number
  sunExposure: number
  mealQuality: number
  energy: number
  focus: number
  discipline: number
  hydration: number
}

// ============================================
// ÍCONES SVG PRIMITIVOS CUSTOMIZADOS
// ============================================

const AxeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
    <path d="M12 2L12 22M8 6L16 6L18 10L16 14L8 14L6 10L8 6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="10" y="14" width="4" height="8" stroke="currentColor" strokeWidth="2" fill="currentColor"/>
  </svg>
)

const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
    <path d="M12 2L4 6V12C4 16 6 20 12 22C18 20 20 16 20 12V6L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2"/>
    <path d="M12 8V14M9 11H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)

const HelmetIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
    <path d="M4 14C4 9 7 5 12 5C17 5 20 9 20 14V18H4V14Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2"/>
    <rect x="6" y="10" width="3" height="4" stroke="currentColor" strokeWidth="2" fill="currentColor"/>
    <rect x="15" y="10" width="3" height="4" stroke="currentColor" strokeWidth="2" fill="currentColor"/>
    <path d="M4 18H20V20H4V18Z" stroke="currentColor" strokeWidth="2" fill="currentColor"/>
  </svg>
)

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function PrimeMode() {
  // Auth
  const { user, loading: authLoading, signOut } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const { addNotification } = useNotifications()

  // Estados de navegação
  const [currentTab, setCurrentTab] = useState<string>("insights")
  const [showPlansModal, setShowPlansModal] = useState(false)
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set())

  // Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isActive, setIsActive] = useState(false)
  const [sessionType, setSessionType] = useState<"focus" | "break">("focus")
  const [customMinutes, setCustomMinutes] = useState(25)

  // Goals State
  const [goals, setGoals] = useState<Goal[]>([])
  const [newGoal, setNewGoal] = useState("")

  // Sessions & Stats
  const [sessions, setSessions] = useState<FocusSession[]>([])
  const [dailyStats, setDailyStats] = useState<DailyStats | null>(null)
  const [streak, setStreak] = useState(0)

  // Biohacking Metrics
  const [metrics, setMetrics] = useState<BiohackingMetrics>({
    sleep: 7.5,
    water: 2.8,
    sunExposure: 25,
    mealQuality: 85,
    energy: 82,
    focus: 75,
    discipline: 88,
    hydration: 90
  })

  // Tabs disponíveis
  const tabs: TabData[] = [
    { id: "insights", name: "Insights", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "analytics", name: "Análise", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "sono", name: "Sono", icon: <Moon className="w-4 h-4" /> },
    { id: "produtividade", name: "Produtividade", icon: <Target className="w-4 h-4" /> },
    { id: "energia", name: "Energia", icon: <Zap className="w-4 h-4" /> },
    { id: "foco", name: "Foco", icon: <Brain className="w-4 h-4" /> },
    { id: "alimentacao", name: "Alimentação", icon: <Beef className="w-4 h-4" /> },
    { id: "rotina", name: "Rotina", icon: <Clock className="w-4 h-4" /> },
    { id: "hidratacao", name: "Hidratação", icon: <Droplets className="w-4 h-4" /> },
    { id: "sol", name: "Sol", icon: <Sun className="w-4 h-4" /> }
  ]

  // ============================================
  // SINCRONIZAÇÃO COM SUPABASE
  // ============================================

  // Carregar dados do usuário do Supabase
  useEffect(() => {
    if (user) {
      loadUserData()
    } else {
      loadLocalData()
    }
  }, [user])

  const loadUserData = async () => {
    if (!user) return

    try {
      // Carregar métricas
      const { data: metricsData } = await supabase
        .from('biohacking_metrics')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', format(new Date(), 'yyyy-MM-dd'))
        .single()

      if (metricsData) {
        setMetrics({
          sleep: metricsData.sleep,
          water: metricsData.water,
          sunExposure: metricsData.sun_exposure,
          mealQuality: metricsData.meal_quality,
          energy: metricsData.energy,
          focus: metricsData.focus,
          discipline: metricsData.discipline,
          hydration: metricsData.hydration,
        })
      }

      // Carregar sessões
      const { data: sessionsData } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (sessionsData) {
        setSessions(sessionsData.map(s => ({
          id: s.id,
          duration: s.duration,
          completed: s.completed,
          date: s.date,
          type: s.type,
        })))
      }

      // Carregar metas
      const { data: goalsData } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (goalsData) {
        setGoals(goalsData.map(g => ({
          id: g.id,
          title: g.title,
          completed: g.completed,
          createdAt: g.created_at,
        })))
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      toast.error('Erro ao carregar dados do servidor')
    }
  }

  const loadLocalData = () => {
    const savedGoals = localStorage.getItem("primemode_goals")
    const savedSessions = localStorage.getItem("primemode_sessions")
    const savedStreak = localStorage.getItem("primemode_streak")
    const savedMetrics = localStorage.getItem("primemode_metrics")
    
    if (savedGoals) setGoals(JSON.parse(savedGoals))
    if (savedSessions) setSessions(JSON.parse(savedSessions))
    if (savedStreak) setStreak(parseInt(savedStreak))
    if (savedMetrics) setMetrics(JSON.parse(savedMetrics))
  }

  // Salvar métricas no Supabase
  const saveMetrics = async (newMetrics: BiohackingMetrics) => {
    if (!user) {
      localStorage.setItem("primemode_metrics", JSON.stringify(newMetrics))
      return
    }

    try {
      const { error } = await supabase
        .from('biohacking_metrics')
        .upsert({
          user_id: user.id,
          date: format(new Date(), 'yyyy-MM-dd'),
          sleep: newMetrics.sleep,
          water: newMetrics.water,
          sun_exposure: newMetrics.sunExposure,
          meal_quality: newMetrics.mealQuality,
          energy: newMetrics.energy,
          focus: newMetrics.focus,
          discipline: newMetrics.discipline,
          hydration: newMetrics.hydration,
        })

      if (error) throw error
    } catch (error) {
      console.error('Erro ao salvar métricas:', error)
    }
  }

  // Salvar sessão no Supabase
  const saveSession = async (session: FocusSession) => {
    if (!user) {
      const updated = [...sessions, session]
      setSessions(updated)
      localStorage.setItem("primemode_sessions", JSON.stringify(updated))
      return
    }

    try {
      const { error } = await supabase
        .from('focus_sessions')
        .insert({
          user_id: user.id,
          duration: session.duration,
          completed: session.completed,
          date: session.date,
          type: session.type,
        })

      if (error) throw error
      
      setSessions([...sessions, session])
    } catch (error) {
      console.error('Erro ao salvar sessão:', error)
    }
  }

  // Salvar meta no Supabase
  const saveGoal = async (goal: Goal) => {
    if (!user) {
      const updated = [...goals, goal]
      setGoals(updated)
      localStorage.setItem("primemode_goals", JSON.stringify(updated))
      return
    }

    try {
      const { error } = await supabase
        .from('goals')
        .insert({
          user_id: user.id,
          title: goal.title,
          completed: goal.completed,
        })

      if (error) throw error
      
      setGoals([...goals, goal])
    } catch (error) {
      console.error('Erro ao salvar meta:', error)
    }
  }

  // Atualizar meta no Supabase
  const updateGoal = async (id: string, completed: boolean) => {
    if (!user) {
      const updated = goals.map(g => g.id === id ? { ...g, completed } : g)
      setGoals(updated)
      localStorage.setItem("primemode_goals", JSON.stringify(updated))
      return
    }

    try {
      const { error } = await supabase
        .from('goals')
        .update({ completed })
        .eq('id', id)

      if (error) throw error
      
      setGoals(goals.map(g => g.id === id ? { ...g, completed } : g))
    } catch (error) {
      console.error('Erro ao atualizar meta:', error)
    }
  }

  // Deletar meta no Supabase
  const deleteGoalFromDb = async (id: string) => {
    if (!user) {
      const updated = goals.filter(g => g.id !== id)
      setGoals(updated)
      localStorage.setItem("primemode_goals", JSON.stringify(updated))
      return
    }

    try {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id)

      if (error) throw error
      
      setGoals(goals.filter(g => g.id !== id))
    } catch (error) {
      console.error('Erro ao deletar meta:', error)
    }
  }

  // ============================================
  // LÓGICA DO TIMER E NOTIFICAÇÕES
  // ============================================

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleSessionComplete()
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, timeLeft])

  const handleSessionComplete = () => {
    const newSession: FocusSession = {
      id: Date.now().toString(),
      duration: customMinutes,
      completed: true,
      date: new Date().toISOString(),
      type: sessionType,
    }
    
    saveSession(newSession)
    setIsActive(false)
    
    // Notificação de conclusão
    addNotification({
      type: 'success',
      title: sessionType === 'focus' ? 'Sessão de Foco Concluída!' : 'Pausa Concluída!',
      message: `Você completou ${customMinutes} minutos de ${sessionType === 'focus' ? 'foco intenso' : 'descanso'}. Parabéns!`,
    })
    
    // Som de notificação (opcional)
    if (typeof Audio !== 'undefined') {
      const audio = new Audio('/notification.mp3')
      audio.play().catch(() => {})
    }
    
    if (sessionType === "focus") {
      setSessionType("break")
      setCustomMinutes(5)
      setTimeLeft(5 * 60)
      
      addNotification({
        type: 'info',
        title: 'Hora da Pausa',
        message: 'Descanse por 5 minutos antes da próxima sessão.',
      })
    } else {
      setSessionType("focus")
      setCustomMinutes(25)
      setTimeLeft(25 * 60)
      
      addNotification({
        type: 'info',
        title: 'Pronto para Focar',
        message: 'Pausa concluída. Hora de voltar ao trabalho!',
      })
    }
  }

  const toggleTimer = () => {
    setIsActive(!isActive)
    
    if (!isActive) {
      addNotification({
        type: 'info',
        title: 'Timer Iniciado',
        message: `Sessão de ${sessionType === 'focus' ? 'foco' : 'pausa'} de ${customMinutes} minutos iniciada.`,
      })
    }
  }

  const resetTimer = () => {
    setIsActive(false)
    setTimeLeft(customMinutes * 60)
  }

  const setTimerDuration = (minutes: number) => {
    setCustomMinutes(minutes)
    setTimeLeft(minutes * 60)
    setIsActive(false)
    setSessionType("focus")
  }

  const addGoal = () => {
    if (newGoal.trim()) {
      const goal: Goal = {
        id: Date.now().toString(),
        title: newGoal,
        completed: false,
        createdAt: new Date().toISOString(),
      }
      saveGoal(goal)
      setNewGoal("")
      
      toast.success('Meta adicionada com sucesso!')
    }
  }

  const toggleGoal = (id: string) => {
    const goal = goals.find(g => g.id === id)
    if (goal) {
      updateGoal(id, !goal.completed)
      
      if (!goal.completed) {
        addNotification({
          type: 'success',
          title: 'Meta Concluída!',
          message: `Você completou: ${goal.title}`,
        })
      }
    }
  }

  const deleteGoal = (id: string) => {
    deleteGoalFromDb(id)
  }

  const calculateDailyStats = () => {
    const today = new Date().toDateString()
    const todaySessions = sessions.filter(
      s => new Date(s.date).toDateString() === today
    )

    const focusMinutes = todaySessions
      .filter(s => s.type === "focus" && s.completed)
      .reduce((acc, s) => acc + s.duration, 0)

    const stats: DailyStats = {
      date: today,
      focusMinutes,
      sessionsCompleted: todaySessions.filter(s => s.completed).length,
      procrastinationMinutes: Math.max(0, (16 * 60) - focusMinutes),
    }

    setDailyStats(stats)
  }

  const calculateStreak = () => {
    if (sessions.length === 0) {
      setStreak(0)
      return
    }

    let currentStreak = 0
    let currentDate = new Date()
    currentDate.setHours(0, 0, 0, 0)

    while (true) {
      const dateStr = currentDate.toDateString()
      const hasSessions = sessions.some(
        s => new Date(s.date).toDateString() === dateStr && s.type === "focus" && s.completed
      )

      if (hasSessions) {
        currentStreak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    setStreak(currentStreak)
    localStorage.setItem("primemode_streak", currentStreak.toString())
  }

  useEffect(() => {
    calculateDailyStats()
    calculateStreak()
  }, [sessions])

  useEffect(() => {
    saveMetrics(metrics)
  }, [metrics])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const toggleCardExpansion = (cardId: string) => {
    const newExpanded = new Set(expandedCards)
    if (newExpanded.has(cardId)) {
      newExpanded.delete(cardId)
    } else {
      newExpanded.add(cardId)
    }
    setExpandedCards(newExpanded)
  }

  const completedGoals = goals.filter(g => g.completed).length
  const totalGoals = goals.length
  const productivityScore = dailyStats ? Math.min(100, Math.round((dailyStats.focusMinutes / 240) * 100)) : 0

  // Dados para gráficos avançados
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i)
      const dateStr = format(date, 'dd/MM')
      
      return {
        date: dateStr,
        focus: Math.round(70 + Math.random() * 30),
        energy: Math.round(65 + Math.random() * 35),
        sleep: Math.round(6 + Math.random() * 2),
        discipline: Math.round(75 + Math.random() * 25),
      }
    })
    
    return last7Days
  }, [])

  // ============================================
  // MODAL DE PLANOS
  // ============================================

  const PlansModal = () => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white dark:bg-[#191919] rounded-2xl max-w-7xl w-full my-8 shadow-2xl border border-gray-200 dark:border-gray-800">
        <div className="sticky top-0 bg-white dark:bg-[#191919] border-b border-gray-200 dark:border-gray-800 p-6 flex items-center justify-between z-10 rounded-t-2xl">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Escolha seu plano</h2>
          <button 
            onClick={() => setShowPlansModal(false)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-8">
          {/* Cards dos Planos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* BRUTO */}
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 hover:border-orange-500 dark:hover:border-orange-500 transition-all p-8 group hover:shadow-xl">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 text-orange-600 group-hover:scale-110 transition-transform">
                  <AxeIcon />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-center mb-3 text-gray-900 dark:text-white">Bruto</h3>
              <p className="text-center text-gray-600 dark:text-gray-400 text-sm mb-6 leading-relaxed">
                "Comece. Corte o excesso. Entre em movimento."
              </p>
              <div className="text-center mb-8">
                <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">R$ 29</div>
                <div className="text-sm text-gray-500">/mês</div>
              </div>
              <button className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 px-6 rounded-lg font-semibold transition-all active:scale-95">
                Começar
              </button>
            </div>

            {/* GUERREIRO PRIME */}
            <div className="bg-gradient-to-br from-orange-600 to-red-700 rounded-xl p-8 relative overflow-hidden group hover:shadow-2xl transform hover:scale-105 transition-all">
              <div className="absolute top-4 right-4 bg-yellow-400 text-black px-4 py-1 text-xs font-bold uppercase rounded-full">
                Popular
              </div>
              <div className="flex justify-center mb-6 mt-4">
                <div className="w-16 h-16 text-white group-hover:scale-110 transition-transform">
                  <ShieldIcon />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-center mb-3 text-white">Guerreiro Prime</h3>
              <p className="text-center text-white/90 text-sm mb-6 leading-relaxed">
                "Domine seu corpo. Controle sua mente."
              </p>
              <div className="text-center mb-8">
                <div className="text-4xl font-bold text-white mb-2">R$ 79</div>
                <div className="text-sm text-white/80">/mês</div>
              </div>
              <button className="w-full bg-white text-orange-600 hover:bg-gray-100 py-3 px-6 rounded-lg font-semibold transition-all active:scale-95">
                Evoluir
              </button>
            </div>

            {/* TITÃ ALFA */}
            <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border-2 border-yellow-600 hover:border-orange-600 transition-all p-8 group hover:shadow-xl">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 text-yellow-600 group-hover:scale-110 transition-transform">
                  <HelmetIcon />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-center mb-3 text-gray-900 dark:text-white">Titã Alfa</h3>
              <p className="text-center text-gray-600 dark:text-gray-400 text-sm mb-6 leading-relaxed">
                "Para quem exige o topo. Nada menos."
              </p>
              <div className="text-center mb-8">
                <div className="text-4xl font-bold text-yellow-600 mb-2">R$ 149</div>
                <div className="text-sm text-gray-500">/mês</div>
              </div>
              <button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-3 px-6 rounded-lg font-semibold transition-all active:scale-95">
                Dominar
              </button>
            </div>
          </div>

          {/* Tabela Comparativa Estilo Apple */}
          <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0f0f0f]">
                    <th className="text-left p-6 font-semibold text-sm text-gray-700 dark:text-gray-300">Funcionalidade</th>
                    <th className="text-center p-6 font-semibold text-sm text-gray-700 dark:text-gray-300">Bruto</th>
                    <th className="text-center p-6 font-semibold text-sm text-orange-600 bg-orange-50 dark:bg-orange-950/20">Guerreiro Prime</th>
                    <th className="text-center p-6 font-semibold text-sm text-yellow-600">Titã Alfa</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feature: "Timer Pomodoro Avançado", bruto: true, guerreiro: true, tita: true },
                    { feature: "Dashboard Insights Completo", bruto: true, guerreiro: true, tita: true },
                    { feature: "Métricas de Biohacking", bruto: true, guerreiro: true, tita: true },
                    { feature: "Sincronização em Nuvem", bruto: false, guerreiro: true, tita: true },
                    { feature: "Notificações em Tempo Real", bruto: false, guerreiro: true, tita: true },
                    { feature: "Relatórios Semanais", bruto: false, guerreiro: true, tita: true },
                    { feature: "Gráficos Avançados", bruto: false, guerreiro: true, tita: true },
                    { feature: "Planos de Alimentação Primitiva", bruto: false, guerreiro: true, tita: true },
                    { feature: "Conteúdos Educativos Premium", bruto: false, guerreiro: false, tita: true },
                    { feature: "IA Mentor Personalizada", bruto: false, guerreiro: false, tita: true },
                    { feature: "Comunidade Exclusiva", bruto: false, guerreiro: true, tita: true },
                    { feature: "Suporte Prioritário 24/7", bruto: false, guerreiro: false, tita: true },
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-[#0f0f0f] transition-colors">
                      <td className="p-6 text-sm text-gray-700 dark:text-gray-300">{row.feature}</td>
                      <td className="text-center p-6">
                        {row.bruto ? (
                          <Check className="w-5 h-5 text-orange-600 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 dark:text-gray-700 mx-auto" />
                        )}
                      </td>
                      <td className="text-center p-6 bg-orange-50 dark:bg-orange-950/10">
                        {row.guerreiro ? (
                          <Check className="w-5 h-5 text-orange-600 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 dark:text-gray-700 mx-auto" />
                        )}
                      </td>
                      <td className="text-center p-6">
                        {row.tita ? (
                          <Check className="w-5 h-5 text-yellow-600 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 dark:text-gray-700 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  // ============================================
  // RENDERIZAÇÃO DE ABAS
  // ============================================

  const renderInsights = () => (
    <div className="space-y-6">
      {/* Cards Principais em Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card Sono */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 hover:border-orange-500 dark:hover:border-orange-500 transition-all p-6 group cursor-pointer hover:shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg group-hover:scale-110 transition-transform">
              <Moon className="w-5 h-5 text-orange-600" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-600 transition-colors" />
          </div>
          <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 mb-2 tracking-wide">Sono</h3>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{metrics.sleep}h</div>
          <p className="text-xs text-gray-500">Última noite</p>
        </div>

        {/* Card Foco */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 hover:border-yellow-500 dark:hover:border-yellow-500 transition-all p-6 group cursor-pointer hover:shadow-lg"
             onClick={() => setCurrentTab("foco")}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg group-hover:scale-110 transition-transform">
              <Brain className="w-5 h-5 text-yellow-600" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-600 transition-colors" />
          </div>
          <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 mb-2 tracking-wide">Foco</h3>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{metrics.focus}%</div>
          <p className="text-xs text-gray-500">{dailyStats?.sessionsCompleted || 0} sessões hoje</p>
        </div>

        {/* Card Energia */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 hover:border-orange-500 dark:hover:border-orange-500 transition-all p-6 group cursor-pointer hover:shadow-lg"
             onClick={() => setCurrentTab("energia")}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg group-hover:scale-110 transition-transform">
              <Zap className="w-5 h-5 text-orange-600" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-600 transition-colors" />
          </div>
          <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 mb-2 tracking-wide">Energia</h3>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{metrics.energy}%</div>
          <p className="text-xs text-gray-500">Nível atual</p>
        </div>

        {/* Card Disciplina */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 hover:border-yellow-500 dark:hover:border-yellow-500 transition-all p-6 group cursor-pointer hover:shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg group-hover:scale-110 transition-transform">
              <Target className="w-5 h-5 text-yellow-600" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-600 transition-colors" />
          </div>
          <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 mb-2 tracking-wide">Disciplina</h3>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{metrics.discipline}%</div>
          <p className="text-xs text-gray-500">{streak} dias em sequência</p>
        </div>
      </div>

      {/* Seção Timer Rápido */}
      <div className="bg-gradient-to-br from-orange-600 to-red-700 rounded-2xl p-8 shadow-xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">Iniciar Sessão de Foco</h3>
            <p className="text-white/80">Concentração máxima. Resultados reais.</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setTimerDuration(25)
                setCurrentTab("foco")
              }}
              className="bg-white text-orange-600 hover:bg-gray-100 py-3 px-6 rounded-lg font-semibold transition-all active:scale-95"
            >
              25 min
            </button>
            <button
              onClick={() => {
                setTimerDuration(50)
                setCurrentTab("foco")
              }}
              className="bg-white/10 hover:bg-white/20 text-white py-3 px-6 rounded-lg font-semibold transition-all active:scale-95 backdrop-blur-sm"
            >
              50 min
            </button>
            <button
              onClick={() => {
                setTimerDuration(90)
                setCurrentTab("foco")
              }}
              className="bg-white/10 hover:bg-white/20 text-white py-3 px-6 rounded-lg font-semibold transition-all active:scale-95 backdrop-blur-sm"
            >
              90 min
            </button>
          </div>
        </div>
      </div>

      {/* Metas e Progresso */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Metas do Dia */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-600" />
              Metas do Dia
            </h3>
            <span className="text-sm text-gray-500">{completedGoals}/{totalGoals}</span>
          </div>
          <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {goals.slice(0, 8).map((goal) => (
              <div 
                key={goal.id}
                className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0f0f0f] rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
              >
                <button
                  onClick={() => toggleGoal(goal.id)}
                  className="flex-shrink-0"
                >
                  {goal.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-orange-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                <span className={`flex-1 text-sm ${goal.completed ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}>
                  {goal.title}
                </span>
                <button
                  onClick={() => deleteGoal(goal.id)}
                  className="flex-shrink-0 p-1 hover:bg-gray-200 dark:hover:bg-gray-800 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addGoal()}
              placeholder="Nova meta..."
              className="flex-1 bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-lg px-4 py-2 text-sm focus:border-orange-500 focus:outline-none text-gray-900 dark:text-white placeholder-gray-400"
            />
            <button
              onClick={addGoal}
              className="bg-orange-600 hover:bg-orange-700 px-4 py-2 rounded-lg font-semibold transition-all active:scale-95"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Progresso Semanal */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-yellow-600" />
            Progresso Semanal
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Foco', value: metrics.focus, color: 'bg-orange-600' },
              { label: 'Energia', value: metrics.energy, color: 'bg-yellow-600' },
              { label: 'Disciplina', value: metrics.discipline, color: 'bg-orange-600' },
              { label: 'Alimentação', value: metrics.mealQuality, color: 'bg-yellow-600' }
            ].map((metric) => (
              <div key={metric.label}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-700 dark:text-gray-300">{metric.label}</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">{metric.value}%</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${metric.color} transition-all duration-500 rounded-full`}
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-xl">
            <TrendingUp className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Análise Avançada</h2>
            <p className="text-gray-500">Visualize suas tendências e insights</p>
          </div>
        </div>
      </div>

      <AdvancedCharts data={chartData} />
    </div>
  )

  const renderSono = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-xl">
            <Moon className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sono</h2>
            <p className="text-gray-500">Recuperação e regeneração</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6 text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">{metrics.sleep}h</div>
            <div className="text-sm text-gray-500 uppercase tracking-wide">Última Noite</div>
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6 text-center">
            <div className="text-4xl font-bold text-yellow-600 mb-2">7.8h</div>
            <div className="text-sm text-gray-500 uppercase tracking-wide">Média Semanal</div>
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6 text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">92%</div>
            <div className="text-sm text-gray-500 uppercase tracking-wide">Qualidade</div>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
            Horas de sono (0-12h)
          </label>
          <input
            type="range"
            min="0"
            max="12"
            step="0.5"
            value={metrics.sleep}
            onChange={(e) => setMetrics({...metrics, sleep: parseFloat(e.target.value)})}
            className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
          />
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6">
          <h3 className="text-sm font-semibold uppercase mb-4 text-gray-500 tracking-wide">Dicas Primitivas</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Durma em ambiente totalmente escuro</span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Evite telas 2h antes de dormir</span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Temperatura ambiente entre 18-20°C</span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Exponha-se ao sol pela manhã</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )

  const renderProdutividade = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-xl">
            <Target className="w-8 h-8 text-yellow-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Produtividade</h2>
            <p className="text-gray-500">Execução e resultados</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-yellow-600 mb-2">{dailyStats?.focusMinutes || 0}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">Minutos Hoje</div>
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">{dailyStats?.sessionsCompleted || 0}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">Sessões</div>
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-yellow-600 mb-2">{streak}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">Dias Streak</div>
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">{productivityScore}%</div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">Score</div>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6">
          <h3 className="text-sm font-semibold uppercase mb-4 text-gray-500 tracking-wide">Últimas Sessões</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {sessions.slice(-8).reverse().map((session) => (
              <div 
                key={session.id}
                className="flex items-center justify-between p-3 bg-white dark:bg-[#1a1a1a] rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {session.type === "focus" ? (
                    <Brain className="w-5 h-5 text-orange-600" />
                  ) : (
                    <Coffee className="w-5 h-5 text-yellow-600" />
                  )}
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {session.type === "focus" ? "Sessão de Foco" : "Pausa"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(session.date).toLocaleString('pt-BR', { 
                        day: '2-digit', 
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
                <div className="text-lg font-bold text-orange-600">{session.duration}m</div>
              </div>
            ))}
            {sessions.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Nenhuma sessão registrada ainda
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const renderEnergia = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-xl">
            <Zap className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Energia</h2>
            <p className="text-gray-500">Vitalidade e força</p>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-8 mb-6 text-center">
          <div className="text-6xl font-bold text-orange-600 mb-4">{metrics.energy}%</div>
          <div className="text-sm text-gray-500 uppercase tracking-wide">Nível de Energia Atual</div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
            Ajustar nível (0-100%)
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={metrics.energy}
            onChange={(e) => setMetrics({...metrics, energy: parseInt(e.target.value)})}
            className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-4 text-center">
            <Moon className="w-6 h-6 mx-auto mb-2 text-orange-600" />
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{metrics.sleep}h</div>
            <div className="text-xs text-gray-500">Sono</div>
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-4 text-center">
            <Droplets className="w-6 h-6 mx-auto mb-2 text-orange-600" />
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{metrics.water}L</div>
            <div className="text-xs text-gray-500">Água</div>
          </div>
          <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-4 text-center">
            <Sun className="w-6 h-6 mx-auto mb-2 text-yellow-600" />
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{metrics.sunExposure}m</div>
            <div className="text-xs text-gray-500">Sol</div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderFoco = () => (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {sessionType === "focus" ? "Modo Foco" : "Pausa"}
          </h2>
          <p className="text-gray-500">
            {sessionType === "focus" ? "Concentração máxima" : "Descanse e recarregue"}
          </p>
        </div>

        <div className="text-center mb-8">
          <div className="text-8xl md:text-9xl font-bold mb-4 text-orange-600">{formatTime(timeLeft)}</div>
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-orange-600 animate-pulse' : 'bg-gray-400'}`} />
            <span className="text-sm text-gray-500 uppercase tracking-wide">
              {isActive ? "Em andamento" : "Pausado"}
            </span>
          </div>
        </div>

        <div className="flex gap-4 mb-8">
          <button
            onClick={toggleTimer}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-4 px-6 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            {isActive ? "Pausar" : "Iniciar"}
          </button>
          <button
            onClick={resetTimer}
            className="bg-gray-100 dark:bg-[#0f0f0f] hover:bg-gray-200 dark:hover:bg-gray-900 text-gray-700 dark:text-gray-300 py-4 px-6 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <RotateCcw className="w-6 h-6" />
            Resetar
          </button>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
          <h3 className="text-sm font-semibold uppercase mb-4 text-gray-500 tracking-wide">Durações Rápidas</h3>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setTimerDuration(25)}
              className={`py-3 px-4 rounded-lg font-semibold text-sm transition-all active:scale-95 ${
                customMinutes === 25 && sessionType === "focus"
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 dark:bg-[#0f0f0f] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-900'
              }`}
            >
              25 min
            </button>
            <button
              onClick={() => setTimerDuration(50)}
              className={`py-3 px-4 rounded-lg font-semibold text-sm transition-all active:scale-95 ${
                customMinutes === 50 && sessionType === "focus"
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 dark:bg-[#0f0f0f] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-900'
              }`}
            >
              50 min
            </button>
            <button
              onClick={() => setTimerDuration(90)}
              className={`py-3 px-4 rounded-lg font-semibold text-sm transition-all active:scale-95 ${
                customMinutes === 90 && sessionType === "focus"
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 dark:bg-[#0f0f0f] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-900'
              }`}
            >
              90 min
            </button>
          </div>
        </div>
      </div>

      {/* Estatísticas da Sessão */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-1">{dailyStats?.sessionsCompleted || 0}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">Sessões Hoje</div>
        </div>
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
          <div className="text-3xl font-bold text-yellow-600 mb-1">{dailyStats?.focusMinutes || 0}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">Minutos Foco</div>
        </div>
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-1">{streak}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">Dias Streak</div>
        </div>
      </div>
    </div>
  )

  const renderAlimentacao = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-xl">
            <Beef className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Alimentação Primitiva</h2>
            <p className="text-gray-500">Nutrição ancestral</p>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-8 mb-6 text-center">
          <div className="text-6xl font-bold text-orange-600 mb-4">{metrics.mealQuality}%</div>
          <div className="text-sm text-gray-500 uppercase tracking-wide">Qualidade da Dieta</div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
            Ajustar qualidade (0-100%)
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={metrics.mealQuality}
            onChange={(e) => setMetrics({...metrics, mealQuality: parseInt(e.target.value)})}
            className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
          />
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6">
          <h3 className="text-sm font-semibold uppercase mb-4 text-gray-500 tracking-wide">Princípios Primitivos</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm mb-1 text-gray-900 dark:text-white">Carne Vermelha</div>
                <div className="text-xs text-gray-500">Proteína de alta qualidade</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm mb-1 text-gray-900 dark:text-white">Ovos Inteiros</div>
                <div className="text-xs text-gray-500">Nutrientes completos</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm mb-1 text-gray-900 dark:text-white">Gorduras Boas</div>
                <div className="text-xs text-gray-500">Abacate, azeite, manteiga</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm mb-1 text-gray-900 dark:text-white">Frutas Naturais</div>
                <div className="text-xs text-gray-500">Carboidratos limpos</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderRotina = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-xl">
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Rotina</h2>
            <p className="text-gray-500">Estrutura e consistência</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { time: "06:00", activity: "Acordar + Exposição Solar", icon: <Sun className="w-5 h-5" />, color: "text-yellow-600" },
            { time: "06:30", activity: "Hidratação (500ml água)", icon: <Droplets className="w-5 h-5" />, color: "text-orange-600" },
            { time: "07:00", activity: "Café da manhã primitivo", icon: <Beef className="w-5 h-5" />, color: "text-orange-600" },
            { time: "08:00", activity: "Sessão de foco (90min)", icon: <Brain className="w-5 h-5" />, color: "text-yellow-600" },
            { time: "12:00", activity: "Almoço + Pausa", icon: <Coffee className="w-5 h-5" />, color: "text-orange-600" },
            { time: "14:00", activity: "Sessão de foco (50min)", icon: <Target className="w-5 h-5" />, color: "text-yellow-600" },
            { time: "18:00", activity: "Treino físico", icon: <Dumbbell className="w-5 h-5" />, color: "text-orange-600" },
            { time: "22:00", activity: "Preparação para dormir", icon: <Moon className="w-5 h-5" />, color: "text-yellow-600" },
          ].map((item, i) => (
            <div key={i} className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-4 flex items-center gap-4 hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors">
              <div className="text-xl font-bold text-orange-600 w-20">{item.time}</div>
              <div className={`p-2 bg-white dark:bg-[#1a1a1a] rounded-lg ${item.color}`}>
                {item.icon}
              </div>
              <div className="flex-1 text-sm text-gray-700 dark:text-gray-300">{item.activity}</div>
              <button className="p-2 hover:bg-orange-100 dark:hover:bg-orange-950/20 rounded-lg transition-colors">
                <Check className="w-5 h-5 text-gray-400 hover:text-orange-600" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderHidratacao = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-xl">
            <Droplets className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Hidratação</h2>
            <p className="text-gray-500">Essencial para performance</p>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-8 mb-6 text-center">
          <div className="text-6xl font-bold text-orange-600 mb-4">{metrics.water}L</div>
          <div className="text-sm text-gray-500 uppercase tracking-wide">Água Hoje</div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
            Litros de água (0-5L)
          </label>
          <input
            type="range"
            min="0"
            max="5"
            step="0.1"
            value={metrics.water}
            onChange={(e) => setMetrics({...metrics, water: parseFloat(e.target.value)})}
            className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[0.25, 0.5, 0.75, 1].map((amount) => (
            <button
              key={amount}
              onClick={() => setMetrics({...metrics, water: Math.min(5, metrics.water + amount)})}
              className="bg-gray-100 dark:bg-[#0f0f0f] hover:bg-orange-600 hover:text-white text-gray-700 dark:text-gray-300 py-3 px-6 rounded-lg font-semibold transition-all active:scale-95"
            >
              +{amount}L
            </button>
          ))}
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6">
          <h3 className="text-sm font-semibold uppercase mb-4 text-gray-500 tracking-wide">Meta Diária</h3>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-700 dark:text-gray-300">Progresso</span>
            <span className="text-sm font-semibold text-orange-600">{Math.round((metrics.water / 3) * 100)}%</span>
          </div>
          <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-orange-600 transition-all duration-500 rounded-full"
              style={{ width: `${Math.min(100, (metrics.water / 3) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )

  const renderSol = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-xl">
            <Sun className="w-8 h-8 text-yellow-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sol & Ritmo Circadiano</h2>
            <p className="text-gray-500">Sincronize com a natureza</p>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-8 mb-6 text-center">
          <div className="text-6xl font-bold text-yellow-600 mb-4">{metrics.sunExposure}min</div>
          <div className="text-sm text-gray-500 uppercase tracking-wide">Exposição Solar Hoje</div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
            Minutos de sol (0-60min)
          </label>
          <input
            type="range"
            min="0"
            max="60"
            step="5"
            value={metrics.sunExposure}
            onChange={(e) => setMetrics({...metrics, sunExposure: parseInt(e.target.value)})}
            className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-yellow-600"
          />
        </div>

        <div className="bg-gray-50 dark:bg-[#0f0f0f] rounded-xl p-6">
          <h3 className="text-sm font-semibold uppercase mb-4 text-gray-500 tracking-wide">Horários Ideais</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-white dark:bg-[#1a1a1a] rounded-lg">
              <div>
                <div className="font-semibold text-sm mb-1 text-gray-900 dark:text-white">Manhã (06:00 - 09:00)</div>
                <div className="text-xs text-gray-500">Luz azul para despertar</div>
              </div>
              <Sun className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-white dark:bg-[#1a1a1a] rounded-lg">
              <div>
                <div className="font-semibold text-sm mb-1 text-gray-900 dark:text-white">Tarde (16:00 - 18:00)</div>
                <div className="text-xs text-gray-500">Luz vermelha para relaxar</div>
              </div>
              <Sun className="w-6 h-6 text-orange-600" />
            </div>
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
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f0f0f] text-gray-900 dark:text-white">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#191919] sticky top-0 z-40 backdrop-blur-sm bg-white/80 dark:bg-[#191919]/80">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h1 
                className="text-2xl sm:text-3xl font-bold tracking-tight cursor-pointer"
                onClick={() => setCurrentTab('insights')}
              >
                <span className="text-gray-900 dark:text-white">Prime</span>
                <span className="text-orange-600">Mode</span>
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <NotificationCenter userId={user?.id} />
              
              <button 
                onClick={() => setShowFeedbackModal(true)}
                className="p-2.5 bg-gray-100 dark:bg-[#1a1a1a] hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <MessageSquare className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>

              <button 
                onClick={() => setShowPlansModal(true)}
                className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-600 to-red-700 hover:from-orange-700 hover:to-red-800 text-white rounded-lg font-semibold text-sm transition-all active:scale-95 shadow-lg shadow-orange-600/20"
              >
                <Shield className="w-4 h-4" />
                Ver Planos
              </button>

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
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="p-2.5 bg-gray-100 dark:bg-[#1a1a1a] hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
              )}
            </div>
          </div>

          {/* Tabs Navigation */}
          <nav className="flex items-center gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                  currentTab === tab.id
                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20'
                    : 'bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentTab === "insights" && renderInsights()}
        {currentTab === "analytics" && renderAnalytics()}
        {currentTab === "sono" && renderSono()}
        {currentTab === "produtividade" && renderProdutividade()}
        {currentTab === "energia" && renderEnergia()}
        {currentTab === "foco" && renderFoco()}
        {currentTab === "alimentacao" && renderAlimentacao()}
        {currentTab === "rotina" && renderRotina()}
        {currentTab === "hidratacao" && renderHidratacao()}
        {currentTab === "sol" && renderSol()}
      </main>

      {/* Modals */}
      {showPlansModal && <PlansModal />}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <FeedbackModal isOpen={showFeedbackModal} onClose={() => setShowFeedbackModal(false)} userId={user?.id} />

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#191919] mt-12">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-500">
              © 2024 PrimeMode. Performance masculina e biohacking.
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowPlansModal(true)}
                className="text-sm text-gray-500 hover:text-orange-600 transition-colors"
              >
                Ver Planos
              </button>
              <span className="text-gray-300 dark:text-gray-700">|</span>
              <button 
                onClick={() => setShowFeedbackModal(true)}
                className="text-sm text-gray-500 hover:text-orange-600 transition-colors"
              >
                Feedback
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
