'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

interface Option { id: number; name: string }

interface BusinessResult {
  id: number
  name: string
  types: { name: string } | { name: string }[] | null
  provinces: { name: string } | { name: string }[] | null
  cities: { name: string } | { name: string }[] | null
}

interface Props {
  types: Option[]
  provinces: Option[]
}

export default function FeedbackPageClient({ types, provinces }: Props) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<BusinessResult[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)

  // Address state
  const [provinceId, setProvinceId] = useState('')
  const [cityId, setCityId] = useState('')
  const [districtId, setDistrictId] = useState('')
  const [cities, setCities] = useState<Option[]>([])
  const [districts, setDistricts] = useState<Option[]>([])

  // Business form state
  const [bizName, setBizName] = useState('')
  const [typeId, setTypeId] = useState('')
  const [description, setDescription] = useState('')
  const [detailAddress, setDetailAddress] = useState('')

  // Comment form state
  const [grade, setGrade] = useState('')
  const [recommend, setRecommend] = useState('')
  const [detail, setDetail] = useState('')

  // Submission state
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // Field-level validation errors
  interface FieldErrors { bizName?: string; description?: string; address?: string; recommend?: string; detail?: string }
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  // Refs for scrolling to first invalid field
  const bizNameRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const addressRef = useRef<HTMLDivElement>(null)
  const recommendRef = useRef<HTMLSelectElement>(null)
  const detailRef = useRef<HTMLTextAreaElement>(null)
  const submitAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session)
    })
  }, [])

  // Fetch cities when province changes
  useEffect(() => {
    if (provinceId) {
      fetch(`/api/address/cities/${provinceId}`)
        .then(r => r.json())
        .then((data: Option[]) => { setCities(data); setCityId(''); setDistrictId('') })
    } else {
      setCities([]); setCityId(''); setDistrictId('')
    }
  }, [provinceId])

  // Fetch districts when city changes
  useEffect(() => {
    if (cityId) {
      fetch(`/api/address/districts/${cityId}`)
        .then(r => r.json())
        .then((data: Option[]) => { setDistricts(data); setDistrictId('') })
    } else {
      setDistricts([]); setDistrictId('')
    }
  }, [cityId])

  // Pre-fill business name from search when form appears
  useEffect(() => {
    if (searchResults !== null && searchResults.length === 0 && !bizName) {
      setBizName(searchQuery)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchResults])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setIsSearching(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('businesses')
      .select('id, name, types(name), provinces(name), cities(name)')
      .ilike('name', `%${searchQuery.trim()}%`)
      .eq('status', 'approved')
      .limit(10)
    setIsSearching(false)
    setSearchResults(data ?? [])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const selectedType = types.find(t => t.id.toString() === typeId)
    const errors: FieldErrors = {}
    if (!bizName.trim()) errors.bizName = '请填写店铺名称'
    if (selectedType?.name === '其他' && !description.trim()) errors.description = '店铺类型为"其他"时，请说明该店的营业类型'
    if (!provinceId) errors.address = '请至少选择所在省市'
    else if (!cityId) errors.address = '请继续选择所在城市'
    if (!recommend) errors.recommend = '请选择是否推荐'
    if (!detail.trim()) errors.detail = '请填写详细评价'
    else if (detail.trim().length < 15) errors.detail = '详细评价至少需要 15 个字，请具体说明您的体验'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      // Scroll to the first invalid field
      if (errors.bizName) bizNameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (errors.description) descriptionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (errors.address) addressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (errors.recommend) recommendRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (errors.detail) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setFieldErrors({})
    setSubmitting(true)
    setSubmitError('')

    const res = await fetch('/api/user/businesses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: bizName.trim(),
        type_id: typeId ? Number(typeId) : null,
        description: description || null,
        province_id: provinceId ? Number(provinceId) : null,
        city_id: cityId ? Number(cityId) : null,
        district_id: districtId ? Number(districtId) : null,
        detail_address: detailAddress || null,
        grade: grade ? Number(grade) : null,
        recommend: recommend === 'true',
        detail: detail.trim(),
      }),
    })

    setSubmitting(false)

    if (!res.ok) {
      let message = '提交失败，请重试'
      try {
        const text = await res.text()
        try {
          const data = JSON.parse(text)
          message = data?.error ?? message
        } catch {
          // Non-JSON (e.g. Next error page)
          if (text?.trim()) message = text
        }
      } catch {}
      setSubmitError(message)
      submitAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setSubmitted(true)
    submitAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const showForm = searchResults !== null && searchResults.length === 0

  return (
    <div className="give-feedback-page">
      <div className="give-feedback-header">
        <h1>分享义工体验</h1>
        <p>您的真实评价将帮助更多志愿者做出更好的选择</p>
      </div>

      {/* Step 1: Search */}
      <div className="give-feedback-card">
        <div className="give-feedback-step-title">
          <span className="step-number">1</span>
          <span>搜索店名</span>
        </div>
        <p className="give-feedback-hint">请先搜索您想评价的店铺是否已经存在</p>

        <form onSubmit={handleSearch} className="give-feedback-search-row">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
                placeholder="输入店铺名称关键词…"
            className="give-feedback-search-input"
          />
          <button type="submit" disabled={isSearching} className="btn btn-primary">
            {isSearching ? '搜索中…' : '搜索'}
          </button>
        </form>

        {searchResults !== null && (
          <div className="give-feedback-results">
            {searchResults.length > 0 ? (
              <>
                <p className="give-feedback-results-hint">找到 {searchResults.length} 家匹配店铺，点击直接前往评价：</p>
                {searchResults.map(b => {
                  const typeName = (Array.isArray(b.types) ? b.types[0] : b.types)?.name
                  const provinceName = (Array.isArray(b.provinces) ? b.provinces[0] : b.provinces)?.name
                  const cityName = (Array.isArray(b.cities) ? b.cities[0] : b.cities)?.name
                  return (
                    <div key={b.id} className="give-feedback-result-item">
                      <div className="give-feedback-result-info">
                        <span className="give-feedback-result-name">{b.name}</span>
                        <span className="give-feedback-result-meta">
                          {typeName && <span className="business-type-badge" style={{ fontSize: '0.75rem', padding: '2px 8px' }}>{typeName}</span>}
                          {provinceName && <span>{provinceName}{cityName ? ` · ${cityName}` : ''}</span>}
                        </span>
                      </div>
                      <Link href={`/businesses/${b.id}`} className="btn btn-outline-green" style={{ whiteSpace: 'nowrap', fontSize: '0.875rem' }}>
                        前往评价 →
                      </Link>
                    </div>
                  )
                })}
              </>
            ) : (
              <div className="give-feedback-no-results">
                <span>未找到「{searchQuery}」相关店铺，请填写以下信息添加该店铺并提交评价。</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Steps 2 & 3: Only show when search returned no results */}
      {showForm && (
        <form onSubmit={handleSubmit}>
          {/* Step 2: Business Info */}
          <div className="give-feedback-card">
            <div className="give-feedback-step-title">
              <span className="step-number">2</span>
              <span>添加店铺信息</span>
            </div>
            <p className="give-feedback-hint">该店铺将在管理员审核通过后对所有用户可见</p>

            <div className={`form-group${fieldErrors.bizName ? ' has-error' : ''}`}>
              <label className="form-label">店铺名称 *</label>
              <input
                ref={bizNameRef}
                type="text"
                value={bizName}
                onChange={e => { setBizName(e.target.value); setFieldErrors(f => ({ ...f, bizName: undefined })) }}
                className="form-input"
                placeholder="请输入店铺名称"
              />
              {fieldErrors.bizName && <span className="field-error-msg">{fieldErrors.bizName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">店铺类型 *</label>
              <select value={typeId} onChange={e => setTypeId(e.target.value)} className="form-select">
                <option value="">请选择类型（可选）</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className={`form-group${fieldErrors.description ? ' has-error' : ''}`}>
              <label className="form-label">店铺简介</label>
              <textarea
                ref={descriptionRef}
                value={description}
                onChange={e => { setDescription(e.target.value); setFieldErrors(f => ({ ...f, description: undefined })) }}
                className="form-textarea"
                rows={3}
                placeholder={types.find(t => t.id.toString() === typeId)?.name === '其他' ? '类型为"其他"时必填，请说明该店的业务内容' : '简单介绍一下这家店铺（可选）'}
              />
              {fieldErrors.description && <span className="field-error-msg">{fieldErrors.description}</span>}
            </div>

            <div ref={addressRef} className="form-group">
              <label className={fieldErrors.address ? 'form-label form-label-error' : 'form-label'}>所在地区 *</label>
              <div className="give-feedback-address-grid">
                <select
                  value={provinceId}
                  onChange={e => { setProvinceId(e.target.value); setFieldErrors(f => ({ ...f, address: undefined })) }}
                  className={`form-select${fieldErrors.address && !provinceId ? ' input-field-error' : ''}`}
                >
                  <option value="">选择省份</option>
                  {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select
                  value={cityId}
                  onChange={e => { setCityId(e.target.value); setFieldErrors(f => ({ ...f, address: undefined })) }}
                  className={`form-select${fieldErrors.address && provinceId && !cityId ? ' input-field-error' : ''}`}
                  disabled={cities.length === 0}
                >
                  <option value="">选择城市</option>
                  {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={districtId} onChange={e => setDistrictId(e.target.value)} className="form-select" disabled={districts.length === 0}>
                  <option value="">选择区/县（可选）</option>
                  {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              {fieldErrors.address && <span className="field-error-msg">{fieldErrors.address}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">详细地址</label>
              <input
                type="text"
                value={detailAddress}
                onChange={e => setDetailAddress(e.target.value)}
                className="form-input"
                placeholder="街道、门牌号等（可选）"
              />
            </div>
          </div>

          {/* Step 3: Comment */}
          <div className="give-feedback-card">
            <div className="give-feedback-step-title">
              <span className="step-number">3</span>
              <span>提交评价</span>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">评分</label>
                <select value={grade} onChange={e => setGrade(e.target.value)} className="form-select">
                  <option value="">请选择评分（可选）</option>
                  <option value="5">5分 - 优秀</option>
                  <option value="4">4分 - 良好</option>
                  <option value="3">3分 - 一般</option>
                  <option value="2">2分 - 较差</option>
                  <option value="1">1分 - 很差</option>
                </select>
              </div>

              <div className={`form-group${fieldErrors.recommend ? ' has-error' : ''}`}>
                <label className="form-label">是否推荐 *</label>
                <select
                  ref={recommendRef}
                  value={recommend}
                  onChange={e => { setRecommend(e.target.value); setFieldErrors(f => ({ ...f, recommend: undefined })) }}
                  className="form-select"
                >
                  <option value="">请选择</option>
                  <option value="true">推荐</option>
                  <option value="false">不推荐</option>
                </select>
                {fieldErrors.recommend && <span className="field-error-msg">{fieldErrors.recommend}</span>}
              </div>
            </div>

            <div className={`form-group${fieldErrors.detail ? ' has-error' : ''}`}>
              <label className="form-label">详细评价 *</label>
              <textarea
                ref={detailRef}
                value={detail}
                onChange={e => { setDetail(e.target.value); setFieldErrors(f => ({ ...f, detail: undefined })) }}
                className="form-textarea"
                rows={6}
                placeholder="请描述您的义工体验（至少15字），包括工作内容、工作环境、团队氛围等…"
              />
              {fieldErrors.detail && <span className="field-error-msg">{fieldErrors.detail}</span>}
            </div>

            {isLoggedIn === false && (
              <div className="comment-login-prompt" style={{ marginBottom: 16 }}>
                <p style={{ margin: 0 }}>
                  请先{' '}
                  <Link href="/login?redirect=/give-feedback" style={{ color: '#344E41', fontWeight: 600 }}>登录</Link>
                  {' '}或{' '}
                  <Link href="/register" style={{ color: '#344E41', fontWeight: 600 }}>注册</Link>
                  {' '}后才能提交
                </p>
              </div>
            )}

            <div ref={submitAreaRef}>
              <div className="form-actions" style={{ marginTop: 15 }}>
                <button
                  type="submit"
                  disabled={submitting || isLoggedIn === false || submitted}
                  className="btn btn-submit"
                >
                  {submitting ? '提交中…' : '提交店铺和评价'}
                </button>
              </div>

              {submitted && (
                <div className="alert-success" style={{ marginTop: 16 }}>
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>已提交成功，等待审核</div>
                  <div style={{ color: '#344E41' }}>
                    您提交的店铺与评价已收到。管理员审核通过后，该店铺将出现在
                    <Link href="/businesses" style={{ margin: '0 4px', color: '#344E41', fontWeight: 700, textDecoration: 'underline' }}>
                      店铺列表
                    </Link>
                    中，并且可以被搜索到。
                  </div>
                  <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                    <Link href="/businesses" className="btn btn-primary" style={{ fontSize: '0.875rem', padding: '6px 16px' }}>浏览店铺列表</Link>
                    <Link href="/" className="btn btn-outline-green" style={{ fontSize: '0.875rem', padding: '6px 16px' }}>返回主页</Link>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="alert-danger" style={{ marginTop: 16 }}>{submitError}</div>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
