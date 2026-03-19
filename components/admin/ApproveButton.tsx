'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  businessId: number
  businessName: string
}

export default function ApproveButton({ businessId, businessName }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)

  const updateStatus = async (status: 'approved' | 'rejected') => {
    if (status === 'rejected') {
      if (!confirm(`确认拒绝并删除「${businessName}」？此操作不可撤销。`)) return
    }
    setLoading(status === 'approved' ? 'approve' : 'reject')

    if (status === 'rejected') {
      // Reject = delete the business entirely
      await fetch(`/api/admin/businesses/${businessId}`, { method: 'DELETE' })
    } else {
      await fetch(`/api/admin/businesses/${businessId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
    }

    setLoading(null)
    router.refresh()
  }

  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <button
        onClick={() => updateStatus('approved')}
        disabled={loading !== null}
        className="admin-btn admin-btn-sm admin-btn-success"
      >
        {loading === 'approve' ? '处理中…' : '✓ 通过'}
      </button>
      <button
        onClick={() => updateStatus('rejected')}
        disabled={loading !== null}
        className="admin-btn admin-btn-sm admin-btn-danger"
      >
        {loading === 'reject' ? '处理中…' : '✕ 拒绝'}
      </button>
    </div>
  )
}
