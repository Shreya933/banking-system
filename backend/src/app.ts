import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { healthRouter } from './routes/health.routes.js'
import { authRouter } from './routes/auth.routes.js'
import { accountsRouter } from './routes/accounts.routes.js'
import { transfersRouter } from './routes/transfers.routes.js'
import { kycRouter } from './routes/kyc.routes.js'
import { loansRouter } from './routes/loans.routes.js'
import { approvalsRouter } from './routes/approvals.routes.js'
import { dashboardRouter } from './routes/dashboard.routes.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)
  app.use(helmet())
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    }),
  )
  app.use(morgan(env.isProd ? 'combined' : 'dev'))
  app.use(express.json({ limit: '1mb' }))
  app.use(cookieParser())
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  )

  app.use('/api', healthRouter)
  app.use('/api/auth', authRouter)
  app.use('/api/accounts', accountsRouter)
  app.use('/api/transfers', transfersRouter)
  app.use('/api/kyc', kycRouter)
  app.use('/api/loans', loansRouter)
  app.use('/api/approvals', approvalsRouter)
  app.use('/api/dashboard', dashboardRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
