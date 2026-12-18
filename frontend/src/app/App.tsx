import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from '@/features/auth/context/AuthContext'
import { PlatformProvider } from '@/features/platform/context/PlatformContext'
import { router } from '@/app/router'

export default function App() {
  return (
    <AuthProvider>
      <PlatformProvider>
        <RouterProvider router={router} />
      </PlatformProvider>
    </AuthProvider>
  )
}
