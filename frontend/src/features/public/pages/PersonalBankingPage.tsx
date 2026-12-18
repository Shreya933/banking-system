import { SimplePublicPage } from './SimplePublicPage'

export function PersonalBankingPage() {
  return (
    <SimplePublicPage
      title="Personal Banking"
      subtitle="Everyday banking tools designed for individuals and families."
      points={[
        'Open a customer account online with guided registration.',
        'Track balances, transfers and card activity from a personal dashboard.',
        'Submit KYC documents and monitor verification status.',
        'Raise support tickets for delayed payments or service requests.',
      ]}
    />
  )
}
