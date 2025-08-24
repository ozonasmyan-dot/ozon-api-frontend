<template>
  <n-layout has-sider>
    <n-layout-sider
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="200"
        show-trigger
        style="min-height: 100vh"
    >
      <n-menu
          v-model:value="activeKey"
          :options="menuOptions"
          @update:value="onSelect"
      />
    </n-layout-sider>

    <n-layout>
      <n-layout-content style="padding: 20px">
        <router-view/>
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<script setup>
import {ref, watch} from "vue"
import {NLayout, NLayoutSider, NLayoutContent, NMenu} from "naive-ui"
import {useRouter, useRoute} from "vue-router"

const router = useRouter();
const route = useRoute();

const activeKey = ref("unit-economy");

// Опции меню
const menuOptions = [
  {
    label: "Юнитка",
    key: "unit-economy",
  },
]

// При клике по пункту меню → router.push по name
function onSelect(key) {
  router.push({name: key})
}

// Синхронизируем активность меню при навигации по истории/ссылкам
watch(() => route.name, (name) => {
      if (name) activeKey.value = name.toString()
    },
    {immediate: true}
)
</script>