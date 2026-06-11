import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export const metadata = { title: '管理后台 — 仪表盘' }

/**
 * Admin dashboard.
 *
 * Data:
 * - Loads aggregate counts (businesses/comments/users/types).
 * - Shows latest created business/comment/user as a quick activity snapshot.
 *
 * Access:
 * - Protected by `middleware.ts` (requires session + `public.users.admin = true`).
 */
function timeAgo(dateStr: string) {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: zhCN })
}

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: bizCount },
    { count: commentCount },
    { count: userCount },
    { count: typeCount },
    { data: lastBiz },
    { data: lastComment },
    { data: lastUser },
  ] = await Promise.all([
    supabase.from('businesses').select('*', { count: 'exact', head: true }),
    supabase.from('comments').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('types').select('*', { count: 'exact', head: true }),
    supabase.from('businesses').select('name, created_at').order('created_at', { ascending: false }).limit(1).single(),
    supabase.from('comments').select('detail, created_at').order('created_at', { ascending: false }).limit(1).single(),
    supabase.from('users').select('name, created_at').order('created_at', { ascending: false }).limit(1).single(),
  ])

  const stats = [
    { icon: '🏪', count: bizCount ?? 0, label: '总店铺数' },
    { icon: '💬', count: commentCount ?? 0, label: '总评论数' },
    { icon: '👥', count: userCount ?? 0, label: '总用户数' },
    { icon: '🏷️', count: typeCount ?? 0, label: '业务类型' },
  ]

  const navCards = [
    {
      icon: '🏪', title: '店铺管理', desc: '管理所有店铺信息',
      listHref: '/admin/businesses', listLabel: '查看所有',
      newHref: '/admin/businesses/new', newLabel: '新建店铺',
    },
    {
      icon: '💬', title: '评论管理', desc: '管理用户评论和评分',
      listHref: '/admin/comments', listLabel: '查看所有',
    },
    {
      icon: '👥', title: '用户管理', desc: '管理用户账户和权限',
      listHref: '/admin/users', listLabel: '查看所有',
    },
    {
      icon: '🏷️', title: '类型管理', desc: '管理业务类型分类',
      listHref: '/admin/types', listLabel: '查看所有',
      newHref: '/admin/types/new', newLabel: '新建类型',
    },
  ]

  return (
    <div className="admin-container">
      <div className="dashboard-header">
        <h1>仪表盘</h1>
      </div>

      {/* Stats */}
      <div className="admin-stats-grid">
        {stats.map((s) => (
          <div key={s.label} className="admin-stat-card">
            <div className="admin-stat-icon">{s.icon}</div>
            <div className="admin-stat-content">
              <h3>{s.count}</h3>
              <p>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation cards */}
      <h2 className="admin-section-title">快速导航</h2>
      <div className="admin-nav-grid">
        {navCards.map((card) => (
          <div key={card.title} className="admin-nav-card">
            <div className="admin-nav-icon">{card.icon}</div>
            <h3>{card.title}</h3>
            <p>{card.desc}</p>
            <div className="admin-nav-actions">
              <Link href={card.listHref} className="admin-btn admin-btn-primary">{card.listLabel}</Link>
              {card.newHref && (
                <Link href={card.newHref} className="admin-btn admin-btn-outline">{card.newLabel}</Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <h2 className="admin-section-title">最近活动</h2>
      <div className="admin-recent-grid">
        <div className="admin-recent-card">
          <h4>最新店铺</h4>
          {lastBiz ? (
            <div className="admin-recent-item">
              <strong>{lastBiz.name}</strong>
              <span>{timeAgo(lastBiz.created_at)}</span>
            </div>
          ) : <p style={{ color: '#6c757d', fontStyle: 'italic' }}>暂无数据</p>}
        </div>
        <div className="admin-recent-card">
          <h4>最新评论</h4>
          {lastComment ? (
            <div className="admin-recent-item">
              <strong>{lastComment.detail?.substring(0, 30) ?? '（无内容）'}…</strong>
              <span>{timeAgo(lastComment.created_at)}</span>
            </div>
          ) : <p style={{ color: '#6c757d', fontStyle: 'italic' }}>暂无数据</p>}
        </div>
        <div className="admin-recent-card">
          <h4>最新用户</h4>
          {lastUser ? (
            <div className="admin-recent-item">
              <strong>{lastUser.name}</strong>
              <span>{timeAgo(lastUser.created_at)}</span>
            </div>
          ) : <p style={{ color: '#6c757d', fontStyle: 'italic' }}>暂无数据</p>}
        </div>
      </div>
    </div>
  )
}
