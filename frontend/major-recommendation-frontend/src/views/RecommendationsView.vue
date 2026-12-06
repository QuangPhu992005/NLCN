<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js'
import { Radar } from 'vue-chartjs'
import api from '../services/api'
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)
const rows = ref([])
const interests = ref([])
const loading = ref(true)
const error = ref('')
const radarData = computed(() => ({ labels: ['Khám phá', 'Sáng tạo', 'Kết nối', 'Khởi xướng', 'Thực hành', 'Hệ thống'], datasets: [{ label: 'Sở thích của bạn', data: ['investigative','artistic','social','enterprising','realistic','conventional'].map(key => interests.value.includes(key) ? 80 : 25), backgroundColor: 'rgba(113, 133, 87, .16)', borderColor: '#718557', pointBackgroundColor: '#718557', borderWidth: 2 }] }))
const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: '#e8e7df' }, angleLines: { color: '#e8e7df' }, pointLabels: { color: '#74766d', font: { family: 'Segoe UI, Arial, sans-serif', size: 11 } } } } }
onMounted(async () => { try { const [recommendations, preferences] = await Promise.all([api.get('/recommendations'), api.get('/preferences')]); rows.value = recommendations.data.data || []; interests.value = preferences.data.data.interest_tags || [] } catch (e) { error.value = e.response?.data?.message || 'Chưa thể tạo gợi ý. Hãy nhập điểm và lưu sở thích trước.' } finally { loading.value = false } })
function scoreTone(score) { return score >= 75 ? 'score-high' : score >= 55 ? 'score-mid' : 'score-low' }
</script>

<template>
  <div class="page-content recommendations-page"><section class="results-hero"><div><span class="eyebrow eyebrow-on-dark">GỢI Ý TỪ HỒ SƠ CỦA BẠN</span><h2>Một vài hướng đi<br>đáng để khám phá.</h2><p>Những kết quả này đối chiếu điểm học tập, sở thích và thế mạnh bạn đã chia sẻ.</p></div><div class="radar-wrap"><Radar :data="radarData" :options="chartOptions" /></div></section>
    <div v-if="loading" class="loading-card">Đang phân tích hồ sơ của bạn…</div><div v-else-if="error" class="empty-state"><div class="empty-symbol">✧</div><h3>Chưa đủ thông tin để tạo gợi ý</h3><p>{{ error }}</p><div class="empty-actions"><RouterLink class="button button-outline" to="/scores">Cập nhật điểm</RouterLink><RouterLink class="button button-primary" to="/interests">Chia sẻ sở thích <span>→</span></RouterLink></div></div><template v-else><div class="results-heading"><div><span class="eyebrow">DANH SÁCH THAM KHẢO</span><h3>{{ rows.length }} ngành có thể bạn muốn tìm hiểu</h3></div><span class="result-caption">Sắp xếp theo mức độ tương thích</span></div><div class="result-list"><article v-for="(major, index) in rows" :key="major.major_id" class="result-card"><div class="result-rank">{{ String(index + 1).padStart(2, '0') }}<span>{{ index === 0 ? 'GỢI Ý NỔI BẬT' : 'GỢI Ý' }}</span></div><div class="result-info"><span class="eyebrow">{{ major.major_group || 'NGÀNH HỌC' }} · {{ major.major_code }}</span><h4>{{ major.major_name }}</h4><p>{{ major.description || 'Tìm hiểu chương trình đào tạo và cơ hội nghề nghiệp của ngành này.' }}</p><div class="reason-pills"><span>Học tập {{ Number(major.academic_score).toFixed(0) }}%</span><span>Sở thích {{ Number(major.preference_score).toFixed(0) }}%</span></div></div><div class="result-score"><div class="score-ring" :class="scoreTone(Number(major.final_score))"><strong>{{ Number(major.final_score).toFixed(0) }}</strong><small>/100</small></div><span>ĐỘ PHÙ HỢP</span></div></article></div><p class="results-disclaimer">Mức phù hợp là kết quả tham khảo dựa trên dữ liệu bạn nhập. Hãy đọc thêm về ngành, đối chiếu thông tin tuyển sinh chính thức và trao đổi với người tư vấn.</p></template>
  </div>
</template>
