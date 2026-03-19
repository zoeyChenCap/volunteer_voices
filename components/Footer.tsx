import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Volunteer Voices</h4>
            <p>为志愿者分享打工换宿经验的平台</p>
          </div>
          <div className="footer-section">
            <h4>快速链接</h4>
            <ul className="footer-links">
              <li><Link href="/">主页</Link></li>
              <li><Link href="/businesses">店铺列表</Link></li>
              <li><Link href="/feedback">联系我们</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>联系方式</h4>
            <p>邮箱：<a href="mailto:onmyway2025@tutamail.com">onmyway2025@tutamail.com</a></p>
            <p>网站试运行期间，欢迎反馈建议</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Volunteer Voices</p>
        </div>
      </div>
    </footer>
  )
}
