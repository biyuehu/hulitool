<template>
  <div id="main" class="about-shell">
    <section class="about-hero">
      <div class="about-hero-main">
        <span class="about-badge">FOXTOOL · V{{ pkg.version }} · {{ pkg.license }}</span>
        <h1 class="about-title">关于 <span>FoxTool*</span></h1>
        <p class="about-lead">
          纯前端离线优先与轻量在线接口结合的工具集合站点，围绕代码处理、编码安全、图片媒体、生活效率与兴趣实验室展开，聚焦单页体验与本地计算。
        </p>
      </div>

      <div class="about-hero-actions">
        <mdui-button variant="filled" icon="arrow_back" @click="router.push('/')">返回首页</mdui-button>
        <mdui-button
          variant="tonal"
          icon="attach_money"
          href="https://biyuehu.github.io"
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
            路由采用 Hash 模式组织主站工具页（<code>/tool/*</code>）、独立页面（<code>/page/*</code
            >）与概览页，支持主题与背景个性化设置。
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
            v-for="item in externalLinks"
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
      <a href="https://i.arimuraromi.com" target="_blank" rel="noopener noreferrer">Himeno Sena</a>
      <span>· {{ pkg.license }} License</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { toolGroups, toolRoutes } from '@/router/toolRoutes'
import pkg from '../../package.json'

const router = useRouter()

const dependencyNames = Object.keys(pkg.dependencies ?? {})

const overviewStats = [
  { label: '内置工具总数', value: String(toolRoutes.length) },
  { label: '功能分类模块', value: String(toolGroups.length) },
  { label: '运行时依赖', value: String(dependencyNames.length) },
  { label: '当前版本', value: `v${pkg.version}` },
]

const externalLinks = [
  {
    title: 'GitHub 仓库 · biyuehu/foxtool',
    desc: '查看源码、提交记录与 Issue 反馈',
    href: 'https://github.com/biyuehu/foxtool',
  },
  {
    title: '请个咖啡 · biyuehu.github.io',
    desc: '导航页与打赏支持',
    href: 'https://biyuehu.github.io',
  },
  {
    title: '路美小窝 · i.arimuraromi.com',
    desc: '个人门户网站与各类博文',
    href: 'https://i.arimuraromi.com',
  },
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
  border-radius: 24px;
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 84%, transparent);
  backdrop-filter: blur(12px);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 48%, transparent);
  box-shadow: 0 12px 32px -16px color-mix(in srgb, var(--mdui-color-shadow, #000) 18%, transparent);
}

.about-hero-main {
  max-width: 640px;
}

.about-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  color: var(--mdui-color-primary, #0061a4);
  background: color-mix(in srgb, var(--mdui-color-primary-container, #d1e4ff) 75%, transparent);
}

.about-title {
  margin: 12px 0 8px;
  font-size: clamp(1.7rem, 3vw, 2.2rem);
  line-height: 1.2;
  font-weight: 700;
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.about-title span {
  color: aquamarine;
  text-shadow: 0 1px 12px color-mix(in srgb, aquamarine 35%, transparent);
}

.about-lead {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.65;
  color: var(--mdui-color-on-surface-variant, #43474e);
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
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 82%, transparent);
  backdrop-filter: blur(8px);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 48%, transparent);
}

.stat-value {
  font-size: 1.45rem;
  font-weight: 700;
  color: var(--mdui-color-primary, #0061a4);
  line-height: 1.2;
}

.stat-label {
  margin-top: 4px;
  font-size: 0.82rem;
  color: var(--mdui-color-on-surface-variant, #43474e);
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
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 82%, transparent);
  backdrop-filter: blur(8px);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 48%, transparent);
}

.stack-card {
  margin-top: 14px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.card-icon {
  font-size: 20px;
  color: var(--mdui-color-primary, #0061a4);
}

.card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.card-meta {
  margin-left: auto;
  font-size: 0.8rem;
  color: var(--mdui-color-on-surface-variant, #43474e);
}

.info-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--mdui-color-on-surface-variant, #43474e);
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
  background: color-mix(in srgb, var(--mdui-color-surface-container, #eef1f6) 72%, transparent);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 40%, transparent);
  transition:
    transform 0.15s ease,
    border-color 0.15s ease;
}

.link-item:hover {
  transform: translateX(2px);
  border-color: color-mix(in srgb, var(--mdui-color-primary, #0061a4) 55%, transparent);
}

.link-item-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.link-item-desc {
  margin-top: 2px;
  font-size: 0.8rem;
  color: var(--mdui-color-on-surface-variant, #43474e);
}

.link-arrow {
  font-size: 18px;
  color: var(--mdui-color-on-surface-variant, #43474e);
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
  color: var(--mdui-color-on-surface, #1a1c1e);
  background: color-mix(in srgb, var(--mdui-color-surface-container, #eef1f6) 85%, transparent);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 50%, transparent);
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.dep-tag:hover {
  border-color: var(--mdui-color-primary, #0061a4);
  color: var(--mdui-color-primary, #0061a4);
}

.about-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 0.84rem;
  color: var(--mdui-color-on-surface-variant, #43474e);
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
