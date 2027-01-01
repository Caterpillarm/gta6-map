<script setup lang="ts">
import { NConfigProvider, NMessageProvider, NDialogProvider, darkTheme } from 'naive-ui';
import type { GlobalThemeOverrides } from 'naive-ui';

const overrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#ff2e88', primaryColorHover: '#ff5aa5', primaryColorPressed: '#e01b72',
    bodyColor: '#12071f', cardColor: '#1d0b33', modalColor: '#1d0b33', popoverColor: '#241040',
    textColorBase: '#f6ecff', textColor1: '#f6ecff', textColor2: '#cdb8e8', textColor3: '#9a82bd',
    borderColor: 'rgba(255,46,136,.28)', borderRadius: '14px', fontSize: '15px',
  },
  Button: { borderRadiusMedium: '12px', borderRadiusLarge: '14px' },
  Input: { borderRadius: '12px', color: 'rgba(255,255,255,.06)' },
  Drawer: { color: '#1a0a30' },
};
</script>
<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="overrides">
    <n-message-provider>
      <n-dialog-provider>
        <router-view />
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>
