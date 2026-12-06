<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import api from '../services/api'
const router = useRouter()
const form = ref({ full_name: '', username: '', email: '', password: '' })
const busy = ref(false)
const error = ref('')
async function register() {
  error.value = ''; busy.value = true
  try {
    await api.post('/auth/register', form.value)
    const response = await api.post('/auth/login', { username: form.value.email, password: form.value.password })
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))
    router.push('/dashboard')
  } catch (e) { error.value = e.response?.data?.message || 'Chưa thể tạo tài khoản. Vui lòng thử lại.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="auth-page"><div class="auth-art"><RouterLink class="brand brand-light" to="/login"><span class="brand-mark">H</span><span>Hướng nghiệp<span class="brand-sub">KHÁM PHÁ ĐIỀU BẠN GIỎI</span></span></RouterLink><div class="auth-art-copy"><span class="eyebrow">BẮT ĐẦU TỪ SỰ TÒ MÒ</span><h1>Con đường của bạn<br>do bạn khám phá.</h1><p>Tạo hồ sơ nhỏ để những gợi ý đầu tiên được cá nhân hóa hơn.</p><div class="art-orbit"><span>✳</span><i>✦</i><b>H</b></div></div><span class="auth-foot">Một công cụ tham khảo để hiểu mình hơn.</span></div><section class="auth-form-wrap"><form class="auth-card" @submit.prevent="register"><span class="eyebrow">TÀI KHOẢN HỌC SINH</span><h2>Tạo tài khoản</h2><p class="muted">Bắt đầu hành trình tìm hiểu ngành học phù hợp.</p><label>Họ và tên<input v-model="form.full_name" autocomplete="name" required placeholder="Nguyễn Minh Anh"></label><label>Tên đăng nhập<input v-model="form.username" autocomplete="username" required placeholder="minhanh"></label><label>Email<input v-model="form.email" type="email" autocomplete="email" required placeholder="ban@email.com"></label><label>Mật khẩu<input v-model="form.password" type="password" autocomplete="new-password" minlength="8" required placeholder="Tối thiểu 8 ký tự"></label><p v-if="error" class="form-error">{{ error }}</p><button class="button button-primary button-wide" :disabled="busy">{{ busy ? 'Đang tạo tài khoản…' : 'Tạo tài khoản' }} <span>→</span></button><p class="auth-switch">Đã có tài khoản? <RouterLink to="/login">Đăng nhập</RouterLink></p></form></section></main>
</template>
