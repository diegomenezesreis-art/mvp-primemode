"use client"

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface AdvancedChartsProps {
  data: Array<{
    date: string
    focus: number
    energy: number
    sleep: number
    discipline: number
  }>
}

export function AdvancedCharts({ data }: AdvancedChartsProps) {
  return (
    <div className="space-y-8">
      {/* Gráfico de Linha - Tendências */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Tendências Semanais
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
            <XAxis 
              dataKey="date" 
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="focus" 
              stroke="#ea580c" 
              strokeWidth={2}
              name="Foco"
              dot={{ fill: '#ea580c', r: 4 }}
            />
            <Line 
              type="monotone" 
              dataKey="energy" 
              stroke="#ca8a04" 
              strokeWidth={2}
              name="Energia"
              dot={{ fill: '#ca8a04', r: 4 }}
            />
            <Line 
              type="monotone" 
              dataKey="discipline" 
              stroke="#f97316" 
              strokeWidth={2}
              name="Disciplina"
              dot={{ fill: '#f97316', r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Barras - Comparação */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Comparação Diária
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
            <XAxis 
              dataKey="date" 
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend />
            <Bar dataKey="focus" fill="#ea580c" name="Foco" radius={[8, 8, 0, 0]} />
            <Bar dataKey="energy" fill="#ca8a04" name="Energia" radius={[8, 8, 0, 0]} />
            <Bar dataKey="sleep" fill="#f97316" name="Sono (h)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="text-sm text-gray-500 mb-2">Média de Foco</div>
          <div className="text-3xl font-bold text-orange-600">
            {Math.round(data.reduce((acc, d) => acc + d.focus, 0) / data.length)}%
          </div>
        </div>
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="text-sm text-gray-500 mb-2">Média de Energia</div>
          <div className="text-3xl font-bold text-yellow-600">
            {Math.round(data.reduce((acc, d) => acc + d.energy, 0) / data.length)}%
          </div>
        </div>
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="text-sm text-gray-500 mb-2">Média de Sono</div>
          <div className="text-3xl font-bold text-orange-600">
            {(data.reduce((acc, d) => acc + d.sleep, 0) / data.length).toFixed(1)}h
          </div>
        </div>
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="text-sm text-gray-500 mb-2">Disciplina</div>
          <div className="text-3xl font-bold text-yellow-600">
            {Math.round(data.reduce((acc, d) => acc + d.discipline, 0) / data.length)}%
          </div>
        </div>
      </div>
    </div>
  )
}
