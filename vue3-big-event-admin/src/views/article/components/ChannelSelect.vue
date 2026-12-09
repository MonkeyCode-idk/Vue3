<script setup>
import { artGetChannelsService } from '@/api/article';
import { ref } from 'vue';

defineProps({
    cid: {
        type: [Number, String]
    },
    width: {
        type: String,
    }
})

const emit = defineEmits(['update:cid'])
const channelList = ref([])
const getChannelList = async () => {
    const res = await artGetChannelsService()
    channelList.value = res.data.data
    console.log(channelList.value);
}
getChannelList()
</script>

<template>
    <!-- label 展示给用户看的,value 收集起来提交给后台的 -->
    <!-- 父给值 → 子显示 → 用户选 → 子报新值 → 父更新 → 再传下去。 循环往复，就是"双向"。 -->
    <el-select :modelValue="cid" @update:modelValue="emit('update:cid', $event)" :style="{ width }">
        <el-option v-for="channel in channelList" :label="channel.cate_name" :value="channel.id"
            :key="channel.id"></el-option>
    </el-select>
</template>