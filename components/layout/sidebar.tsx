'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  BookOpen,
  DollarSign,
  Box,
  ShoppingCart,
  Users,
  UserCheck,
  BarChart3,
  Zap,
  Settings,
  Menu,
  X,
  ChefHat,
  PieChart,
  Truck,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  isOpen: boolean
  onToggle: (open: boolean) => void
}

const menuItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Ficha Técnica',
    href: '/dashboard/recipes',
    icon: BookOpen,
  },
  {
    title: 'Precificação',
    href: '/dashboard/pricing',
    icon: DollarSign,
  },
  {
    title: 'Estoque',
    href: '/dashboard/inventory',
    icon: Box,
  },
  {
    title: 'Compras',
    href: '/dashboard/purchases',
    icon: ShoppingCart,
  },
  {
    title: 'Fornecedores',
    href: '/dashboard/suppliers',
    icon: Truck,
  },
  {
    title: 'Equipe',
    href: '/dashboard/team',
    icon: Users,
  },
  {
    title: 'Financeiro',
    href: '/dashboard/finance',
    icon: BarChart3,
  },
  {
    title: 'Relatórios',
    href: '/dashboard/reports',
    icon: PieChart,
  },
  {
    title: 'Assistente IA',
    href: '/dashboard/assistant',
    icon: Zap,
  },
  {
    title: 'Configurações',
    href: '/dashboard/settings',
    icon: Settings,
  },
]

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => onToggle(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full bg-gradient-to-b from-brand-black to-brand-dark border-r border-brand-purple/10 flex flex-col z-50 w-64 transition-transform duration-300 ease-in-out',
          !isOpen && '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-brand-purple/10">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-purple to-brand-purple-dark flex items-center justify-center">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-brand-white">Delivery</h1>
              <p className="text-xs text-brand-purple">Expert®</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onToggle(false)}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-brand-purple/20 text-brand-purple border border-brand-purple/30'
                    : 'text-brand-gray hover:text-brand-white hover:bg-brand-white/5'
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{item.title}</span>
                {isActive && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-brand-purple" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-brand-purple/10 space-y-3">
          <div className="px-4 py-3 rounded-lg bg-brand-purple/10 border border-brand-purple/20">
            <p className="text-xs text-brand-gray mb-1">Versão</p>
            <p className="text-sm font-semibold text-brand-white">1.0.0</p>
          </div>
        </div>
      </aside>

      {/* Toggle button (hidden on lg and up) */}
      <button
        onClick={() => onToggle(!isOpen)}
        className="fixed top-6 left-6 z-50 lg:hidden p-2 rounded-lg bg-brand-purple/20 text-brand-purple hover:bg-brand-purple/30 transition-colors"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
    </>
  )
}
