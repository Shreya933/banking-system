export const USER_ROLES = ['admin', 'manager', 'customer'] as const
export type UserRole = (typeof USER_ROLES)[number]
