import { SimplePublicPage } from './SimplePublicPage'

export function ContactPage() {
  return (
    <SimplePublicPage
      title="Contact Us"
      subtitle="Reach the CBMS demonstration support desk for onboarding and product questions."
      points={[
        'Phone: 1800-120-6682',
        'Email: support@cbms.demo',
        'Hours: Monday to Saturday, 9:00 AM – 6:00 PM IST',
        'Address: CBMS Digital Campus, Bengaluru, India',
      ]}
    />
  )
}
