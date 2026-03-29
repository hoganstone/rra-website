export type Permission = 'edit' | 'view' | 'none'
export type Feature = 'contacts' | 'members' | 'articles' | 'pillars' | 'sdg' | 'impact' | 'action' | 'settings' | 'accounts'
export type RolePermissions = Record<Feature, Permission>
export type PermissionsConfig = Record<string, RolePermissions>

export const FEATURES: { key: Feature; label: string }[] = [
  { key: 'contacts', label: '聯絡表單' },
  { key: 'members',  label: '會員管理' },
  { key: 'articles', label: '文章管理' },
  { key: 'pillars',  label: '核心領域' },
  { key: 'sdg',      label: 'SDGs 設定' },
  { key: 'impact',   label: '實際成效' },
  { key: 'action',   label: '行動方案' },
  { key: 'settings', label: '系統設定' },
  { key: 'accounts', label: '帳號設定' },
]

export const DEFAULT_PERMISSIONS: PermissionsConfig = {
  admin: {
    contacts: 'edit', members: 'edit', articles: 'edit',
    pillars: 'edit', sdg: 'edit', impact: 'edit',
    action: 'edit', settings: 'edit', accounts: 'edit',
  },
  editor: {
    contacts: 'edit', members: 'view', articles: 'edit',
    pillars: 'edit', sdg: 'edit', impact: 'edit',
    action: 'edit', settings: 'view', accounts: 'none',
  },
  viewer: {
    contacts: 'view', members: 'view', articles: 'view',
    pillars: 'view', sdg: 'view', impact: 'view',
    action: 'view', settings: 'view', accounts: 'none',
  },
}

export const useAdminPermission = () => {
  const user = useSupabaseUser()
  const currentRole = computed<string>(() => (user.value?.user_metadata?.role as string) ?? 'admin')

  const { data: permissionsConfig } = useAsyncData<PermissionsConfig | null>(
    'role-permissions',
    () => $fetch('/api/admin/role-permissions'),
    { default: () => null }
  )

  const config = computed<PermissionsConfig>(() => permissionsConfig.value ?? DEFAULT_PERMISSIONS)

  function can(feature: Feature, action: Permission = 'edit'): boolean {
    const rolePerms = config.value[currentRole.value] ?? config.value.viewer
    const perm = rolePerms?.[feature] ?? 'none'
    if (action === 'view') return perm === 'edit' || perm === 'view'
    if (action === 'edit') return perm === 'edit'
    return false
  }

  function permFor(feature: Feature): Permission {
    const rolePerms = config.value[currentRole.value] ?? config.value.viewer
    return rolePerms?.[feature] ?? 'none'
  }

  return { currentRole, config, can, permFor }
}
