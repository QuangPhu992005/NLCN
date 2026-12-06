
<script setup>
import { ref, onMounted } from "vue";
import api from "../services/api";
import { getSubjects } from "../services/subject.service";

const subjects = ref([]);
const scores = ref({});
const academicYear = ref("2026-2027");

const loading = ref(false);
const saving = ref(false);
const message = ref("");
const errorMessage = ref("");

const loadData = async () => {
    loading.value = true;
    errorMessage.value = "";

    try {
        const subjectResponse = await getSubjects();
        subjects.value = subjectResponse.data;

        const scoreResponse = await api.get("/scores");

        const savedScores = scoreResponse.data.data.filter(
            item => item.academic_year === academicYear.value
        );

        scores.value = {};

        savedScores.forEach(item => {
            scores.value[item.subject_id] = Number(item.score);
        });
    } catch (error) {
        errorMessage.value =
            error.response?.data?.message ||
            "Không thể tải dữ liệu điểm.";
    } finally {
        loading.value = false;
    }
};

const saveScores = async () => {
    message.value = "";
    errorMessage.value = "";

    const scoreList = subjects.value
        .filter(subject => scores.value[subject.subject_id] !== undefined
            && scores.value[subject.subject_id] !== "")
        .map(subject => ({
            subject_id: subject.subject_id,
            score: Number(scores.value[subject.subject_id])
        }));

    if (!academicYear.value.trim()) {
        errorMessage.value = "Vui lòng nhập năm học.";
        return;
    }

    if (scoreList.length === 0) {
        errorMessage.value = "Vui lòng nhập ít nhất một môn học.";
        return;
    }

    const invalidScore = scoreList.some(
        item => !Number.isFinite(item.score)
            || item.score < 0
            || item.score > 10
    );

    if (invalidScore) {
        errorMessage.value = "Điểm phải nằm trong khoảng từ 0 đến 10.";
        return;
    }

    saving.value = true;

    try {
        const response = await api.post("/scores", {
            academic_year: academicYear.value.trim(),
            scores: scoreList
        });

        message.value = response.data.message;
        await loadData();
    } catch (error) {
        errorMessage.value =
            error.response?.data?.message ||
            "Không thể lưu điểm.";
    } finally {
        saving.value = false;
    }
};

onMounted(loadData);
</script>

<template>
    <div class="scores-page">
        <div class="scores-container">
            <h1>Quản lý điểm học tập</h1>

            <p class="description">
                Cập nhật điểm các môn học để hệ thống phân tích
                năng lực và đề xuất ngành học phù hợp.
            </p>

            <div class="year-section">
                <label for="academicYear">Năm học</label>

                <input
                    id="academicYear"
                    v-model="academicYear"
                    type="text"
                    placeholder="Ví dụ: 2026-2027"
                    @change="loadData"
                />
            </div>

            <div v-if="loading" class="status">
                Đang tải dữ liệu...
            </div>

            <div v-else>
                <div v-if="errorMessage" class="error-message">
                    {{ errorMessage }}
                </div>

                <div v-if="message" class="success-message">
                    {{ message }}
                </div>

                <div class="score-list">
                    <div
                        v-for="subject in subjects"
                        :key="subject.subject_id"
                        class="score-item"
                    >
                        <div class="subject-info">
                            <strong>{{ subject.subject_name }}</strong>
                            <span>{{ subject.subject_code }}</span>
                        </div>

                        <input
                            v-model="scores[subject.subject_id]"
                            type="number"
                            min="0"
                            max="10"
                            step="0.01"
                            placeholder="0 - 10"
                        />
                    </div>
                </div>

                <button
                    class="save-button"
                    :disabled="saving"
                    @click="saveScores"
                >
                    {{ saving ? "Đang lưu..." : "Lưu điểm học tập" }}
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.scores-page {
    min-height: 100vh;
    padding: 40px 20px;
    background: #f4f6f9;
}

.scores-container {
    max-width: 750px;
    margin: auto;
    padding: 30px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

h1 {
    margin-bottom: 10px;
    color: #1e293b;
}

.description {
    margin-bottom: 25px;
    color: #64748b;
    line-height: 1.6;
}

.year-section {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 25px;
}

.year-section label {
    font-weight: 600;
}

.year-section input {
    max-width: 180px;
}

input {
    padding: 10px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 15px;
}

.score-list {
    display: grid;
    gap: 12px;
}

.score-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    padding: 15px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
}

.subject-info {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.subject-info span {
    color: #64748b;
    font-size: 13px;
}

.score-item input {
    width: 110px;
}

.save-button {
    width: 100%;
    margin-top: 25px;
    padding: 13px;
    border: none;
    border-radius: 8px;
    background: #2563eb;
    color: white;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
}

.save-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.error-message {
    margin-bottom: 15px;
    color: #dc2626;
}

.success-message {
    margin-bottom: 15px;
    color: #16a34a;
}

.status {
    color: #64748b;
}
</style>
