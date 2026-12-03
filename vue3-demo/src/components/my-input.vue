<script setup>
const modelValue = defineModel()
</script>

<template>
    <input :value="modelValue" @input="e => modelValue = e.target.value" />
</template>