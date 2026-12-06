<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getMajors } from '../services/major.service'
const majors = ref([])
const search = ref('')
const loading = ref(true)
const error = ref('')
const filtered = computed(() => majors.value.filter(m => `${m.major_name} ${m.major_group} ${m.major_code}`.toLowerCase().includes(search.value.toLowerCase())))
onMounted(async () => { try { const result = await getMajors(); majors.value = result.data || [] } catch { error.value = 'Không tải được danh mục ngành.' } finally { loading.value = false } })
</script>

<template><div class="page-content"><div class="page-intro"><div><span class="eyebrow">THƯ VIỆN NGÀNH HỌC</span><h2>Mở rộng những lựa chọn của bạn.</h2><p>Tìm hiểu đặc trưng từng ngành trước khi đưa vào danh sách quan tâm.</p></div></div><div class="catalog-toolbar"><span>{{ filtered.length }} ngành</span><input v-model="search" placeholder="Tìm theo tên ngành, nhóm ngành…" aria-label="Tìm ngành"></div><div v-if="loading" class="loading-card">Đang tải danh sách…</div><div v-else-if="error" class="inline-alert">{{ error }}</div><div v-else class="catalog-grid"><RouterLink v-for="major in filtered" :key="major.major_id" :to="`/majors/${major.major_id}`" class="catalog-card"><span class="eyebrow">{{ major.major_group || 'NGÀNH HỌC' }}</span><h3>{{ major.major_name }}</h3><p>{{ major.description }}</p><div class="tag-list"><span v-for="tag in (major.interest_tags || []).slice(0,3)" :key="tag">{{ tag }}</span></div><span class="catalog-link">Tìm hiểu ngành <b>→</b></span></RouterLink></div></div></template>
