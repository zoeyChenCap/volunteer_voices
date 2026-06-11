import type { Metadata } from 'next'

export const metadata: Metadata = { title: '联系我们' }

/**
 * Static contact / contribution guide page.
 *
 * This page is intentionally static:
 * - No auth required
 * - No data fetching
 * - Provides a stable email channel for suggestions, submissions, and cooperation.
 */
export default function FeedbackPage() {
  return (
    <div className="feedback-container">
      <div className="feedback-header">
        <h1>联系我们</h1>
      </div>

      <div className="feedback-content">
        <div className="notice-section">
          <div className="notice-card">
            <div className="notice-text">
              <p className="email-address">
                如您有任何建议，可以发送邮件至：
                <a href="mailto:onmyway2025@tutamail.com">onmyway2025@tutamail.com</a>
              </p>
            </div>
          </div>
        </div>

        <div className="feedback-section">
          <h2>我们欢迎您的任何反馈</h2>
          <div className="feedback-types">
            <div className="feedback-type-card">
              <div className="type-icon">💡</div>
              <h3>改进建议</h3>
              <p>对本网站有任何改进建议，包括功能、界面、内容等</p>
            </div>
            <div className="feedback-type-card">
              <div className="type-icon">👍</div>
              <h3>推荐店铺</h3>
              <p>有优质的义工店铺想要推荐给更多志愿者</p>
            </div>
            <div className="feedback-type-card">
              <div className="type-icon">👎</div>
              <h3>不推荐店铺</h3>
              <p>遇到问题店铺，希望提醒其他志愿者注意</p>
            </div>
            <div className="feedback-type-card">
              <div className="type-icon">🤝</div>
              <h3>合作与投稿</h3>
              <p>有意参与本站建设或分享打工换宿经验</p>
            </div>
          </div>
        </div>

        <div className="contact-notice">
          <h2>投稿指南</h2>
          <div className="contact-notice-card">
            <div className="notice-header">
              <div className="email-contact">
                <span className="email-icon">✉️</span>
                <span className="email-text">
                  投稿邮箱：
                  <a href="mailto:onmyway2025@tutamail.com">onmyway2025@tutamail.com</a>
                </span>
              </div>
            </div>

            <div className="notice-guidelines">
              <ol className="guidelines-list">
                <li>
                  <strong>店铺名称准确性</strong>
                  <p>请尽量保持店铺名称准确，管理员核实过店铺真实营业状态后才会发布</p>
                </li>
                <li>
                  <strong>明确店铺地址</strong>
                  <p>至少写明省-市，对于连锁店铺存在多家分店的请写明区-街道地址</p>
                </li>
                <li>
                  <strong>评分说明</strong>
                  <p>您可以在对店铺进行推荐/不推荐的基础上进一步评分（1-5分）</p>
                </li>
                <li>
                  <strong>客观评价</strong>
                  <p>对于店铺的反馈请尽量保持理性客观的评价态度，管理员会对不雅词句进行处理</p>
                </li>
                <li>
                  <strong>时间说明</strong>
                  <p>如果可能，请在投稿时注明您的换宿经历发生在何时，可以用年月或季节描述</p>
                </li>
                <li>
                  <strong>照片和截图</strong>
                  <p>如果您有相关的照片和截图，可在邮件反馈时以附件形式一并发送，便于佐证和审核</p>
                </li>
                <li>
                  <strong>隐私说明</strong>
                  <p>如未特别说明，默认投稿邮件的内容和附件均可公开。如需隐藏信息，请在投稿时说明</p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
