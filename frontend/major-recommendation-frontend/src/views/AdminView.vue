<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import api from '../services/api'

const tab = ref('overview')
const summary = ref({})
const programs = ref([])
const users = ref([])
const search = ref('')
const userSearch = ref('')
const editingCode = ref('')
const editingMajorId = ref(0)
const editingMajorProgramCode = ref('')
const showCreateProgram = ref(false)
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const notice = ref('')
const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
const draft = reactive({ program_name: '', program_type: 'Đại trà', study_location: '', quota: 0, combinations_by_method: {}, official_url: '' })
const combinationsJson = ref('{}')
const createCombinationsJson = ref('{}')
const createWeightsJson = ref('{"MATH":0.8}')
const createTags = reactive({ interests: 'investigative, realistic', skills: 'analysis, technology' })
const newProgram = reactive({ program_code: '', program_name: '', catalog_year: 2026, program_type: 'Đại trà', study_location: 'Cần Thơ', quota: 0, combinations_by_method: {}, official_url: 'https://tuyensinh.ctu.edu.vn/', major_code: '', major_name: '', major_group: '', description: '', interest_tags: [], skill_tags: [], subject_weights: {}, admission_year: 2026, method: 'Điểm chuẩn trúng tuyển đợt 1', cutoff_score: '', score_note: '', source_url: 'https://tuyensinh.ctu.edu.vn/' })
const majorDraft = reactive({ major_name: '', major_group: '', description: '', interest_tags: [], skill_tags: [] })
const interestChoices = ['investigative', 'artistic', 'social', 'enterprising', 'realistic', 'conventional']
const skillChoices = ['analysis', 'communication', 'creativity', 'technology', 'organization']
const admission = reactive({ admission_year: 2026, method: 'Điểm chuẩn trúng tuyển đợt 1', cutoff_score: '', score_note: '', source_url: 'https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf' })

const filteredPrograms = computed(() => {
  const q = search.value.trim().toLocaleLowerCase('vi')
  if (!q) return programs.value
  return programs.value.filter(p => `${p.program_code} ${p.program_name} ${p.major_name}`.toLocaleLowerCase('vi').includes(q))
})
const filteredUsers = computed(() => {
  const q = userSearch.value.trim().toLocaleLowerCase('vi')
  if (!q) return users.value
  return users.value.filter(u => `${u.full_name} ${u.email} ${u.username}`.toLocaleLowerCase('vi').includes(q))
})

async function loadAll() {
  loading.value = true
  error.value = ''
  try {
    const [s, p, u] = await Promise.all([api.get('/admin/summary'), api.get('/admin/programs'), api.get('/admin/users')])
    summary.value = s.data.data
    programs.value = p.data.data
    users.value = u.data.data
  } catch (e) {
    error.value = e.response?.data?.message || 'Không thể tải dữ liệu quản trị.'
  } finally { loading.value = false }
}
function editProgram(program) {
  notice.value = ''; error.value = ''
  if (editingCode.value === program.program_code) { editingCode.value = ''; return }
  editingCode.value = program.program_code
  Object.assign(draft, {
    program_name: program.program_name,
    program_type: program.program_type,
    study_location: program.study_location,
    quota: Number(program.quota),
    combinations_by_method: program.combinations_by_method,
    official_url: program.official_url,
  })
  combinationsJson.value = JSON.stringify(program.combinations_by_method || {}, null, 2)
  Object.assign(admission, {
    admission_year: Number(program.admission_year || new Date().getFullYear()),
    method: program.admission_method || 'Điểm chuẩn trúng tuyển đợt 1',
    cutoff_score: program.cutoff_score == null ? '' : Number(program.cutoff_score),
    score_note: program.score_note || '',
    source_url: program.score_source_url || 'https://tuyensinh.ctu.edu.vn/',
  })
}
async function saveProgram(program) {
  error.value = ''; notice.value = ''; saving.value = true
  try {
    draft.combinations_by_method = JSON.parse(combinationsJson.value)
    const { data } = await api.put(`/admin/programs/${encodeURIComponent(program.program_code)}`, draft)
    Object.assign(program, data.data)
    notice.value = `Đã cập nhật ${program.program_code}.`
  } catch (e) {
    error.value = e.response?.data?.message || (e instanceof SyntaxError ? 'JSON tổ hợp xét tuyển chưa đúng định dạng.' : 'Không thể lưu chương trình.')
  } finally { saving.value = false }
}
async function saveAdmission(program) {
  error.value = ''; notice.value = ''; saving.value = true
  try {
    const { data } = await api.put(`/admin/programs/${encodeURIComponent(program.program_code)}/admission`, admission)
    Object.assign(program, {
      admission_year: data.data.admission_year,
      cutoff_score: Number(data.data.cutoff_score),
      admission_method: data.data.method,
      score_note: data.data.score_note,
      score_source_url: data.data.source_url,
    })
    notice.value = `Đã lưu điểm chuẩn ${program.program_code} năm ${data.data.admission_year}.`
  } catch (e) { error.value = e.response?.data?.message || 'Không thể lưu điểm chuẩn.' }
  finally { saving.value = false }
}
async function saveNewProgram() {
  error.value = ''; notice.value = ''; saving.value = true
  try {
    newProgram.combinations_by_method = JSON.parse(createCombinationsJson.value)
    newProgram.subject_weights = JSON.parse(createWeightsJson.value)
    newProgram.interest_tags = createTags.interests.split(',').map(x => x.trim()).filter(Boolean)
    newProgram.skill_tags = createTags.skills.split(',').map(x => x.trim()).filter(Boolean)
    const { data } = await api.post('/admin/programs', newProgram)
    notice.value = data.message
    showCreateProgram.value = false
    await loadAll()
  } catch (e) { error.value = e.response?.data?.message || (e instanceof SyntaxError ? 'JSON tổ hợp hoặc trọng số môn học chưa đúng.' : 'Không thể thêm chương trình.') }
  finally { saving.value = false }
}
function editMajor(program) {
  if (editingMajorProgramCode.value === program.program_code) {
    editingMajorId.value = 0
    editingMajorProgramCode.value = ''
    return
  }
  editingMajorId.value = program.major_id
  editingMajorProgramCode.value = program.program_code
  Object.assign(majorDraft, {
    major_name: program.major_name,
    major_group: program.major_group || '',
    description: program.major_description || '',
    interest_tags: [...(program.interest_tags || [])],
    skill_tags: [...(program.skill_tags || [])],
  })
}
async function saveMajor(program) {
  error.value = ''; notice.value = ''; saving.value = true
  try {
    const { data } = await api.put(`/admin/majors/${program.major_id}`, majorDraft)
    programs.value.filter(p => p.major_id === program.major_id).forEach(p => Object.assign(p, {
      major_name: data.data.major_name, major_group: data.data.major_group,
      major_description: data.data.description, interest_tags: data.data.interest_tags, skill_tags: data.data.skill_tags,
    }))
    notice.value = 'Đã cập nhật thông tin ngành.'
    editingMajorId.value = 0
    editingMajorProgramCode.value = ''
  } catch (e) { error.value = e.response?.data?.message || 'Không thể cập nhật ngành.' }
  finally { saving.value = false }
}
async function toggleMajor(program) {
  error.value = ''; notice.value = ''
  try {
    const { data } = await api.patch(`/admin/majors/${program.major_id}/status`, { is_active: !program.major_active })
    programs.value.filter(p => p.major_id === program.major_id).forEach(p => { p.major_active = data.data.is_active })
    notice.value = data.message
  } catch (e) { error.value = e.response?.data?.message || 'Không thể cập nhật trạng thái ngành.' }
}
async function toggleUser(user) {
  error.value = ''; notice.value = ''
  try {
    const { data } = await api.patch(`/admin/users/${user.user_id}/status`, { is_active: !user.is_active })
    user.is_active = data.data.is_active
    notice.value = data.message
  } catch (e) { error.value = e.response?.data?.message || 'Không thể cập nhật tài khoản.' }
}
onMounted(loadAll)
</script>

<template>
  <div class="page-content admin-page">
    <section class="admin-hero">
      <div><span class="eyebrow">KHU VỰC QUẢN TRỊ</span><h2>Quản lý dữ liệu<br>hướng nghiệp.</h2><p>Cập nhật danh mục tuyển sinh và theo dõi hoạt động hệ thống.</p></div>
      <span class="admin-badge">ADMIN · {{ currentUser?.full_name || 'Quản trị viên' }}</span>
    </section>
    <div v-if="error" class="admin-alert error">{{ error }}</div>
    <div v-if="notice" class="admin-alert success">{{ notice }}</div>
    <div class="admin-tabs" role="tablist">
      <button :class="{ active: tab==='overview' }" @click="tab='overview'">Tổng quan</button>
      <button :class="{ active: tab==='programs' }" @click="tab='programs'">Ngành & tuyển sinh</button>
      <button :class="{ active: tab==='users' }" @click="tab='users'">Tài khoản</button>
      <button class="admin-refresh" @click="loadAll">↻ Làm mới</button>
    </div>
    <div v-if="loading" class="loading-card">Đang tải dữ liệu quản trị…</div>
    <template v-else>
      <section v-if="tab==='overview'" class="admin-stats-grid">
        <article class="admin-stat"><span>Tài khoản học sinh đang hoạt động</span><strong>{{ summary.active_students ?? 0 }}</strong><small>{{ summary.total_users ?? 0 }} tài khoản tổng cộng</small></article>
        <article class="admin-stat"><span>Hồ sơ học sinh</span><strong>{{ summary.student_profiles ?? 0 }}</strong><small>Hồ sơ đã tạo trong hệ thống</small></article>
        <article class="admin-stat"><span>Nhóm ngành</span><strong>{{ summary.total_majors ?? 0 }}</strong><small>Đang dùng trong thư viện và gợi ý</small></article>
        <article class="admin-stat"><span>Chương trình tuyển sinh</span><strong>{{ summary.total_programs ?? 0 }}</strong><small>{{ summary.scores_2026 ?? 0 }} điểm chuẩn năm 2026</small></article>
        <div class="admin-note"><strong>Dữ liệu tuyển sinh cần có nguồn</strong><p>Khi cập nhật chương trình hoặc điểm chuẩn, lưu kèm đường dẫn văn bản chính thức. Trọng số gợi ý của hệ thống là dữ liệu tham khảo riêng.</p><small>Cập nhật danh mục gần nhất: {{ summary.last_catalog_update ? new Date(summary.last_catalog_update).toLocaleDateString('vi-VN') : 'Chưa có' }}</small></div>
      </section>

      <section v-else-if="tab==='programs'" class="admin-panel">
        <div class="admin-panel-heading"><div><span class="eyebrow">DANH MỤC ĐẠI HỌC CẦN THƠ</span><h3>{{ programs.length }} chương trình</h3></div><div class="admin-panel-tools"><input v-model="search" type="search" placeholder="Tìm mã hoặc tên ngành…"><button class="button button-primary" @click="showCreateProgram=!showCreateProgram">{{ showCreateProgram ? 'Đóng biểu mẫu' : '+ Thêm chương trình' }}</button></div></div>
        <form v-if="showCreateProgram" class="admin-create-form" @submit.prevent="saveNewProgram">
          <span class="eyebrow wide">THÊM CHƯƠNG TRÌNH / NHÓM NGÀNH MỚI</span>
          <label>Mã chương trình<input v-model="newProgram.program_code" placeholder="7489999" required></label><label>Tên chương trình<input v-model="newProgram.program_name" required></label>
          <label>Mã nhóm ngành<input v-model="newProgram.major_code" placeholder="CTU-7489999" required></label><label>Tên nhóm ngành<input v-model="newProgram.major_name" required></label>
          <label>Nhóm lĩnh vực<input v-model="newProgram.major_group" required></label><label>Loại chương trình<select v-model="newProgram.program_type"><option>Đại trà</option><option>Chất lượng cao</option><option>Tiên tiến</option></select></label>
          <label>Mô tả ngành<input v-model="newProgram.description"></label><label>Cơ sở học<input v-model="newProgram.study_location" required></label>
          <label>Chỉ tiêu<input v-model.number="newProgram.quota" type="number" min="0" required></label><label>Năm danh mục<input v-model.number="newProgram.catalog_year" type="number" min="2000" max="2100" required></label>
          <label class="wide">Tổ hợp theo phương thức (JSON)<textarea v-model="createCombinationsJson" rows="4"></textarea></label>
          <label class="wide">Môn học và trọng số (JSON, mã môn như MATH / ENGLISH)<textarea v-model="createWeightsJson" rows="2"></textarea></label>
          <label>Sở thích (các mã, cách nhau bằng dấu phẩy)<input v-model="createTags.interests" placeholder="investigative, realistic"></label><label>Kỹ năng (các mã, cách nhau bằng dấu phẩy)<input v-model="createTags.skills" placeholder="analysis, technology"></label>
          <label class="wide">Nguồn danh mục<input v-model="newProgram.official_url" type="url" required></label>
          <label>Năm điểm chuẩn (để trống nếu chưa có)<input v-model.number="newProgram.admission_year" type="number" min="2000" max="2100"></label><label>Điểm chuẩn (để trống nếu chưa có)<input v-model="newProgram.cutoff_score" type="number" min="0" max="30" step="0.01"></label>
          <label>Phương thức điểm<input v-model="newProgram.method"></label><label>Nguồn điểm chuẩn<input v-model="newProgram.source_url" type="url"></label>
          <button class="button button-primary wide" :disabled="saving">{{ saving ? 'Đang thêm…' : 'Lưu chương trình' }}</button>
        </form>
        <div class="admin-program-list">
          <article v-for="program in filteredPrograms" :key="program.program_code" class="admin-program-row">
            <div class="admin-program-summary"><div><span class="program-code">{{ program.program_code }} · {{ program.program_type }} <i v-if="!program.major_active" class="admin-hidden-tag">Đã ẩn</i></span><h4>{{ program.program_name }}</h4><p>{{ program.major_name }} · {{ program.quota }} chỉ tiêu · {{ program.study_location }}</p></div><div class="admin-cutoff"><strong>{{ program.cutoff_score == null ? '—' : Number(program.cutoff_score).toFixed(2) }}</strong><small>Điểm chuẩn {{ program.admission_year || 'chưa có' }}</small></div><div class="admin-row-actions"><button class="button button-outline admin-edit-button" @click="editProgram(program)">{{ editingCode===program.program_code ? 'Đóng' : 'Chỉnh sửa' }}</button><button class="button button-outline admin-edit-button" @click="editMajor(program)">{{ editingMajorId===program.major_id ? 'Đóng sửa ngành' : 'Sửa ngành' }}</button><button class="button admin-edit-button" :class="program.major_active ? 'button-danger' : 'button-outline'" @click="toggleMajor(program)">{{ program.major_active ? 'Ẩn ngành' : 'Hiện ngành' }}</button></div></div>
            <form v-if="editingMajorProgramCode===program.program_code" class="admin-major-editor admin-form-grid" @submit.prevent="saveMajor(program)">
              <label>Tên nhóm ngành<input v-model="majorDraft.major_name" required></label><label>Lĩnh vực<input v-model="majorDraft.major_group"></label>
              <label class="wide">Mô tả<input v-model="majorDraft.description"></label>
              <fieldset><legend>Sở thích liên quan</legend><label v-for="tag in interestChoices" :key="tag" class="tag-option"><input v-model="majorDraft.interest_tags" type="checkbox" :value="tag">{{ tag }}</label></fieldset>
              <fieldset><legend>Kỹ năng liên quan</legend><label v-for="tag in skillChoices" :key="tag" class="tag-option"><input v-model="majorDraft.skill_tags" type="checkbox" :value="tag">{{ tag }}</label></fieldset>
              <div class="wide"><button class="button button-primary" :disabled="saving">Lưu thông tin ngành</button></div>
            </form>
            <div v-if="editingCode===program.program_code" class="admin-editor">
              <form class="admin-form-grid" @submit.prevent="saveProgram(program)">
                <label class="wide">Tên chương trình<input v-model="draft.program_name" maxlength="200" required></label>
                <label>Loại chương trình<select v-model="draft.program_type"><option>Đại trà</option><option>Chất lượng cao</option><option>Tiên tiến</option></select></label>
                <label>Chỉ tiêu<input v-model.number="draft.quota" type="number" min="0" max="10000" required></label>
                <label class="wide">Cơ sở học<input v-model="draft.study_location" maxlength="250" required></label>
                <label class="wide">Tổ hợp theo phương thức (JSON)<textarea v-model="combinationsJson" rows="5" spellcheck="false"></textarea></label>
                <label class="wide">Nguồn danh mục<input v-model="draft.official_url" type="url" required></label>
                <div class="wide admin-form-actions"><button class="button button-primary" :disabled="saving">{{ saving ? 'Đang lưu…' : 'Lưu chương trình' }}</button><small>Lưu thành công sẽ cập nhật ngày kiểm tra nguồn.</small></div>
              </form>
              <form class="admin-admission-form" @submit.prevent="saveAdmission(program)">
                <h5>Điểm chuẩn và nguồn</h5>
                <label>Năm<input v-model.number="admission.admission_year" type="number" min="2000" max="2100" required></label>
                <label>Điểm (0–30)<input v-model.number="admission.cutoff_score" type="number" min="0" max="30" step="0.01" required></label>
                <label>Phương thức<input v-model="admission.method" maxlength="200" required></label>
                <label>Ghi chú<input v-model="admission.score_note" maxlength="1000"></label>
                <label class="wide">Link văn bản chính thức<input v-model="admission.source_url" type="url" required></label>
                <button class="button button-outline" :disabled="saving">Lưu điểm chuẩn</button>
              </form>
            </div>
          </article>
          <p v-if="!filteredPrograms.length" class="empty-state">Không tìm thấy chương trình phù hợp.</p>
        </div>
      </section>

      <section v-else class="admin-panel">
        <div class="admin-panel-heading"><div><span class="eyebrow">TÀI KHOẢN</span><h3>{{ users.length }} tài khoản gần nhất</h3></div><input v-model="userSearch" type="search" placeholder="Tìm tên, email, username…"></div>
        <p class="admin-privacy-note">Chỉ hiển thị thông tin tài khoản cơ bản. Không xem mật khẩu, điểm số hay hồ sơ cá nhân.</p>
        <div class="admin-user-list"><article v-for="account in filteredUsers" :key="account.user_id" class="admin-user-row"><div class="avatar">{{ (account.full_name || 'H').slice(0,1).toUpperCase() }}</div><div class="admin-user-info"><strong>{{ account.full_name }}</strong><span>{{ account.email }} · @{{ account.username }}</span><small>{{ account.role_name }} · tạo {{ new Date(account.created_at).toLocaleDateString('vi-VN') }}</small></div><span class="account-state" :class="account.is_active ? 'is-active' : 'is-disabled'">{{ account.is_active ? 'Đang hoạt động' : 'Đã khóa' }}</span><button v-if="account.role_name==='student' && account.user_id!==currentUser?.user_id" class="button" :class="account.is_active ? 'button-danger' : 'button-outline'" @click="toggleUser(account)">{{ account.is_active ? 'Khóa' : 'Mở khóa' }}</button><small v-else class="protected-account">Tài khoản quản trị</small></article><p v-if="!filteredUsers.length" class="empty-state">Không tìm thấy tài khoản.</p></div>
      </section>
    </template>
  </div>
</template>
