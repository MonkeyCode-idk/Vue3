<script setup>
import { Delete, Edit } from '@element-plus/icons-vue';
import { ref } from 'vue';
import ChannelSelect from './components/ChannelSelect.vue';
import { artGetListService, artDelService } from '@/api/article.js';
import { formatTime } from '@/utils/format.js';
import ArticleEdit from './components/ArticleEdit.vue';
const articleList = ref([]) // 文章列表
const total = ref(0) //总条数
const loading = ref(false) // loding效果


// 定义请求参数对象
const params = ref({
    pagenum: 1, // 当前页
    pagesize: 5, // 当前生效的每页条数
    cate_id: '',
    state: ''
})

// 基于params参数，获取文章列表
const getArticleList = async () => {
    loading.value = true
    const res = await artGetListService(params.value)
    articleList.value = res.data.data
    total.value = res.data.total
    loading.value = false
}
getArticleList()

// 处理分页逻辑
/* 如果每页条数改变，比如修改成2，那么请求的数据接口参数就是{pagenum:1,(回到第一页，因为每页条数改变，之前访问的页大概率不存在),pagesize:2(修改后的每页条数)}。
如果翻页，参数接口就是{pagenum:(对应页码),pagesize:2(用上次设置的每条页数)} */
//  改每页条数 → pagenum 归 1、pagesize 更新；
//  翻页 → 只改 pagenum，pagesize 沿用上次的值；
//  两种情况下 cate_id / state 都原样带着一起传。
const onSizeChange = size => {
    // console.log('当前每页条数', size);
    // 只要是每条页数变化了，那么原本正在访问的当前页意义不大了,数据大概率已经不在那一页了
    // 重新从第一页渲染即可
    params.value.pagenum = 1
    params.value.pagesize = size
    // 基于最新的当前页 和 每页条数，渲染数据
    getArticleList()
}
const onCurrentChange = page => {
    // console.log('页码变化了', page);
    // 更新当前页
    params.value.pagenum = page
    // 基于最新的当前页，渲染数据
    getArticleList()

}

// 搜索逻辑 => 按照最新的条件，重新检索，从第一页开始展示
const onSearch = () => {
    params.value.pagenum = 1 //重置页面
    getArticleList()
}
// 重置的逻辑 => 将筛选条件清空，重新检索，从第一页开始展示
const onReset = () => {
    params.value.pagenum = 1 //重置页面
    params.value.cate_id = ''
    params.value.state = ''
    getArticleList()
}

const articleEditRef = ref()
// 添加逻辑
const onAddArticle = () => {
    articleEditRef.value.open({})
}
// 编辑逻辑
const onEditArticle = (row) => {
    // console.log(row);
    articleEditRef.value.open(row)

}
// 删除逻辑
const onDeleteArticle = async (row) => {
    console.log(row.id);
    await ElMessageBox.confirm('你确认要删除该分类么', '温馨提示', {
        type: 'warning',
        confirmButtonText: '确认',
        cancelButtonText: '取消',
    })
    await artDelService(row.id)
    console.log('删除成功');
    // 重新渲染列表
    getArticleList()
}

// 添加或者编辑 成功的回调
const onSuccess = (type) => {
    if (type == 'add') {
        // 如果是添加，最好渲染最后一页
        const lastPage = Math.ceil((total.value + 1) / params.value.pagesize)
        // 更新成最大页码数,再渲染
        params.value.pagenum = lastPage
        getArticleList()
    }
    // 如果是编辑，直接渲染当前页即可
    getArticleList()
}
const cateId = ref(25043)
</script>



<template>
    <page-container title="文章管理">
        <template #extra>
            <el-button type="primary" @click="onAddArticle">发布文章</el-button>
        </template>

        <!-- 表单区域 -->
        <el-form inline>
            <el-form-item label="文章分类:" style="width: 160px">
                <!-- Vue2 => v-model "value 和 @input 的简写" -->
                <!-- Vue3 => v-model :modelValue 和 @update:modelValue 的简写-->
                <!-- <ChannelSelect v-model:modelValue="params.cate_id"></ChannelSelect> -->

                <!-- Vue3 => v-model:cid   :cil 和 @update:cid 的简写 -->
                <ChannelSelect v-model:cid="params.cate_id"></ChannelSelect>
            </el-form-item>
            <el-form-item label="发布状态:" style="width: 160px">
                <!-- 这里后台标记发布状态，就是通过中文标记的，已发布 / 草稿 -->
                <el-select v-model="params.state">
                    <el-option label="已发布" value="已发布"></el-option>
                    <el-option label="草稿" value="草稿"></el-option>
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="onSearch">搜索</el-button>
                <el-button @click="onReset">重置</el-button>
            </el-form-item>
        </el-form>

        <!-- 表格区域 -->
        <el-table :data="articleList" v-loading="loading">
            <el-table-column label="文章标题" prop="title">
                <template #default="{ row }">
                    <el-link type="primary" underline="never">{{ row.title }}</el-link>
                </template>
            </el-table-column>
            <el-table-column label="分类" prop="cate_name"></el-table-column>
            <el-table-column label="发表时间" prop="pub_date">
                <template #default="{ row }">
                    {{ formatTime(row.pub_date) }}
                </template>
            </el-table-column>
            <el-table-column label="状态" prop="state"></el-table-column>

            <!-- 利用作用域插槽可以获取当前行的数据 => v-for 遍历 item -->
            <el-table-column label="操作">
                <template #default="{ row }">
                    <el-button circle plain type="primary" :icon="Edit" @click="onEditArticle(row)"></el-button>
                    <el-button circle plain type="danger" :icon="Delete" @click="onDeleteArticle(row)"></el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页区 -->
        <el-pagination v-model:current-page="params.pagenum" v-model:page-size="params.pagesize"
            :page-sizes="[2, 3, 5, 10]" :background="true" layout=",jumper,total, sizes, prev, pager, next "
            :total="total" @size-change="onSizeChange" @current-change="onCurrentChange"
            style="margin-top:20px;justify-content:flex-end;" />

        <!-- 添加编辑的抽屉 -->
        <ArticleEdit ref="articleEditRef" @success="onSuccess"></ArticleEdit>
    </page-container>
</template>

<style></style>