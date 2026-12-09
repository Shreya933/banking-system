# NovaBank — Centralized Banking Management System

Frontend prototype built with React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts and date-fns.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| System Administrator | `admin@novabank.com` | `Admin@123` |
| Branch Manager | `manager@novabank.com` | `Manager@123` |
| Customer | `customer@novabank.com` | `Customer@123` |

Authentication is mock-only for frontend demonstration.

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Application flow

Public landing → Login / Create Account → Role-based redirect → Dashboard

- Admin: `/admin/dashboard` (+ 14 module pages)
- Manager: `/manager/dashboard` (placeholder)
- Customer: `/customer/dashboard` (placeholder)
