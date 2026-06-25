'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/supabase/provider'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Menu, LogOut, User, Settings } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter()
  const { user } = useAuth()
  const supabase = createClient()
  const { toast } = useToast()
  const [showMenu, setShowMenu] = React.useState(false)
  const [profile, setProfile] = React.useState<any>(null)

  React.useEffect(() => {
    if (user) {
      const loadProfile = async () => {
        const { data, error } = await supabase
          .from('users_profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error) {
          console.error('Error loading profile:', error)
          return
        }

        setProfile(data)
      }

      loadProfile()
    }
  }, [user, supabase])

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        toast({
          title: 'Erro',
          description: error.message,
          variant: 'destructive',
        })
        return
      }

      toast({
        title: 'Logout realizado',
        description: 'Você foi desconectado com sucesso',
      })

      router.push('/login')
    } catch (err) {
      console.error('Logout error:', err)
      toast({
        title: 'Erro',
        description: 'Falha ao fazer logout',
        variant: 'destructive',
      })
    }
  }

  if (!profile) {
    return (
      <div className="border-b border-brand-purple/10 bg-brand-black/50 backdrop-blur-sm h-16" />
    )
  }

  return (
    <header className="border-b border-brand-purple/10 bg-brand-black/50 backdrop-blur-sm h-16 flex items-center justify-between px-6">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 hover:bg-brand-purple/20 rounded-lg transition-colors hidden lg:inline-flex"
        >
          <Menu className="w-5 h-5 text-brand-gray" />
        </button>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* User info */}
        <div className="hidden sm:flex items-center gap-2 text-right">
          <div>
            <p className="text-sm font-medium text-brand-white">{profile.name}</p>
            <p className="text-xs text-brand-gray capitalize">{profile.role}</p>
          </div>
        </div>

        {/* Avatar & Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-purple to-brand-purple-dark flex items-center justify-center text-white font-semibold hover:shadow-lg transition-all"
          >
            {profile.name.charAt(0).toUpperCase()}
          </button>

          {/* Dropdown menu */}
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-lg bg-brand-black border border-brand-purple/20 shadow-2xl overflow-hidden z-50">
              <div className="p-4 border-b border-brand-purple/10">
                <p className="text-sm font-medium text-brand-white">{profile.name}</p>
                <p className="text-xs text-brand-gray">{profile.email}</p>
              </div>

              <div className="p-2 space-y-1">
                <button
                  onClick={() => {
                    router.push('/dashboard/settings')
                    setShowMenu(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-brand-gray hover:text-brand-white hover:bg-brand-purple/10 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Configurações
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
