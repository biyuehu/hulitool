<template>
  <div id="main" class="about-shell">
    <section class="about-hero">
      <div class="about-hero-main">
        <img src="/images/logo.png" :alt="APP_INFO.name" class="about-logo">
        <div class="about-hero-copy">
          <span class="about-badge">V{{ pkg.version }} · {{ pkg.license }}</span>
          <h1 class="about-title">关于 <span>{{ APP_INFO.displayName }}</span></h1>
          <p class="about-lead">
            纯前端离线优先与轻量在线接口结合的工具集合站点，围绕代码处理、编码安全、图片媒体、生活效率与兴趣实验室展开，聚焦单页体验与本地计算。
          </p>
        </div>
      </div>

      <div class="about-hero-actions">
        <mdui-button variant="filled" icon="arrow_back" @click="router.push('/')">返回首页</mdui-button>
        <mdui-button
          variant="tonal"
          icon="attach_money"
          :href="SITE_URLS.donate"
          target="_blank"
          rel="noopener noreferrer"
        >
          打赏一下
        </mdui-button>
      </div>
    </section>

    <section class="stats-grid" aria-label="项目概览指标">
      <div v-for="stat in overviewStats" :key="stat.label" class="stat-card">
        <div class="stat-value">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
      </div>
    </section>

    <div class="about-columns">
      <section class="info-card">
        <div class="card-header">
          <mdui-icon name="architecture" class="card-icon"></mdui-icon>
          <h2 class="card-title">项目定位与架构</h2>
        </div>
        <ul class="info-list">
          <li>核心文本处理、编码解码、加解密、图形计算与逻辑实验均在浏览器本地完成，部分在线功能调用外部接口。</li>
          <li>
            在线接口统一接入：
            <a :href="SITE_URLS.apiBase" target="_blank" rel="noopener noreferrer">
              {{ SITE_URLS.apiBase }}
            </a>
          </li>
          <li>若部分工具页面或外部资源加载异常，可检查浏览器广告拦截规则或将站点加入白名单。</li>
        </ul>
      </section>

      <section class="info-card">
        <div class="card-header">
          <mdui-icon name="link" class="card-icon"></mdui-icon>
          <h2 class="card-title">仓库与相关链接</h2>
        </div>
        <div class="link-list">
          <a
            v-for="item in [
              {
                title: 'GitHub 仓库 · biyuehu/romitool',
                desc: '查看源码、提交记录与 Issue 反馈',
                href: SITE_URLS.githubRepo,
              },
              { title: '请个咖啡 · biyuehu.github.io', desc: '导航页与打赏支持', href: SITE_URLS.donate },
              { title: '路美小窝 · i.arimuraromi.com', desc: '个人门户网站与各类博文', href: SITE_URLS.portal },
            ]"
            :key="item.href"
            :href="item.href"
            target="_blank"
            rel="noopener noreferrer"
            class="link-item"
          >
            <div class="link-item-body">
              <div class="link-item-title">{{ item.title }}</div>
              <div class="link-item-desc">{{ item.desc }}</div>
            </div>
            <mdui-icon name="open_in_new" class="link-arrow"></mdui-icon>
          </a>
        </div>
      </section>
    </div>

    <section class="info-card stack-card">
      <div class="card-header">
        <mdui-icon name="layers" class="card-icon"></mdui-icon>
        <h2 class="card-title">核心依赖与运行栈</h2>
        <span class="card-meta">{{ dependencyNames.length }} 个运行时包</span>
      </div>
      <div class="dep-tags">
        <a
          v-for="dep in dependencyNames"
          :key="dep"
          :href="`https://www.npmjs.com/package/${dep}`"
          target="_blank"
          rel="noopener noreferrer"
          class="dep-tag"
        >
          {{ dep }}
        </a>
      </div>
    </section>

    <footer class="about-footer">
      <span>Copyright ❤️ by </span>
      <a :href="SITE_URLS.portal" target="_blank" rel="noopener noreferrer">{{ APP_INFO.author }}</a>
      <span>· {{ pkg.license }} License</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { APP_INFO, SITE_URLS } from '@/constant'
import { toolGroups, toolRoutes } from '@/router/toolRoutes'
import pkg from '../../package.json'

const router = useRouter()

const dependencyNames = Object.keys(pkg.dependencies ?? {})

const overviewStats = [
  { label: '内置工具总数', value: String(toolRoutes.length) },
  { label: '功能分类模块', value: String(toolGroups.length) },
  { label: '运行时依赖', value: String(dependencyNames.length) },
  { label: '当前版本', value: `v${APP_INFO.version}` },
]
</script>

<style scoped>
.about-shell {
  max-width: 1040px;
  margin: 0 auto;
  padding: 28px 20px 56px;
}

.about-hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 28px 32px;
  backdrop-filter: blur(12px);
}

.about-hero-main {
  display: flex;
  align-items: center;
  gap: 20px;
  max-width: 680px;
}

.about-logo {
  width: 84px;
  height: 84px;
  border-radius: 20px;
  object-fit: cover;
  flex-shrink: 0;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--romi-brand) 28%, transparent);
}

.about-hero-copy {
  min-width: 0;
}

.about-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  color: rgb(var(--mdui-color-primary));
}

.about-title {
  margin: 12px 0 8px;
  font-size: clamp(1.7rem, 3vw, 2.2rem);
  line-height: 1.2;
  font-weight: 700;
  color: rgb(var(--mdui-color-on-surface));
}

.about-title span {
  color: var(--romi-brand);
  text-shadow: 0 1px 12px color-mix(in srgb, var(--romi-brand) 38%, transparent);
}

.about-lead {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.65;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.about-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.stats-grid {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
}

.stat-card {
  padding: 16px 18px;
  border-radius: 18px;
  backdrop-filter: blur(8px);
}

.stat-value {
  font-size: 1.45rem;
  font-weight: 700;
  color: rgb(var(--mdui-color-primary));
  line-height: 1.2;
}

.stat-label {
  margin-top: 4px;
  font-size: 0.82rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.about-columns {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 14px;
}

.info-card {
  padding: 20px 22px;
  border-radius: 20px;
  backdrop-filter: blur(8px);
}

.stack-card {
  margin-top: 14px;
}

.card-icon {
  font-size: 20px;
  color: rgb(var(--mdui-color-primary));
}

.card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: rgb(var(--mdui-color-on-surface));
}

.card-meta {
  margin-left: auto;
  font-size: 0.8rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.info-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 0.9rem;
  line-height: 1.6;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.link-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.link-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  text-decoration: none;
  background: rgba(var(--mdui-color-surface-container), 0.72);
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.4);
  transition:
    transform 0.15s ease,
    border-color 0.15s ease;
}

.link-item:hover {
  transform: translateX(2px);
  border-color: rgba(var(--mdui-color-primary), 0.55);
}

.link-item-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: rgb(var(--mdui-color-on-surface));
}

.link-item-desc {
  margin-top: 2px;
  font-size: 0.8rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.link-arrow {
  font-size: 18px;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.dep-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dep-tag {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 0.8rem;
  text-decoration: none;
  color: rgb(var(--mdui-color-on-surface));
  background: rgba(var(--mdui-color-surface-container), 0.85);
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.dep-tag:hover {
  border-color: rgb(var(--mdui-color-primary));
  color: rgb(var(--mdui-color-primary));
}

.about-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 0.84rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

@media (max-width: 640px) {
  .about-shell {
    padding: 18px 14px 44px;
  }

  .about-hero {
    padding: 20px;
    border-radius: 20px;
  }
}
</style>
