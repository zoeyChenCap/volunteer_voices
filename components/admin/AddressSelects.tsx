'use client'

import { useEffect, useState } from 'react'

interface Option { id: number; name: string }

interface Props {
  provinces: Option[]
  initialProvinceId?: number | null
  initialCityId?: number | null
  initialDistrictId?: number | null
}

export default function AddressSelects({ provinces, initialProvinceId, initialCityId, initialDistrictId }: Props) {
  const [provinceId, setProvinceId] = useState<string>(initialProvinceId?.toString() ?? '')
  const [cityId, setCityId] = useState<string>(initialCityId?.toString() ?? '')
  const [districtId, setDistrictId] = useState<string>(initialDistrictId?.toString() ?? '')
  const [cities, setCities] = useState<Option[]>([])
  const [districts, setDistricts] = useState<Option[]>([])

  useEffect(() => {
    if (provinceId) {
      fetch(`/api/address/cities/${provinceId}`)
        .then(r => r.json())
        .then((data: Option[]) => {
          setCities(data)
          if (!data.find(c => c.id.toString() === cityId)) {
            setCityId('')
            setDistrictId('')
          }
        })
    } else {
      setCities([])
      setCityId('')
      setDistrictId('')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provinceId])

  useEffect(() => {
    if (cityId) {
      fetch(`/api/address/districts/${cityId}`)
        .then(r => r.json())
        .then((data: Option[]) => {
          setDistricts(data)
          if (!data.find(d => d.id.toString() === districtId)) {
            setDistrictId('')
          }
        })
    } else {
      setDistricts([])
      setDistrictId('')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityId])

  return (
    <div className="admin-form-grid-2">
      <div className="admin-form-group">
        <label className="admin-form-label">省份</label>
        <select
          name="province_id"
          value={provinceId}
          onChange={e => setProvinceId(e.target.value)}
          className="admin-form-select"
        >
          <option value="">选择省份</option>
          {provinces.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="admin-form-group">
        <label className="admin-form-label">城市</label>
        <select
          name="city_id"
          value={cityId}
          onChange={e => setCityId(e.target.value)}
          className="admin-form-select"
          disabled={cities.length === 0}
        >
          <option value="">选择城市</option>
          {cities.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="admin-form-group">
        <label className="admin-form-label">区/县</label>
        <select
          name="district_id"
          value={districtId}
          onChange={e => setDistrictId(e.target.value)}
          className="admin-form-select"
          disabled={districts.length === 0}
        >
          <option value="">选择区/县</option>
          {districts.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
