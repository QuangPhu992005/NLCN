<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import api from '../services/api'
const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)
async function login() {
  error.value = ''; busy.value = true
  try {
    const { data } = await api.post('/auth/login', { username: email.value, password: password.value })
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    router.push(data.user.role === 'admin' ? '/admin' : '/dashboard')
  } catch (e) { error.value = e.response?.data?.message || 'Không thể đăng nhập. Kiểm tra kết nối và thử lại.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="auth-page"><div class="auth-art"><RouterLink class="brand brand-light" to="/"><span class="brand-mark">H</span><span>Hướng nghiệp<span class="brand-sub">KHÁM PHÁ ĐIỀU BẠN GIỎI</span></span></RouterLink><div class="auth-art-copy"><span class="eyebrow">MỘT BƯỚC NHỎ, THÊM TỰ TIN</span><h1>Tìm hiểu điều<br>bạn muốn trở thành.</h1><p>Khám phá thế mạnh và những ngành học có thể phù hợp với bạn.</p><div class="art-orbit"><span>✳</span><i>✦</i><b>H</b></div></div><span class="auth-foot">Gợi ý dựa trên thông tin bạn cung cấp.</span></div><section class="auth-form-wrap"><form class="auth-card" @submit.prevent="login"><span class="eyebrow">CHÀO MỪNG BẠN</span><h2>Đăng nhập</h2><p class="muted">Tiếp tục hành trình khám phá của bạn.</p><label>Email<input v-model="email" type="email" autocomplete="username" required placeholder="ban@email.com"></label><label>Mật khẩu<input v-model="password" type="password" autocomplete="current-password" required placeholder="Nhập mật khẩu"></label><p v-if="error" class="form-error">{{ error }}</p><button class="button button-primary button-wide" :disabled="busy">{{ busy ? 'Đang đăng nhập…' : 'Đăng nhập' }} <span>→</span></button><p class="auth-switch">Chưa có tài khoản? <RouterLink to="/register">Tạo tài khoản</RouterLink></p><p class="auth-legal">Kết quả chỉ nhằm hỗ trợ khám phá, không phải kết luận chọn ngành.</p></form></section></main>
</template>
