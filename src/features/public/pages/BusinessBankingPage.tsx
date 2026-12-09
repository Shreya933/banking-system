import { SimplePublicPage } from './SimplePublicPage'

export function BusinessBankingPage() {
  return (
    <SimplePublicPage
      title="Business Banking"
      subtitle="Operational banking capabilities for growing enterprises and merchants."
      points={[
        'Current accounts with multi-user operational oversight.',
        'Bulk payments and vendor settlement workflows.',
        'Working capital and business loan request tracking.',
        'Branch-level reporting for managers and administrators.',
      ]}
    />
  )
}
