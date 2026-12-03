<script setup>
import son1Com from './components/son1Com.vue';
import son2Com from './components/son2Com.vue';
import { useCounterStore } from '@/store/counter.js'
import { useChannelStore } from './store/channel.js';
import { storeToRefs } from 'pinia';
const counterStore = useCounterStore()
const ChannelStore = useChannelStore()
// console.log(counterStore);

// 此时，直接结构，不处理，数据会丢失响应式
// 普通数据类型直接解构拿到的是值，不是地址所以失去响应式连接
// const { count, msg } = counterStore
// 可以用storeToRefs方法实现结构响应式
// 而方法可以直接解构调用。
const { count, msg } = storeToRefs(counterStore)
const { channelList } = storeToRefs(ChannelStore)
const { getList } = ChannelStore
const a = 1
const b = 1
const c = {}
const d = {}
console.log(a === b); // true
console.log(c === d); // false


</script>

<template>
  <div>
    <h3>App.vue根组件 -
      {{ count }}
      {{ msg }}
    </h3>
    <son1Com></son1Com>
    <son2Com></son2Com>
    <hr>
    <button @click="getList">获取频道数据</button>
    <ul>
      <li v-for="item in channelList" :key="item.id">{{ item.name }}</li>
    </ul>
  </div>
</template>

<style scoped></style>
