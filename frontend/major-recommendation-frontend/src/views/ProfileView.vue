
<script setup>
import { ref, onMounted } from "vue";
import api from "../services/api";

const profile = ref({
    date_of_birth: "",
    school_name: "",
    grade_level: ""
});

const isLoading = ref(false);
const isSaving = ref(false);
const message = ref("");
const isSuccess = ref(false);

const loadProfile = async () => {
    isLoading.value = true;

    try {
        const response = await api.get("/profiles");

        if (response.data.success) {
            profile.value = {
                date_of_birth: response.data.data.date_of_birth
                    ? response.data.data.date_of_birth.slice(0, 10)
                    : "",
                school_name: response.data.data.school_name || "",
                grade_level: response.data.data.grade_level || ""
            };
        }
    } catch (error) {
        if (error.response?.status !== 404) {
            message.value = "Không thể tải hồ sơ học sinh.";
        }
    } finally {
        isLoading.value = false;
    }
};

const saveProfile = async () => {
    isSaving.value = true;
    message.value = "";

    try {
        const response = await api.post("/profiles", profile.value);

        message.value = response.data.message;
        isSuccess.value = true;
    } catch (error) {
        message.value =
            error.response?.data?.message || "Không thể lưu hồ sơ.";
        isSuccess.value = false;
    } finally {
        isSaving.value = false;
    }
};

onMounted(loadProfile);
</script>

<template>
    <main class="profile-page">
        <div class="profile-card">
            <h1>Hồ sơ học sinh</h1>

            <p class="description">
                Cung cấp thông tin cá nhân để hệ thống hỗ trợ tư vấn ngành học.
            </p>

            <p v-if="isLoading">Đang tải hồ sơ...</p>

            <form v-else @submit.prevent="saveProfile">
                <div class="form-group">
                    <label for="date_of_birth">Ngày sinh</label>
                    <input
                        id="date_of_birth"
                        v-model="profile.date_of_birth"
                        type="date"
                    />
                </div>

                <div class="form-group">
                    <label for="school_name">Trường THPT</label>
                    <input
                        id="school_name"
                        v-model="profile.school_name"
                        type="text"
                        placeholder="Nhập tên trường THPT"
                        required
                    />
                </div>

                <div class="form-group">
                    <label for="grade_level">Lớp hiện tại</label>
                    <select
                        id="grade_level"
                        v-model="profile.grade_level"
                        required
                    >
                        <option value="" disabled>Chọn lớp</option>
                        <option value="10">Lớp 10</option>
                        <option value="11">Lớp 11</option>
                        <option value="12">Lớp 12</option>
                    </select>
                </div>

                <button type="submit" :disabled="isSaving">
                    {{ isSaving ? "Đang lưu..." : "Lưu hồ sơ" }}
                </button>

                <p
                    v-if="message"
                    :class="isSuccess ? 'success' : 'error'"
                >
                    {{ message }}
                </p>
            </form>
        </div>
    </main>
</template>

<style scoped>
.profile-page {
    min-height: 80vh;
    padding: 40px 20px;
    background: #f5f7fb;
}

.profile-card {
    max-width: 600px;
    margin: 0 auto;
    padding: 30px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

h1 {
    margin-bottom: 10px;
    color: #2563eb;
}

.description {
    color: #666;
    margin-bottom: 25px;
}

.form-group {
    margin-bottom: 20px;
}

label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
}

input,
select {
    width: 100%;
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
    box-sizing: border-box;
}

button {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 6px;
    background: #2563eb;
    color: white;
    font-weight: bold;
    cursor: pointer;
}

button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.success {
    color: green;
    margin-top: 15px;
}

.error {
    color: red;
    margin-top: 15px;
}
</style>
