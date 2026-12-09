<script setup>
// 在Vue3 CompositionAPI 中
// 1.获取路由对象 router  useRouter
// const router = useRouter()
// 2.获取路由参数 route useRoute
//  const route = useRoute()
// import { useRoute, useRouter } from 'vue-router';
// import { useUserStore, useCountStore } from '@/stores';
// useRouter() 是"共享一个实例"，而 new 是"各自创建独立实例"。
// 这里的useRouter() 获取的是同一个全局实例
// 就像是共用一个方法属性
// 而原生js的new出来的对象，不仅获取了实例的方法属性，还可以自己diy属性方法，对象之间自己diy的方法互不影响。
// 比如arr1和arr2都是数组对象，二者都可以调用filter。但是arr1自己在身上挂了一个addArray，那么arr2是访问不到用不了的
// const router = useRouter()
// const route = useRoute()
// const goList = () => {
//   router.push('/')
//   console.log(router, route);
// }

// const userStore = useUserStore()
// const countStore = useCountStore()
import { zhCn } from 'element-plus/es/locales.mjs';
</script>

<template>
  <div>
    <!-- App.vue 只需要留一个路由出口 router-view即可 -->
    <el-config-provider :locale="zhCn">
      <router-view></router-view>
    </el-config-provider>

  </div>
</template>

<style scoped></style>