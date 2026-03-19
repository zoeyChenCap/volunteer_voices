'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AddressSelects from './AddressSelects'

interface Option { id: number; name: string }

interface Props {
  types: Option[]
  provinces: Option[]
  business?: {
    id: number
    name: string
    type_id: number | null
    description: string | null
    province_id: number | null
    city_id: number | null
    district_id: number | null
    detail_address: string | null
  }
}

export default function BusinessForm({ types, provinces, business }: Props) {
  const router = useRouter()
  const isEdit = !!business

  const [name, setName] = useState(business?.name ?? '')
  const [typeId, setTypeId] = useState(business?.type_id?.toString() ?? '')
  const [description, setDescription] = useState(business?.description ?? '')
  const [detailAddress, setDetailAddress] = useState(business?.detail_address ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = e.currentTarget
    const formData = new FormData(form)

    const payload = {
      name,
      type_id: typeId ? Number(typeId) : null,
      description: description || null,
      province_id: formData.get('province_id') ? Number(formData.get('province_id')) : null,
      city_id: formData.get('city_id') ? Number(formData.get('city_id')) : null,
      district_id: formData.get('district_id') ? Number(formData.get('district_id')) : null,
      detail_address: detailAddress || null,
    }

    const url = isEdit ? `/api/admin/businesses/${business.id}` : '/api/admin/businesses'
    const method = isEdit ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    setLoading(false)

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? '操作失败')
      return
    }

    router.push('/admin/businesses')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="admin-alert admin-alert-danger">{error}</div>}

      <div className="admin-form-card">
        <h2>基本信息</h2>
        <div className="admin-form-group">
          <label className="admin-form-label required">店铺名称</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="admin-form-input"
            placeholder="请输入店铺名称"
            required
          />
        </div>
        <div className="admin-form-group">
          <label className="admin-form-label">业务类型</label>
          <select
            value={typeId}
            onChange={e => setTypeId(e.target.value)}
            className="admin-form-select"
          >
            <option value="">请选择类型</option>
            {types.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        <div className="admin-form-group">
          <label className="admin-form-label">店铺描述</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="admin-form-textarea"
            rows={4}
            placeholder="请输入店铺描述"
          />
        </div>
      </div>

      <div className="admin-form-card">
        <h2>地址信息</h2>
        <AddressSelects
          provinces={provinces}
          initialProvinceId={business?.province_id}
          initialCityId={business?.city_id}
          initialDistrictId={business?.district_id}
        />
        <div className="admin-form-group" style={{ marginTop: 16 }}>
          <label className="admin-form-label">详细地址</label>
          <input
            type="text"
            value={detailAddress}
            onChange={e => setDetailAddress(e.target.value)}
            className="admin-form-input"
            placeholder="街道、门牌号等"
          />
        </div>
      </div>

      <div className="admin-form-actions">
        <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
          {loading ? '保存中…' : isEdit ? '更新店铺' : '创建店铺'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="admin-btn admin-btn-secondary"
        >
          取消
        </button>
      </div>
    </form>
  )
}
