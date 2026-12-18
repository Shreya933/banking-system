import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { DataTable } from '@/features/admin/components/DataTable'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { addComplaintMessage, createComplaint } from '@/services/platformApi'

export function CustomerSupportPage() {
  const { user } = useAuth()
  const { data } = usePlatform()
  const items = data.complaints
  const txns = data.transactions.slice(0, 40)
  const [form, setForm] = useState({
    category: 'Payments',
    subject: '',
    description: '',
    linkedTransactionId: '',
    priority: 'Medium',
  })
  const [notice, setNotice] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? '')
  const [reply, setReply] = useState('')

  const selected = useMemo(
    () => items.find((c) => c.id === selectedId) ?? items[0],
    [items, selectedId],
  )

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Support"
        subtitle="Open tickets, link a transaction, and follow the thread until resolution."
      />
      <ModuleCard>
        <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Create Support Ticket</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            className="h-10 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 text-sm"
          >
            <option>Payments</option>
            <option>Cards</option>
            <option>Loans</option>
            <option>Account</option>
          </select>
          <select
            value={form.priority}
            onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
            className="h-10 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 text-sm"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <input
            value={form.subject}
            onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
            placeholder="Subject"
            className="h-10 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 text-sm sm:col-span-2"
          />
          <select
            value={form.linkedTransactionId}
            onChange={(e) => setForm((prev) => ({ ...prev, linkedTransactionId: e.target.value }))}
            className="h-10 rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 text-sm sm:col-span-2"
          >
            <option value="">No linked transaction</option>
            {txns.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} · {t.date} · {t.description ?? t.type}
              </option>
            ))}
          </select>
          <textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Describe your issue"
            rows={3}
            className="rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 text-sm sm:col-span-2"
          />
        </div>
        {notice ? <p className="mt-3 text-sm text-admin-on-surface-variant">{notice}</p> : null}
        <PrimaryActionButton
          className="mt-4"
          onClick={() => {
            if (!user || !form.subject.trim()) return
            const result = createComplaint(user, {
              subject: form.subject,
              category: form.category,
              description: form.description,
              priority: form.priority,
              linkedTransactionId: form.linkedTransactionId || undefined,
            })
            setNotice(result.message)
            if (result.success) {
              setForm({
                category: 'Payments',
                subject: '',
                description: '',
                linkedTransactionId: '',
                priority: 'Medium',
              })
              setSelectedId(result.data.id)
            }
          }}
        >
          Submit Ticket
        </PrimaryActionButton>
      </ModuleCard>

      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
        <ModuleCard className="min-w-0 overflow-hidden">
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Support History</h2>
          <DataTable
            rows={items}
            rowKey={(row) => row.id}
            selectedKey={selected?.id}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              {
                key: 'id',
                header: 'Ticket ID',
                className: 'whitespace-nowrap',
                render: (row) => row.id,
              },
              {
                key: 'category',
                header: 'Category',
                className: 'whitespace-nowrap',
                render: (row) => row.category,
              },
              {
                key: 'subject',
                header: 'Subject',
                className: 'min-w-[10rem] w-full',
                render: (row) => <span className="line-clamp-2">{row.subject}</span>,
              },
              {
                key: 'status',
                header: 'Status',
                className: 'whitespace-nowrap',
                render: (row) => (
                  <StatusBadge
                    label={row.status}
                    tone={row.status === 'Resolved' ? 'success' : 'warning'}
                  />
                ),
              },
              {
                key: 'updated',
                header: 'Updated',
                className: 'whitespace-nowrap',
                render: (row) => row.updated,
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Ticket thread"
          hasSelection={Boolean(selected)}
          emptyText="No tickets yet."
          footer={
            selected ? (
              <>
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={2}
                  placeholder="Add a follow-up message"
                  className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2 text-sm outline-none focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20"
                />
                <PrimaryActionButton
                  className="w-full justify-center"
                  onClick={() => {
                    if (!user || !selected || !reply.trim()) return
                    const result = addComplaintMessage(user, selected.id, reply)
                    setNotice(result.message)
                    if (result.success) setReply('')
                  }}
                >
                  Send message
                </PrimaryActionButton>
              </>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Ticket" value={selected.id} />
              <DetailRow label="Status" value={selected.status} />
              <DetailRow label="Priority" value={selected.priority} />
              <DetailRow label="Linked txn" value={selected.linkedTransactionId ?? '—'} />
              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
                  Conversation
                </p>
                {(selected.messages ?? []).length === 0 ? (
                  <p className="rounded-xl bg-admin-surface-low px-3.5 py-2.5 text-sm text-admin-on-surface-variant">
                    {selected.description || 'No messages yet.'}
                  </p>
                ) : (
                  (selected.messages ?? []).map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-admin-outline-variant bg-admin-surface-low px-3 py-2 text-sm"
                    >
                      <p className="text-xs text-admin-on-surface-variant">
                        {msg.author} · {msg.role} · {msg.at}
                      </p>
                      <p className="mt-1 break-words text-admin-on-surface">{msg.body}</p>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
