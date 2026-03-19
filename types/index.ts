export type Province = {
  id: number
  name: string
  code: string
}

export type City = {
  id: number
  name: string
  code: string
  province_id: number
}

export type District = {
  id: number
  name: string
  code: string
  city_id: number
}

export type BusinessType = {
  id: number
  name: string
}

export type Business = {
  id: number
  name: string
  description: string | null
  detail_address: string | null
  type_id: number
  province_id: number
  city_id: number
  district_id: number | null
  created_at: string
  type?: BusinessType
  province?: Province
  city?: City
  district?: District | null
  comments?: Comment[]
}

export type User = {
  id: number
  name: string
  email: string
  admin: boolean
  created_at: string
}

export type Comment = {
  id: number
  grade: number | null
  recommend: boolean
  detail: string
  user_id: number
  business_id: number
  created_at: string
  user?: User
  business?: Business
}
