'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

interface Option { id: number; name: string }

interface Props {
  types: Option[]
  provinces: Option[]
}

export default function BusinessFilters({ types, provinces }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [typeId, setTypeId] = useState(searchParams.get('type_id') ?? '')
  const [provinceId, setProvinceId] = useState(searchParams.get('province_id') ?? '')
  const [cityId, setCityId] = useState(searchParams.get('city_id') ?? '')
  const [recommended, setRecommended] = useState(searchParams.get('recommended') ?? '')
  const [sort, setSort] = useState(searchParams.get('sort') ?? '')
  const [cities, setCities] = useState<Option[]>([])
  const [cityDisabled, setCityDisabled] = useState(!searchParams.get('province_id'))
  const initialLoad = useRef(true)

  useEffect(() => {
    if (provinceId) {
      fetch(`/api/address/cities/${provinceId}`)
        .then((r) => r.json())
        .then((data: Option[]) => {
          setCities(data)
          setCityDisabled(false)
          if (initialLoad.current) {
            initialLoad.current = false
          } else {
            setCityId('')
          }
        })
        .catch(() => setCityDisabled(false))
    } else {
      setCities([])
      setCityDisabled(true)
      setCityId('')
    }
  }, [provinceId])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (typeId) params.set('type_id', typeId)
    if (provinceId) params.set('province_id', provinceId)
    if (cityId) params.set('city_id', cityId)
    if (recommended) params.set('recommended', recommended)
    if (sort) params.set('sort', sort)
    router.push(`/businesses?${params.toString()}`)
  }

  function handleReset() {
    setSearch('')
    setTypeId('')
    setProvinceId('')
    setCityId('')
    setRecommended('')
    setSort('')
    router.push('/businesses')
  }

  return (
    <div className="search-section">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-grid">
          <div className="search-group">
            <input
              type="text"
              placeholder="搜索店铺名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="search-group">
            <select value={typeId} onChange={(e) => setTypeId(e.target.value)} className="search-select">
              <option value="">选择类型</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="search-group">
            <select
              value={provinceId}
              onChange={(e) => setProvinceId(e.target.value)}
              className="search-select"
            >
              <option value="">选择省份</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="search-group">
            <select
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              disabled={cityDisabled}
              className="search-select"
            >
              <option value="">选择城市</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="search-group">
            <select value={recommended} onChange={(e) => setRecommended(e.target.value)} className="search-select">
              <option value="">全部</option>
              <option value="true">推荐店铺</option>
              <option value="false">不推荐店铺</option>
            </select>
          </div>

          <div className="search-group">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="search-select"
            >
              <option value="">排序：创建时间（新 → 旧）</option>
              <option value="created_asc">创建时间（旧 → 新）</option>
              <option value="last_comment_desc">最近评论时间（新 → 旧）</option>
              <option value="last_comment_asc">最近评论时间（旧 → 新）</option>
              <option value="rating_desc">评分从高到低</option>
              <option value="rating_asc">评分从低到高</option>
              <option value="yes_desc">推荐人数从多到少</option>
              <option value="no_desc">不推荐人数从多到少</option>
            </select>
          </div>
        </div>

        <div className="search-actions">
          <button type="submit" className="btn btn-primary">搜索</button>
          <button type="button" onClick={handleReset} className="btn btn-secondary">重置</button>
        </div>
      </form>
    </div>
  )
}
