<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import api from '../services/api'
import { getMajors } from '../services/major.service'
const name = ref('bạn')
const majors = ref([])
const scoreCount = ref(0)
const profileReady = ref(false)
const loading = ref(true)
const notice = ref('')
onMounted(async () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    name.value = user.full_name?.split(' ').slice(-1)[0] || 'bạn'
    const [majorRes, scoreRes, profileRes] = await Promise.allSettled([getMajors(), api.get('/scores'), api.get('/profiles')])
    if (majorRes.status === 'fulfilled') majors.value = majorRes.value.data || []
    if (scoreRes.status === 'fulfilled') scoreCount.value = scoreRes.value.data.total || 0
    profileReady.value = profileRes.status === 'fulfilled' && profileRes.value.data.success
    if (majorRes.status === 'rejected') notice.value = 'Chưa tải được danh mục ngành. Hãy kiểm tra kết nối hệ thống.'
  } finally { loading.value = false }
})
</script>

<template>
  <div class="page-content">
    <section class="welcome-banner"><div class="welcome-copy"><span class="eyebrow eyebrow-on-dark">HÀNH TRÌNH CỦA BẠN, BẮT ĐẦU TỪ ĐÂY</span><h2>Chào {{ name }},<br>mình cùng tìm hiểu nhé.</h2><p>Không cần chọn ngay hôm nay. Bắt đầu bằng việc hiểu rõ hơn về mình.</p><RouterLink class="button button-light" to="/recommendations">Khám phá ngành phù hợp <span>→</span></RouterLink></div><div class="welcome-art"><div class="sun"></div><div class="hill hill-back"></div><div class="hill hill-front"></div><span class="art-star star-one">✦</span><span class="art-star star-two">✳</span><div class="path-line"></div></div><span class="banner-index">01 — YOUR JOURNEY</span></section>
    <p v-if="notice" class="inline-alert">{{ notice }}</p>
    <section class="section-heading"><div><span class="eyebrow">LỘ TRÌNH KHÁM PHÁ</span><h2>Mỗi bước giúp bạn hiểu mình hơn</h2></div><span class="section-count">03 BƯỚC</span></section>
    <div class="step-grid"><RouterLink to="/profile" class="step-card"><div class="step-top"><span class="step-number">01</span><span class="step-icon icon-peach">◎</span></div><h3>Chia sẻ một chút về bạn</h3><p>Cho biết trường và khối lớp để bắt đầu xây dựng hồ sơ.</p><span class="step-status" :class="profileReady ? 'status-done' : ''">{{ profileReady ? 'HỒ SƠ ĐÃ CẬP NHẬT' : 'HỒ SƠ HỌC SINH' }} <b>↗</b></span></RouterLink><RouterLink to="/scores" class="step-card"><div class="step-top"><span class="step-number">02</span><span class="step-icon icon-lime">▤</span></div><h3>Ghi nhận thế mạnh học tập</h3><p>Điểm số giúp nhìn thấy những môn bạn đang tự tin.</p><span class="step-status">{{ scoreCount }} MÔN ĐÃ NHẬP <b>↗</b></span></RouterLink><RouterLink to="/interests" class="step-card"><div class="step-top"><span class="step-number">03</span><span class="step-icon icon-lilac">✳</span></div><h3>Khám phá điều bạn thích</h3><p>Chọn hoạt động và kỹ năng khiến bạn thấy hứng thú.</p><span class="step-status">SỞ THÍCH & THẾ MẠNH <b>↗</b></span></RouterLink></div>
    <section class="discover-heading"><div><span class="eyebrow">THƯ VIỆN NGÀNH HỌC</span><h2>Một vài ngành để bạn bắt đầu tìm hiểu</h2></div><RouterLink to="/majors">Xem toàn bộ {{ majors.length }} ngành <b>→</b></RouterLink></section>
    <div v-if="loading" class="loading-card">Đang tải danh sách ngành…</div><div v-else-if="!majors.length" class="empty-admissions">Chưa có ngành học trong danh mục. Hãy chạy database/schema.sql để thêm dữ liệu mẫu.</div><div v-else class="dashboard-major-grid"><RouterLink v-for="major in majors.slice(0, 3)" :key="major.major_id" :to="`/majors/${major.major_id}`" class="dashboard-major-card"><span class="eyebrow">{{ major.major_group || 'NGÀNH HỌC' }} · {{ major.major_code }}</span><h3>{{ major.major_name }}</h3><p>{{ major.description }}</p><span class="dashboard-card-link">Đọc thông tin ngành <b>↗</b></span></RouterLink></div>
    <section class="bottom-row"><div class="note-panel"><span class="note-spark">✦</span><div><strong>Không có một đáp án duy nhất</strong><p>Danh sách gợi ý là điểm khởi đầu để bạn đọc thêm, trò chuyện và tự cân nhắc.</p></div><RouterLink to="/recommendations" aria-label="Xem gợi ý">→</RouterLink></div><RouterLink to="/majors" class="catalog-panel"><div><span class="eyebrow">THƯ VIỆN</span><strong>{{ loading ? '…' : majors.length }} ngành học</strong><small>Chọn để xem thông tin chi tiết</small></div><span class="catalog-icon">⌕</span></RouterLink></section>
    <footer class="page-foot">THÔNG TIN TUYỂN SINH LÀ DỮ LIỆU THAM KHẢO · HÃY KIỂM TRA NGUỒN CHÍNH THỨC</footer>
  </div>
</template>
