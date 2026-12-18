import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import type { UserRole } from '../types/roles.js'

export interface AccessTokenPayload {
  sub: string
  role: UserRole
  email: string
  bankId?: string
  branchId?: string
  customerId?: string
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  })
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.jwtSecret) as AccessTokenPayload
}
