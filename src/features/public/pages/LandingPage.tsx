import { useState } from 'react'
import { AccessSection } from '@/features/public/components/landing/AccessSection'
import { FeaturesSection } from '@/features/public/components/landing/FeaturesSection'
import { HeroSection } from '@/features/public/components/landing/HeroSection'
import { HighlightWalletBand } from '@/features/public/components/landing/HighlightWalletBand'
import { PartnerStrip } from '@/features/public/components/landing/PartnerStrip'
import {
  HERO_CAPABILITIES,
  type CapabilityTag,
  type FeatureFilter,
} from '@/features/public/data/landingData'

export function LandingPage() {
  const [selectedCapabilityId, setSelectedCapabilityId] = useState(HERO_CAPABILITIES[0].id)
  const [featureFilter, setFeatureFilter] = useState<FeatureFilter>('all')
  const [highlightedFeatureId, setHighlightedFeatureId] = useState<string | null>(null)

  const handleSelectCapability = (cap: CapabilityTag) => {
    setSelectedCapabilityId(cap.id)
    setFeatureFilter(cap.category === 'all' ? 'all' : cap.category)
    setHighlightedFeatureId(cap.highlightFeatureId)
  }

  return (
    <div className="flex min-h-full flex-col bg-light-surface text-light-on-surface">
      <HeroSection
        selectedCapabilityId={selectedCapabilityId}
        onSelectCapability={handleSelectCapability}
      />

      <PartnerStrip />

      <FeaturesSection
        activeFilter={featureFilter}
        onChangeFilter={(filter) => {
          setFeatureFilter(filter)
          setHighlightedFeatureId(null)
        }}
        highlightedFeatureId={highlightedFeatureId}
        onSelectFeature={(id) => setHighlightedFeatureId((prev) => (prev === id ? null : id))}
      />

      <HighlightWalletBand />

      <AccessSection />
    </div>
  )
}
