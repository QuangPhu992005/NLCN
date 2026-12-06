<script setup>
import { computed, onMounted, ref } from 'vue'
import api from '../services/api'
const interestOptions = [
  { key: 'investigative', title: 'Tìm hiểu & khám phá', text: 'Thích đặt câu hỏi, tìm nguyên nhân, phân tích dữ liệu hoặc khám phá cách mọi thứ hoạt động.', icon: '⌕' },
  { key: 'artistic', title: 'Sáng tạo & biểu đạt', text: 'Thích thiết kế, viết, tạo nội dung, kể chuyện hoặc thể hiện ý tưởng theo cách riêng.', icon: '✳' },
  { key: 'social', title: 'Kết nối & hỗ trợ', text: 'Thích lắng nghe, hướng dẫn, chăm sóc hoặc cùng người khác giải quyết vấn đề.', icon: '♡' },
  { key: 'enterprising', title: 'Khởi xướng & thuyết phục', text: 'Thích trình bày ý tưởng, tổ chức hoạt động, dẫn dắt nhóm hoặc tạo dự án mới.', icon: '↗' },
  { key: 'realistic', title: 'Thực hành & chế tạo', text: 'Thích làm việc với công cụ, thiết bị, thí nghiệm, thiên nhiên hoặc sản phẩm thực tế.', icon: '⌘' },
  { key: 'conventional', title: 'Sắp xếp & hệ thống', text: 'Thích làm việc có quy trình, tổ chức thông tin, kiểm tra chi tiết hoặc lập kế hoạch.', icon: '▦' },
]
const skillOptions = [
  { key: 'analysis', title: 'Phân tích', text: 'Nhìn ra quy luật và tìm cách giải quyết vấn đề.' },
  { key: 'communication', title: 'Giao tiếp', text: 'Diễn đạt ý tưởng và lắng nghe người khác.' },
  { key: 'creativity', title: 'Sáng tạo', text: 'Nghĩ ra cách tiếp cận hoặc sản phẩm mới.' },
  { key: 'technology', title: 'Công nghệ', text: 'Tìm hiểu và sử dụng công cụ số.' },
  { key: 'organization', title: 'Tổ chức', text: 'Sắp xếp công việc và theo dõi tiến độ.' },
  { key: 'care', title: 'Thấu cảm', text: 'Quan tâm và phối hợp với mọi người.' },
]
const interests = ref([])
const skills = ref([])
const loading = ref(true)
const saving = ref(false)
const message = ref('')
const error = ref('')
const progress = computed(() => Math.round((interests.value.length / interestOptions.length) * 100))
function toggle(list, key) { const i = list.indexOf(key); if (i >= 0) list.splice(i, 1); else list.push(key) }
onMounted(async () => { try { const { data } = await api.get('/preferences'); interests.value = data.data.interest_tags || []; skills.value = data.data.skill_tags || [] } catch (e) { error.value = e.response?.data?.message || 'Chưa tải được hồ sơ sở thích.' } finally { loading.value = false } })
async function save() { error.value = ''; message.value = ''; if (!interests.value.length || !skills.value.length) { error.value = 'Chọn ít nhất một sở thích và một thế mạnh để lưu.'; return } saving.value = true; try { const { data } = await api.post('/preferences', { interest_tags: interests.value, skill_tags: skills.value }); interests.value = data.data.interest_tags; skills.value = data.data.skill_tags; message.value = 'Đã lưu hồ sơ sở thích và thế mạnh.' } catch (e) { error.value = e.response?.data?.message || 'Chưa thể lưu. Vui lòng thử lại.' } finally { saving.value = false } }
</script>

<template>
  <div class="page-content interests-page"><div class="page-intro"><div><span class="eyebrow">BƯỚC 03 · TỰ KHÁM PHÁ</span><h2>Điều gì khiến bạn tò mò?</h2><p>Chọn những mô tả gần với bạn. Không có đáp án đúng hay sai.</p></div><div class="progress-ring"><strong>{{ progress }}%</strong><span>đã chọn</span></div></div>
    <div v-if="loading" class="loading-card">Đang tải hồ sơ của bạn…</div><template v-else><section class="choice-section"><div class="choice-heading"><div><span class="eyebrow">01 — SỞ THÍCH</span><h3>Hoạt động bạn thấy hứng thú</h3></div><span>{{ interests.length }} / {{ interestOptions.length }} đã chọn</span></div><div class="interest-grid"><button v-for="option in interestOptions" :key="option.key" class="choice-card" :class="{ selected: interests.includes(option.key) }" type="button" @click="toggle(interests, option.key)"><span class="choice-icon">{{ option.icon }}</span><span class="choice-check">{{ interests.includes(option.key) ? '✓' : '+' }}</span><strong>{{ option.title }}</strong><small>{{ option.text }}</small></button></div></section><section class="choice-section skills-section"><div class="choice-heading"><div><span class="eyebrow">02 — THẾ MẠNH</span><h3>Kỹ năng bạn muốn phát huy</h3></div><span>{{ skills.length }} đã chọn</span></div><div class="skill-grid"><button v-for="option in skillOptions" :key="option.key" class="skill-choice" :class="{ selected: skills.includes(option.key) }" type="button" @click="toggle(skills, option.key)"><span>{{ skills.includes(option.key) ? '✓' : '+' }}</span><strong>{{ option.title }}</strong><small>{{ option.text }}</small></button></div></section><div class="form-feedback"><p v-if="error" class="form-error">{{ error }}</p><p v-if="message" class="form-success">{{ message }}</p></div><div class="save-row"><p>Gợi ý được tính dựa trên lựa chọn bạn cung cấp và có thể thay đổi khi bạn cập nhật hồ sơ.</p><button class="button button-primary" :disabled="saving" @click="save">{{ saving ? 'Đang lưu…' : 'Lưu lựa chọn' }} <span>→</span></button></div></template>
  </div>
</template>
