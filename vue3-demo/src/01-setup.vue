<!-- 加上setup允许在script中直接编写组合式API -->
<!-- <script setup>
</script> -->
<!-- <script>
steup
1. 执行时机，比beforeCreate还要早
2. setup函数中，获取不到this (this是undefined)
3.数据 和 函数，需要在 setup 最后 return,才能模板中应用
问题：每次都要return，好麻烦
4.通过 setup 语法糖简化代码
export default {
  setup() {
    // 数据
    const message = 'hello Vue3'
    // 函数
    const logMessage = () => {
      console.log(message);
    }
    // console.log('steup函数', this);
    return {
      message,
      logMessage
    }
  },
  beforeCreate() {
    console.log('beforeCreate函数');
  }
}
</script> -->

<script setup>
const message = 'hello Vue3'
const logMessage = () => {
  console.log(message);

}
</script>
<template>
  <!-- 不再要求唯一根元素 -->
  <h1>You did it!</h1>
  <div>{{ message }}</div>
  <button @click="logMessage">按钮</button>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
</template>

<style scoped></style>
