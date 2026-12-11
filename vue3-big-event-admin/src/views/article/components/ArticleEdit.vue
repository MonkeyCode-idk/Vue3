<script setup>
import ChannelSelect from './ChannelSelect.vue';
import { ref } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { artPublishService, artGetDetailService, artEditService } from '@/api/article.js';
import { ElMessage } from 'element-plus';
import { baseURL } from '@/utils/request.js';
import axios from 'axios'

// 控制抽屉的显示隐藏
const visibleDrawer = ref(false)

// 抽屉数据回显loding效果
const loading = ref(false)
const emit = defineEmits(['success'])

// 默认数据
const defalutForm = {
    title: '', //标题
    cate_id: '', // 分类id
    cover_img: '', // 封面图片 file 对象
    content: '', // string 内容
    state: '' // 状态
}

// 准备数据
const formModel = ref({
    ...defalutForm
})

// 图片上传相关逻辑
const imgUrl = ref('')
const onSelectFile = (uploadFile) => {
    imgUrl.value = URL.createObjectURL(uploadFile.raw) //预览图片
    // console.log(uploadFile);
    // 立刻将图片对象，存入 formMode.value.cover_img 将来用于提交
    formModel.value.cover_img = uploadFile.raw
}

// 提交
const onPublish = async (state) => {
    // 将已发布还是草稿状态,存入 formModel
    formModel.value.state = state
    // 注意：当前接口需要的是formData对象
    // 将对象 => 转换成 => formData对象
    const fd = new FormData()
    for (let key in formModel.value) {
        fd.append(key, formModel.value[key])
    }
    // 发请求
    if (formModel.value.id) {
        // 编辑操作
        // console.log('编辑操作');
        await artEditService(fd)
        ElMessage.success('修改成功')
        visibleDrawer.value = false
        emit('success', 'edit')

    } else {
        // 添加操作
        await artPublishService(fd)
        ElMessage.success('添加成功')
        visibleDrawer.value = false
        // 通知到父组件，添加成功了
        emit('success', 'add')
    }
}
// 组件对外暴露一个方法 open，基于open传来的参数，区分添加还是编辑
// open({}) => 表单无需渲染,说明是添加
// open({id,...,...}) => 表单需要渲染，说明是编辑
// open调用后，可以打开抽屉
const editorRef = ref()
const open = async (row) => {
    // 先重置
    formModel.value = { ...defalutForm }
    imgUrl.value = ''
    editorRef.value?.setHTML('')
    if (row.id) {
        visibleDrawer.value = true
        loading.value = true
        // 需要基于 row.id 发送请求，获取编辑对应的详情数据，进行回显
        // console.log('编辑回显');
        const res = await artGetDetailService(row.id)
        // console.log(res.data);
        formModel.value = res.data.data
        loading.value = false          // 数据已就位，先关 loading
        // 图片需要单独处理回显
        imgUrl.value = baseURL + formModel.value.cover_img
        // 注意：提交给后台，需要的数据格式，是file对象格式
        // 需要将网络地址 => 转换成 file对象，存储起来,将来便于提交
        const file = await imageUrlToFile(imgUrl.value, formModel.value.cover_img)
        formModel.value.cover_img = file
    } else {
        visibleDrawer.value = true
        formModel.value = { ...defalutForm } //基于默认的数据，重置form数据
        // 这里重置了表单的数据，但是图片上传img地址，富文本编辑器内容 => 需要手动重置
        imgUrl.value = ''
        await nextTick()
        editorRef.value?.setHTML('')
        console.log('添加');
    }

    // console.log(row);
}
// 将网络图片地址转换为File对象
async function imageUrlToFile(url, fileName) {
    try {
        // 第一步：使用axios获取网络图片数据
        const response = await axios.get(url, { responseType: 'arraybuffer' });
        const imageData = response.data;

        // 第二步：将图片数据转换为Blob对象
        const blob = new Blob([imageData], { type: response.headers['content-type'] });

        // 第三步：创建一个新的File对象
        const file = new File([blob], fileName, { type: blob.type });

        return file;
    } catch (error) {
        console.error('将图片转换为File对象时发生错误:', error);
        throw error;
    }
}
defineExpose({
    open
})
</script>

<template>
    <el-drawer v-model="visibleDrawer" :title="formModel.id ? '编辑文章' : '添加文章'" direction="rtl" size="50%">
        <!-- 发表文章表单 -->
        <el-form v-loading="loading" :model="formModel" ref="formRef" label-width="100px">
            <el-form-item label="文章标题" prop="title">
                <el-input v-model="formModel.title" placeholder="请输入标题"></el-input>
            </el-form-item>
            <el-form-item label="文章分类" prop="cate_id">
                <ChannelSelect v-model="formModel.cate_id" width="100%"></ChannelSelect>
            </el-form-item>
            <el-form-item label="文章封面" prop="cover_img">
                <!-- 此处需要关闭 element-plus 的自动上传，不需要配置 action 等参数
                    只需要做前端本地预览图片即可，无需在提交之前上传图片
                    语法:URL.createObjectUrl(...) 创建本地预览的地址，来预览 
                -->
                <el-upload class="avatar-uploader" :show-file-list="false" :auto-upload="false"
                    :on-change="onSelectFile">
                    <img v-if="imgUrl" :src="imgUrl" class="avatar" />
                    <el-icon v-else class="avatar-uploader-icon">
                        <Plus />
                    </el-icon>
                </el-upload>
            </el-form-item>
            <el-form-item label="文章内容" prop="content">
                <div class="editor">
                    <quill-editor ref="editorRef" theme="snow" v-model:content="formModel.content"
                        content-type="html"></quill-editor>
                </div>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="onPublish('已发布')">发布</el-button>
                <el-button type="info" @click="onPublish('草稿')">草稿</el-button>
            </el-form-item>
        </el-form>
    </el-drawer>
</template>

<style lang="scss" scoped>
.avatar-uploader {
    :deep() {
        .avatar {
            width: 178px;
            height: 178px;
            display: block;
            object-fit: contain;
            /* 完整显示原图，多余区域留白，不变形 */
            background: #f5f7fa;
            /* 可选，留白区域背景色 */
        }

        .el-upload {
            border: 1px dashed var(--el-border-color);
            border-radius: 6px;
            cursor: pointer;
            position: relative;
            overflow: hidden;
            transition: var(--el-transition-duration-fast);
        }

        .el-upload:hover {
            border-color: var(--el-color-primary);
        }

        .el-icon.avatar-uploader-icon {
            font-size: 28px;
            color: #8c939d;
            width: 178px;
            height: 178px;
            text-align: center;
        }
    }
}

.editor {
    width: 100%;

    :deep(.ql-editor) {
        min-height: 200px;
    }
}
</style>