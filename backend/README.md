# CBMS Backend (essential ledger API)

## Request flow (money)

1. `POST /api/auth/login` → JWT  
2. `GET /api/accounts` → balances from MongoDB  
3. `POST /api/transfers/initiate` → create transfer + OTP (no balance change yet)  
4. `POST /api/transfers/confirm-otp`  
   - normal amount → **atomic debit/credit** on both accounts + ledger rows  
   - high-value → `PendingApproval` (no balance change)  
5. Manager `POST /api/transfers/:id/decide` `{ decision: "Approve" }` → posts ledger  

Same-bank and cross-bank use the same path (different `bankId` on accounts).

## Run

```bash
npm install
npm run seed
npm run dev
```

## Seeded logins

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@novabank.com` | `Admin@123` |
| Manager Horizon | `manager.horizon@novabank.com` | `HorizonTrust@123` |
| Manager Aether | `manager.aether@novabank.com` | `AetherCoop@123` |
| Customer Rahul | `rahul.sharma@novabank.com` | `Rahul@123` |
| Customer Anita | `anita.desai@novabank.com` | `Anita@123` |
