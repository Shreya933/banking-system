import { useMemo, useState } from 'react'
import { AlertOctagon, AlertTriangle, Info, Shield } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { auditLogs } from '@/features/admin/data/moduleData'

const theme = MODULE_THEMES.security

function tone(severity: string) {
  if (severity === 'Critical') return 'danger' as const
  if (severity === 'Warning') return 'warning' as const
  return 'info' as const
}

export function SecurityAuditPage() {
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const rows = useMemo(
    () =>
      auditLogs.filter((log) => {
        const matchesSearch = `${log.id} ${log.actor} ${log.action}`.toLowerCase().includes(search.toLowerCase())
        const matchesSeverity = severity === 'All' || log.severity === severity
        return matchesSearch && matchesSeverity
      }),
    [search, severity],
  )

  const selected = auditLogs.find((l) => l.id === selectedId)
  const critical = auditLogs.filter((l) => l.severity === 'Critical').length
  const warning = auditLogs.filter((l) => l.severity === 'Warning').length
  const info = auditLogs.length - critical - warning

  return (
    <div>
      <PageHeader
        title="Security & Audit"
        subtitle="Login activity, audit logs and suspicious event indicators."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Audit Events', value: auditLogs.length, hint: 'Logged', tone: 'slate', icon: <Shield className="h-5 w-5" /> },
          { label: 'Critical', value: critical, hint: 'Immediate attention', tone: 'rose', icon: <AlertOctagon className="h-5 w-5" /> },
          { label: 'Warnings', value: warning, hint: 'Review soon', tone: 'amber', icon: <AlertTriangle className="h-5 w-5" /> },
          { label: 'Informational', value: info, hint: 'Routine activity', tone: 'blue', icon: <Info className="h-5 w-5" /> },
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-[1.6fr_0.7fr]">
        <ModuleCard>
          <ModuleToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search audit logs"
            filters={
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 text-sm"
              >
                <option>All</option>
                <option>Critical</option>
                <option>Warning</option>
                <option>Info</option>
              </select>
            }
          />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Log ID', render: (row) => row.id },
              { key: 'actor', header: 'Actor', render: (row) => row.actor },
              { key: 'action', header: 'Action', render: (row) => row.action },
              { key: 'ip', header: 'IP / Source', render: (row) => row.ip },
              { key: 'time', header: 'Timestamp', render: (row) => row.time },
              {
                key: 'severity',
                header: 'Severity',
                render: (row) => <StatusBadge label={row.severity} tone={tone(row.severity)} />,
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Event Details"
          emptyText="Select a log entry to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
        >
          {selected ? (
            <>
              <DetailRow label="Log ID" value={selected.id} />
              <DetailRow label="Actor" value={selected.actor} />
              <DetailRow label="Action" value={selected.action} />
              <DetailRow label="IP / Source" value={selected.ip} />
              <DetailRow label="Timestamp" value={selected.time} />
              {selected.bankId ? <DetailRow label="Bank ID" value={selected.bankId} /> : null}
              <DetailRow label="Severity" value={<StatusBadge label={selected.severity} tone={tone(selected.severity)} />} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
