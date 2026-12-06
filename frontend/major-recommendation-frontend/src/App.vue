<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const user = ref(null)
const signedIn = ref(Boolean(localStorage.getItem('token')))
const pageTitle = computed(() => route.meta.title || 'Khám phá ngành học')

function readUser() {
  try { user.value = JSON.parse(localStorage.getItem('user') || 'null') } catch { user.value = null }
  signedIn.value = Boolean(localStorage.getItem('token'))
}
function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  user.value = null
  signedIn.value = false
  router.push('/login')
}
onMounted(readUser)
watch(() => route.fullPath, readUser)
</script>

<template>
  <div v-if="signedIn" class="app-shell">
    <aside class="sidebar">
      <RouterLink class="brand" to="/dashboard"><span class="brand-mark">H</span><span>Hướng nghiệp<span class="brand-sub">KHÁM PHÁ ĐIỀU BẠN GIỎI</span></span></RouterLink>
      <div class="nav-label">KHÔNG GIAN CỦA BẠN</div>
      <nav class="side-nav">
        <RouterLink to="/dashboard"><span>⌂</span> Tổng quan</RouterLink>
        <RouterLink to="/profile"><span>◎</span> Hồ sơ học sinh</RouterLink>
        <RouterLink to="/scores"><span>▤</span> Kết quả học tập</RouterLink>
        <RouterLink to="/interests"><span>✳</span> Sở thích & thế mạnh</RouterLink>
        <RouterLink to="/recommendations"><span>✧</span> Ngành phù hợp</RouterLink>
        <RouterLink to="/majors"><span>⌕</span> Thư viện ngành</RouterLink>
        <RouterLink v-if="user?.role === 'admin'" to="/admin"><span>⚙</span> Quản trị</RouterLink>
      </nav>
      <div class="sidebar-note"><span class="note-icon">✦</span><strong>Mỗi hành trình đều khác nhau</strong><p>Khám phá lựa chọn của bạn từng bước, không cần phải có sẵn mọi câu trả lời.</p></div>
      <div class="sidebar-bottom"><div class="avatar">{{ (user?.full_name || 'H').slice(0, 1).toUpperCase() }}</div><div class="user-name"><strong>{{ user?.full_name || 'Học sinh' }}</strong><small>{{ user?.role === 'admin' ? 'Quản trị viên' : 'Học sinh THPT' }}</small></div><button class="icon-button" title="Đăng xuất" @click="logout">↗</button></div>
    </aside>
    <main class="main-area">
      <header class="topbar"><div><span class="eyebrow">KHÔNG GIAN HƯỚNG NGHIỆP</span><h1>{{ pageTitle }}</h1></div><div class="topbar-right"><span class="privacy-pill"><i></i> Hồ sơ riêng tư</span><div class="avatar avatar-small">{{ (user?.full_name || 'H').slice(0, 1).toUpperCase() }}</div></div></header>
      <RouterView />
    </main>
  </div>
  <RouterView v-else />
</template>
