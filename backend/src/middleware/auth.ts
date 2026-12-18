import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../utils/AppError.js'
import { verifyAccessToken, type AccessTokenPayload } from '../utils/tokens.js'
import type { UserRole } from '../types/roles.js'

export type AuthedRequest = Request & { auth?: AccessTokenPayload }

export function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined
  if (!token) {
    next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'))
    return
  }
  try {
    req.auth = verifyAccessToken(token)
    next()
  } catch {
    next(new AppError('Invalid or expired token.', 401, 'UNAUTHORIZED'))
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthedRequest, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'))
      return
    }
    if (!roles.includes(req.auth.role)) {
      next(new AppError('Insufficient permissions.', 403, 'FORBIDDEN'))
      return
    }
    next()
  }
}
