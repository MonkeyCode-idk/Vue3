import axios from 'axios'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useChannelStore = defineStore('channel', () => {
    // 声明数据
    const channelList = ref([])
    // 声明操作数据的方法
    const getList = async () => {
        // 支持异步
        const { data } = await axios.get('http://localhost:3000/data')
        // console.log(data.channels);
        channelList.value = data.channels
        console.log(channelList.value);


    }
    // 声明getters相关

    return {
        channelList,
        getList
    }
})