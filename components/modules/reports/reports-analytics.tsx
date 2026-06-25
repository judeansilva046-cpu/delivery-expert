'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, PieChart as PieChartIcon } from 'lucide-react'

interface ReportsAnalyticsProps {
  reportData: any
}

export function ReportsAnalytics({ reportData }: ReportsAnalyticsProps) {
  // Mock data for charts
  const revenueByDay = [
    { day: 'Seg', revenue: 1200, expense: 500 },
    { day: 'Ter', revenue: 1400, expense: 480 },
    { day: 'Qua', revenue: 1300, expense: 520 },
    { day: 'Qui', revenue: 1600, expense: 610 },
    { day: 'Sex', revenue: 1900, expense: 750 },
    { day: 'Sab', revenue: 2200, expense: 800 },
    { day: 'Dom', revenue: 1800, expense: 700 },
  ]

  const categoryDistribution = [
    { name: 'Matéria Prima', value: 45 },
    { name: 'Salários', value: 35 },
    { name: 'Aluguel', value: 15 },
    { name: 'Outros', value: 5 },
  ]

  const COLORS = ['#EF4444', '#F59E0B', '#3B82F6', '#10B981']

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Revenue vs Expense Chart */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-purple" />
            Receita vs Despesa
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="day" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#FFF' }} />
              <Legend />
              <Bar dataKey="revenue" fill="#10B981" name="Receita" />
              <Bar dataKey="expense" fill="#EF4444" name="Despesa" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Expense Distribution Chart */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-brand-purple" />
            Distribuição de Despesas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#FFF' }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Profit Trend */}
      <Card className="lg:col-span-2 bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white">Tendência de Lucro</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="day" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#FFF' }} />
              <Legend />
              <Line
                type="monotone"
                dataKey={(d) => d.revenue - d.expense}
                stroke="#7C5CFF"
                strokeWidth={2}
                name="Lucro"
                dot={{ fill: '#7C5CFF', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
