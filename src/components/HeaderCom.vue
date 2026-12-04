<template>
  <div>
    <!-- 标题栏 -->
    <header class="appbar mdui-appbar mdui-appbar-fixed">
      <div class="mdui-toolbar mdui-color-theme">
        <span mdui-drawer="{target: '#main-drawer'}" class="mdui-btn mdui-btn-icon mdui-ripple mdui-ripple-white">
          <i class="mdui-icon material-icons">menu</i>
        </span>

        <router-link to="/" class="mdui-typo-headline">HULITool</router-link>
        <div class="mdui-toolbar-spacer"></div>

        <span
          class="mdui-btn mdui-btn-icon mdui-ripple mdui-ripple-white"
          mdui-tooltip="{content: '设置'}"
          mdui-dialog="{target: '#dialog-settings'}"
          ><i class="mdui-icon material-icons">settings</i></span
        >
        <router-link
          to="/about"
          class="mdui-btn mdui-btn-icon mdui-ripple mdui-ripple-white"
          mdui-tooltip="{content: '关于'}"
          ><i class="mdui-icon material-icons">info</i></router-link
        >
        <a
          href="https://hotaru.icu"
          target="_blank"
          class="mdui-btn mdui-btn-icon mdui-ripple mdui-ripple-white mdui-text-color-red"
          mdui-tooltip="{content: '前往<br>糊狸博客'}"
          ><i class="mdui-icon material-icons">favorite</i></a
        >
      </div>
    </header>

    <!-- 左边栏 -->
    <div class="mdui-drawer mdui-shadow-6" id="main-drawer">
      <div class="mdui-list" mdui-collapse="{accordion: true}">
        <router-link to="/" class="mdui-list-item mdui-ripple">
          <i class="mdui-list-item-icon mdui-icon material-icons mdui-text-color-cyan-a200">home</i>
          <div class="mdui-list-item-content">主页</div>
        </router-link>
        <div class="mdui-collapse-item" v-for="group in docGroups" :key="group.name">
          <div class="mdui-collapse-item-header mdui-list-item mdui-ripple">
            <i class="mdui-list-item-icon mdui-icon material-icons" :class="group.color">
              <i v-if="group.icon.length < 20" style="font-style: normal;">{{ group.icon }}</i>
              <span v-else v-html="group.icon"></span>
            </i>
            <div class="mdui-list-item-content">{{ group.name }}</div>
            <i class="mdui-collapse-item-arrow mdui-icon material-icons">keyboard_arrow_down</i>
          </div>
          <div class="mdui-collapse-item-body mdui-list">
            <router-link
              v-for="item in group.items"
              :key="item.path"
              :to="`/${item.meta.page ? 'page' : 'doc'}/${item.path}`"
              class="mdui-list-item mdui-ripple"
            >
              <i v-if="item.meta.icon" class="mdui-list-item-icon mdui-icon material-icons" :class="item.meta.color">
                <i v-if="item.meta.icon.length < 20" style="font-style: normal;">{{ item.meta.icon }}</i>
                <span v-else v-html="item.meta.icon"></span>
              </i>
              <span v-if="group.name !== '在线接口' && item.meta.descr">
                <div class="mdui-list-item-title">{{ item.meta.name }}</div>
                <div class="mdui-list-item-text">{{ item.meta.descr }}</div>
              </span>
              <div v-else class="mdui-list-item-content">{{ item.meta.name }}</div>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { docGroups } from '@/router/docRoutes'
</script>
