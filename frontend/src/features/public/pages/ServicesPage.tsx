import { SimplePublicPage } from './SimplePublicPage'

export function ServicesPage() {
  return (
    <SimplePublicPage
      title="Banking Services"
      subtitle="Explore the core banking products available through the CBMS digital experience."
      points={[
        'Savings and current accounts with transparent fee structures.',
        'Domestic fund transfers through UPI, IMPS, NEFT and RTGS channels.',
        'Personal, home, vehicle and business loan application tracking.',
        'Debit and credit card issuance with block/unblock controls.',
      ]}
    />
  )
}
