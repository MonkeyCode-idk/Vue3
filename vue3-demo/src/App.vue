<script setup>
import { ref } from 'vue'
import MyInput from './components/my-input.vue';
const msg = ref('123')
</script>

<template>
    <MyInput v-model="msg"></MyInput>
    <p>{{ msg }}</p>
</template>
