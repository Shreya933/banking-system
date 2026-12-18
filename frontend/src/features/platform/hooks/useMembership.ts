import { useMemo } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { getBankBrand } from '@/features/platform/config/bankBrands'
import { resolvePlatformMembership } from '@/services/platformApi'

/** Resolves the authenticated user's bank, branch, and assigned branch manager. */
export function useMembership() {
  const { user } = useAuth()
  const { state, data } = usePlatform()

  return useMemo(() => {
    const source = user?.role === 'admin' ? state : data
    const resolved = resolvePlatformMembership(user, state)
    const bank =
      resolved.bank ??
      source.banks.find((b) => b.id === user?.bankId) ??
      state.banks.find((b) => b.id === user?.bankId)
    const branch =
      resolved.branch ??
      source.branches.find((b) => b.id === user?.branchId) ??
      state.branches.find((b) => b.id === user?.branchId)

    const managerUser =
      state.users.find(
        (u) =>
          u.role.toLowerCase().includes('manager') &&
          u.branchId === branch?.id &&
          u.status === 'Active',
      ) ??
      (branch?.managerUserId
        ? state.users.find((u) => u.id === branch.managerUserId)
        : undefined)

    const managerName = managerUser?.name ?? branch?.manager ?? 'Unassigned'
    const bankName = user?.bankName ?? bank?.name ?? 'Participating Bank'
    const branchName = user?.branchName ?? branch?.name ?? 'Branch'
    const brand = getBankBrand(bank?.id ?? user?.bankId, bankName)

    return {
      user,
      bank,
      branch,
      managerName,
      managerUser,
      brand,
      bankName,
      branchName,
      bankCode: user?.bankCode ?? bank?.code ?? '',
      branchCode: user?.branchCode ?? branch?.code ?? '',
    }
  }, [user, state, data])
}
