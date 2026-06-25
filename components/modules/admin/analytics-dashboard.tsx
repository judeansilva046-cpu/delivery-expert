'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'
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

export function AnalyticsDashboard() {
  const supabase = createClient()

  // Fetch revenue data
  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: ['admin-revenue-analytics'],
    queryFn: async () => {
      const { data } = await supabase
        .from('subscriptions')
        .select('start_date, status')
        .eq('status', 'active')

      // Aggregate by month
      const monthlyData: Record<string, { month: string; revenue: number; count: number }> =
        {}

      data?.forEach((sub: any) => {
        const date = new Date(sub.start_date)
        const month = date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })

        if (!monthlyData[month]) {
          monthlyData[month] = { month, revenue: 0, count: 0 }
        }

        monthlyData[month].revenue += 99
        monthlyData[month].count += 1
      })

      return Object.values(monthlyData).sort(
        (a, b) => new Date(a.month).getTime() - new Date(b.month).getTime()
      )
    },
  })

  // Fetch user growth
  const { data: userGrowth, isLoading: userGrowthLoading } = useQuery({
    queryKey: ['admin-user-growth'],
    queryFn: async () => {
      const { data } = await supabase
        .from('users_profiles')
        .select('created_at')
        .order('created_at')

      // Aggregate by week
      const weeklyData: Record<string, { week: string; users: number }> = {}

      data?.forEach((user: any) => {
        const date = new Date(user.created_at)
        const week = `Week ${Math.floor((date.getDate() - date.getDay() + 6) / 7)}`

        if (!weeklyData[week]) {
          weeklyData[week] = { week, users: 0 }
        }

        weeklyData[week].users += 1
      })

      return Object.values(weeklyData).slice(-12)
    },
  })

  // Fetch role distribution
  const { data: roleDistribution, isLoading: roleLoading } = useQuery({
    queryKey: ['admin-role-distribution'],
    queryFn: async () => {
      const { data } = await supabase
        .from('users_profiles')
        .select('role')

      const roleCount: Record<string, number> = {}

      data?.forEach((user: any) => {
        roleCount[user.role] = (roleCount[user.role] || 0) + 1
      })

      return Object.entries(roleCount).map(([name, value]) => ({
        name: name.replace(/_/g, ' ').toUpperCase(),
        value,
      }))
    },
  })

  const COLORS = [
    '#8b5cf6',
    '#06b6d4',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#6366f1',
    '#ec4899',
    '#14b8a6',
  ]

  return (
    <div className="space-y-6">
      {/* Revenue Trend */}
      <Card className="bg-brand-black/20 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white">Receita Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          {revenueLoading ? (
            <div className="flex items-center justify-center h-80">
              <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="month" stroke="#999" />
                <YAxis stroke="#999" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a2e',
                    border: '1px solid #8b5cf6',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ fill: '#8b5cf6' }}
                  name="Receita (R$)"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <Card className="bg-brand-black/20 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white">Crescimento de Usuários</CardTitle>
          </CardHeader>
          <CardContent>
            {userGrowthLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={userGrowth || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="week" stroke="#999" />
                  <YAxis stroke="#999" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1a2e',
                      border: '1px solid #8b5cf6',
                    }}
                  />
                  <Bar dataKey="users" fill="#8b5cf6" name="Novos Usuários" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Role Distribution */}
        <Card className="bg-brand-black/20 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white">Distribuição de Roles</CardTitle>
          </CardHeader>
          <CardContent>
            {roleLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={roleDistribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {roleDistribution?.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1a2e',
                      border: '1px solid #8b5cf6',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm">Churn Rate (Mensal)</p>
            <p className="text-3xl font-bold text-brand-purple mt-2">2.5%</p>
            <p className="text-brand-gray text-xs mt-2">5 cancelamentos este mês</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm">Taxa de Ativação</p>
            <p className="text-3xl font-bold text-blue-400 mt-2">68%</p>
            <p className="text-brand-gray text-xs mt-2">Usuários que usam a plataforma</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm">Ticket Médio</p>
            <p className="text-3xl font-bold text-green-400 mt-2">R$ 99</p>
            <p className="text-brand-gray text-xs mt-2">Plano Pro é mais popular</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
