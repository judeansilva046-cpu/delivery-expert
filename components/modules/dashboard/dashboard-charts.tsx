'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

interface DashboardChartsProps {
  restaurantId: string
}

const revenueData = [
  { day: 'Seg', revenue: 2400, expenses: 1200 },
  { day: 'Ter', revenue: 3200, expenses: 1500 },
  { day: 'Qua', revenue: 2800, expenses: 1300 },
  { day: 'Qui', revenue: 4200, expenses: 1800 },
  { day: 'Sex', revenue: 5200, expenses: 2200 },
  { day: 'Sab', revenue: 6400, expenses: 2500 },
  { day: 'Dom', revenue: 3800, expenses: 1600 },
]

const cmvData = [
  { name: 'CMV', value: 28 },
  { name: 'Lucro', value: 72 },
]

const COLORS = ['#7C5CFF', '#2ECC71']

export function DashboardCharts({ restaurantId }: DashboardChartsProps) {
  return (
    <>
      {/* Revenue Chart */}
      <Card className="border-brand-purple/10 bg-brand-black/30">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-brand-white">
            Receita vs Despesa
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="day" stroke="#999" />
              <YAxis stroke="#999" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111827',
                  border: '1px solid #7C5CFF',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="revenue" fill="#7C5CFF" name="Receita" />
              <Bar dataKey="expenses" fill="#EF4444" name="Despesa" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* CMV Distribution */}
      <Card className="border-brand-purple/10 bg-brand-black/30">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-brand-white">
            Distribuição CMV
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={cmvData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {cmvData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </>
  )
}
