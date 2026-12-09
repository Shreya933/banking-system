import { SimplePublicPage } from './SimplePublicPage'

export function AboutPage() {
  return (
    <SimplePublicPage
      title="About CBMS"
      subtitle="The Centralized Banking Management System coordinates participating banks from one secure platform."
      points={[
        'CBMS is a frontend demonstration of a secure banking management platform.',
        'System administrators oversee all participating banks and platform-wide controls.',
        'Branch managers operate within their assigned bank and branch boundaries.',
        'Customers access only their own accounts, transfers, loans and support services.',
      ]}
    />
  )
}
