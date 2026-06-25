'use client'

import React, { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, Search, Trash2, Edit2, ChevronLeft, ChevronRight, Shield } from 'lucide-react'

type UserRole =
  | 'admin_master'
  | 'owner'
  | 'manager'
  | 'finance'
  | 'stock'
  | 'purchases'
  | 'hr'
  | 'operator'
  | 'viewer'

export function UserManagement() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [selectedRole, setSelectedRole] = useState<UserRole | 'all'>('all')
  const itemsPerPage = 10

  // Fetch all users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-all-users', search, selectedRole],
    queryFn: async () => {
      let query = supabase
        .from('users_profiles')
        .select('id, email, name, role, restaurant_id, created_at')

      if (search) {
        query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`)
      }

      if (selectedRole !== 'all') {
        query = query.eq('role', selectedRole)
      }

      const { data, error } = await query.order('created_at', { ascending: false })
      if (error) throw error
      return data || []
    },
  })

  // Pagination
  const paginatedUsers = useMemo(() => {
    const start = page * itemsPerPage
    return users.slice(start, start + itemsPerPage)
  }, [users, page])

  const totalPages = Math.ceil(users.length / itemsPerPage)

  // Update user role
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: UserRole }) => {
      const { error } = await supabase
        .from('users_profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Role atualizado!')
      queryClient.invalidateQueries({ queryKey: ['admin-all-users'] })
    },
    onError: () => {
      toast.error('Erro ao atualizar role')
    },
  })

  // Delete user
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from('users_profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Usuário deletado!')
      queryClient.invalidateQueries({ queryKey: ['admin-all-users'] })
    },
    onError: () => {
      toast.error('Erro ao deletar usuário')
    },
  })

  const roleOptions: UserRole[] = [
    'admin_master',
    'owner',
    'manager',
    'finance',
    'stock',
    'purchases',
    'hr',
    'operator',
    'viewer',
  ]

  const getRoleBadgeColor = (role: UserRole) => {
    const colors: Record<UserRole, string> = {
      admin_master: 'bg-red-500/20 text-red-400 border-red-500/30',
      owner: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      manager: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      finance: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      stock: 'bg-green-500/20 text-green-400 border-green-500/30',
      purchases: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      hr: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
      operator: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      viewer: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    }
    return colors[role] || colors.viewer
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-3 w-4 h-4 text-brand-gray" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="pl-10 bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
          />
        </div>

        <Select
          value={selectedRole}
          onValueChange={(value) => {
            setSelectedRole(value as UserRole | 'all')
            setPage(0)
          }}
        >
          <SelectTrigger className="w-[200px] bg-brand-black/50 border-brand-purple/20 text-brand-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Roles</SelectItem>
            {roleOptions.map((role) => (
              <SelectItem key={role} value={role}>
                {role.replace(/_/g, ' ').toUpperCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {users.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-brand-gray">Nenhum usuário encontrado</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-purple/10">
                <th className="text-left py-3 px-4 text-brand-gray font-semibold">Nome</th>
                <th className="text-left py-3 px-4 text-brand-gray font-semibold">Email</th>
                <th className="text-left py-3 px-4 text-brand-gray font-semibold">Role</th>
                <th className="text-left py-3 px-4 text-brand-gray font-semibold">Restaurante</th>
                <th className="text-left py-3 px-4 text-brand-gray font-semibold">Cadastro</th>
                <th className="text-center py-3 px-4 text-brand-gray font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((user: any) => (
                <tr
                  key={user.id}
                  className="border-b border-brand-purple/5 hover:bg-brand-purple/5"
                >
                  <td className="py-3 px-4 text-brand-white font-medium">{user.name}</td>
                  <td className="py-3 px-4 text-brand-gray text-xs">{user.email}</td>
                  <td className="py-3 px-4">
                    <Select
                      value={user.role}
                      onValueChange={(newRole) =>
                        updateRoleMutation.mutate({
                          userId: user.id,
                          newRole: newRole as UserRole,
                        })
                      }
                    >
                      <SelectTrigger
                        className={`border w-fit ${getRoleBadgeColor(user.role)}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role.replace(/_/g, ' ')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-3 px-4 text-brand-gray text-xs">{user.restaurant_id?.slice(0, 8)}</td>
                  <td className="py-3 px-4 text-brand-gray text-xs">
                    {new Date(user.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-brand-purple hover:text-brand-purple-light"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          deleteUserMutation.mutate(user.id)
                        }
                        disabled={deleteUserMutation.isPending}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-brand-purple/10">
          <p className="text-brand-gray text-sm">
            Página {page + 1} de {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              size="sm"
              variant="outline"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page === totalPages - 1}
              size="sm"
              variant="outline"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
