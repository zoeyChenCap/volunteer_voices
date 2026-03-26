# Volunteer Voices｜义工之声

A bilingual community platform for sharing volunteer-work exchange experiences, helping people find trustworthy hostels/shops and avoid risks.  
一个中英双语的义工换宿评价平台，帮助用户分享真实经历、找到靠谱店铺并降低踩坑风险。

---

## 🌟 Project Overview｜项目简介

**Volunteer Voices** is a user-driven review platform focused on volunteer-work exchange programs (e.g., hostels, cafes, guesthouses).  
Users can browse listings, read experiences, and submit feedback based on real participation.

**义工之声（Volunteer Voices）** 是一个面向“打工换宿 / 义工换宿”场景的用户评价平台。  
用户可以浏览店铺、查看真实评价，并提交自己的体验反馈。

### Why this project?｜为什么做这个项目？

- Many reviews are scattered across temporary docs/chats and are hard to maintain.  
  许多义工评价分散在文档和群聊中，长期维护困难。
- New volunteers need transparent references before making decisions.  
  新手义工在出发前需要更透明、可追溯的参考信息。
- A structured platform can preserve community knowledge better.  
  结构化平台更适合沉淀和持续更新社区经验。

---

## ✨ Core Features｜核心功能

- Business listing and detail pages with location/type info  
  店铺列表与详情（地区、类型等基础信息）
- User-generated comments and recommendations  
  用户评价与推荐/不推荐反馈
- Feedback submission flow for new businesses  
  新店铺反馈提交流程
- Admin dashboard for moderation and data management  
  管理后台（审核、管理店铺与评论）
- Authenticated actions powered by Supabase Auth  
  基于 Supabase Auth 的登录鉴权

---

## 🧱 Tech Stack｜技术栈

- **Frontend / Fullstack**: Next.js (App Router), React, TypeScript  
- **Database & Auth**: Supabase  
- **Styling**: Tailwind CSS  
- **Deployment**: EdgeOne (currently)  
- **Package Manager**: npm

---

## 🚀 Getting Started｜本地运行
bash
npm install
npm run dev


Open `http://localhost:3001` in your browser.  
在浏览器中打开 `http://localhost:3001`。

### Environment Variables｜环境变量

Create `.env.local` and configure your Supabase keys:
env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=... # server-only, used for admin ops (e.g. user registration)


---

## 📌 Current Status｜项目状态

This project is actively maintained and focused on improving data quality, moderation flow, and user submission experience.  
项目持续维护中，当前重点是数据质量、审核流程与用户提交流程优化。

---

## 🌐 Live Domain｜线上域名

- **Domain**: `volunteervoices.me`  
- **Validity**: valid until **2027-03-21** (1 year)  
- **Renewal**: remember to renew via **Alibaba Cloud (Aliyun)** before expiration

线上域名为 `volunteervoices.me`，有效期一年至 **2027-03-21**，到期请记得在 **阿里云** 续费。

---

## 🤝 Contribution｜贡献方式

Issues and pull requests are welcome.  
欢迎提交 Issue 和 Pull Request。

If you have real volunteer-work exchange experiences to share, you are also welcome to contribute feedback through the platform.  
如果你有真实义工换宿经历，也欢迎直接通过平台提交反馈。