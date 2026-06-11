import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * Home page.
 *
 * Data:
 * - Fetches public aggregate stats (business count, comment count) from Supabase on the server.
 *
 * Rendering:
 * - Marked dynamic to always show fresh totals.
 */
async function getStats() {
  const supabase = await createClient()

  const [{ count: businessCount }, { count: commentCount }] = await Promise.all([
    supabase.from('businesses').select('*', { count: 'exact', head: true }),
    supabase.from('comments').select('*', { count: 'exact', head: true }),
  ])

  return {
    totalBusinesses: businessCount ?? 0,
    totalComments: commentCount ?? 0,
  }
}

export default async function HomePage() {
  const { totalBusinesses, totalComments } = await getStats()

  return (
    <div className="home-container">

      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">一个为志愿者分享打工换宿经验的平台</h1>

          <div className="hero-stats">
            <span className="hero-stat-item">
              <strong>{totalBusinesses}</strong> 家义工店铺
            </span>
            <span className="hero-stat-separator">·</span>
            <span className="hero-stat-item">
              <strong>{totalComments}</strong> 条真实评价
            </span>
          </div>

          <p className="hero-subtitle">你的一次真实经历，也许正是他人的重要参考</p>

          <div className="hero-actions">
            <Link href="/businesses" className="btn btn-hero-primary btn-large">我要找店</Link>
            <Link href="/give-feedback" className="btn btn-hero-outline btn-large">我要反馈</Link>
          </div>
        </div>
      </div>

      {/* Story Section */}
      <div className="story-section">
        <div className="story-content">
          <h2 className="story-title">建站故事</h2>
          <div className="story-text">
            <p>从 2022 年夏至 2023 年春，我曾在一些民宿和餐厅做过义工。有些经历让我心怀感激、难以忘怀，但也遇到过只想占志愿者便宜的店铺。义工旅程结束后，我和网友们共同整理过义工店铺黑白名单，但因为大家有各自的工作，名单维护逐渐中断，而另一份在线文档也因被恶意举报而下线。</p>
            <p>从那以后我就想建立一个可以分享义工经历、评价店铺的平台。拖延至今终于将这个想法付诸实现。考虑到数据中断的近两年时间里，有些店铺或许已经不再营业，或许更换了店名，因此我对历史名单逐一进行核对，确认店铺可查才会发布到网站上。目前网站上的评价均为 2023 年 9 月前所收集的，虽然并不能完全代表店铺现状，但仍可供参考。</p>
            <p>义工换宿是一段结识不同伙伴、拓展人生视野的旅程。我希望这个网站能帮助更多人找到有价值的好店，也避免一些不必要的踩雷。需要说明的是：每一条评价都源自个人的主观体验。同一家店，可能有人觉得温暖，也有人感到失望，个人的评价会受到季节、个人喜好、同期伙伴，以及店铺老板和员工等多种因素的影响。一次负面评价并不意味着一家店永远不好；反之亦然，过去的正面评价也不代表它始终值得推荐。</p>
            <p>这个平台的初衷，是尽可能收集和分享大家的经验，供后来者参考，而不是评判的绝对标准。在决定出发前，请务必与店家充分沟通、确认后再做选择。</p>
            <p>
              最后，无论你选择在网站上注册并分享，还是通过邮件与我交流你的经历与想法，所有故事与建议都真诚欢迎。如你更倾向于通过邮件联系，可以写信至：
              {' '}
              <a className="inline-link" href="mailto:onmyway2025@tutamail.com">onmyway2025@tutamail.com</a>
            </p>
            <div className="story-signature">
              <p>Zoey Chen</p>
              <p>2025.10</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
