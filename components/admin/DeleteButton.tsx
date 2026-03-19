'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  url: string
  redirectTo: string
  label?: string
  confirmMessage?: string
}

export default function DeleteButton({ url, redirectTo, label = '删除', confirmMessage = '确认删除？此操作不可撤销。' }: Props) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!window.confirm(confirmMessage)) return
    setLoading(true)
    const res = await fetch(url, { method: 'DELETE' })
    setLoading(false)
    if (res.ok) {
      router.push(redirectTo)
      router.refresh()
    } else {
      const data = await res.json()
      alert(data.error ?? '删除失败')
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="admin-btn admin-btn-sm admin-btn-danger"
    >
      {loading ? '…' : label}
    </button>
  )
}
