# ĐỀ CƯƠNG NIÊN LUẬN CHUYÊN NGÀNH

## Thông tin đề tài

**Hướng:** Web  
**Tên đề tài:** _Nghiên cứu và xây dựng hệ thống tư vấn, gợi ý ngành học cho học sinh THPT dựa trên năng lực học tập và sở thích cá nhân._

### Tóm tắt

Đề tài xây dựng ứng dụng web hỗ trợ học sinh THPT khám phá ngành học phù hợp dựa trên kết quả học tập, sở thích và định hướng nghề nghiệp. Học sinh nhập điểm các môn, trả lời khảo sát sở thích và nhận danh sách ngành được xếp hạng theo điểm tương thích. Mỗi gợi ý kèm thông tin giải thích, mô tả ngành, tổ hợp xét tuyển và điểm chuẩn tham khảo có ghi năm, cơ sở đào tạo và nguồn dữ liệu. Hệ thống là công cụ hỗ trợ tìm hiểu, không thay thế tư vấn hướng nghiệp hoặc dự đoán trúng tuyển.

**Công nghệ:** Vue.js 3, Node.js, Express.js, PostgreSQL, Python; Content-Based Filtering, Cosine Similarity, tính điểm có trọng số; Chart.js.

---

# Chương 1. Giới thiệu đề tài

## 1.1. Đặt vấn đề

Lựa chọn ngành học là quyết định quan trọng đối với học sinh THPT. Học sinh cần đối chiếu năng lực ở các môn học với sở thích, định hướng nghề nghiệp, tổ hợp xét tuyển và thông tin về ngành. Thông tin hiện có phân tán ở nhiều nguồn và có thể khác nhau về năm cập nhật, cách trình bày hoặc mức độ chi tiết. Vì vậy, học sinh có thể gặp khó khăn khi hình thành danh sách ngành cần tìm hiểu sâu hơn.

Đề tài đề xuất hệ thống web tập trung hồ sơ cá nhân và dữ liệu ngành học. Từ điểm học tập và câu trả lời về sở thích, hệ thống tạo hồ sơ đặc trưng, so sánh với hồ sơ từng ngành và đưa ra danh sách gợi ý có giải thích. Học sinh có thể xem môn học và nhóm sở thích nào đóng góp vào điểm tương thích, sau đó tra cứu thông tin tuyển sinh để tự đánh giá thêm.

## 1.2. Nghiên cứu và cơ sở liên quan

Content-Based Filtering (lọc dựa trên nội dung) tạo gợi ý bằng cách so sánh hồ sơ người dùng với thuộc tính của đối tượng cần gợi ý. Trong đề tài, hồ sơ học sinh gồm năng lực môn học và nhóm sở thích; hồ sơ ngành gồm các môn liên quan và nhóm sở thích đặc trưng. Cosine Similarity là độ đo thường dùng để so sánh hai vector trong hệ thống gợi ý và khai phá văn bản. Các khảo cứu cũng phân tích lựa chọn độ đo tương đồng và ảnh hưởng của nó đến thứ hạng gợi ý.[1][2]

Sở thích nghề nghiệp có thể tham khảo theo RIASEC gồm sáu nhóm: Thực tế (R), Nghiên cứu (I), Nghệ thuật (A), Xã hội (S), Kinh doanh (E) và Nghiệp vụ (C). O\*NET Interest Profiler sử dụng mô hình này để hỗ trợ khám phá sở thích nghề nghiệp.[3] Bảng hỏi trong đề tài cần diễn đạt phù hợp với học sinh Việt Nam; kết quả khảo sát trong nguyên mẫu chỉ có tính định hướng, không phải chẩn đoán tâm lý hay đánh giá đã được chuẩn hóa.

Dữ liệu tuyển sinh cần cập nhật theo từng năm, trường và phương thức xét tuyển. Bộ Giáo dục và Đào tạo ban hành hướng dẫn tuyển sinh theo năm, vì vậy hệ thống cần ghi nguồn và năm cho dữ liệu điểm chuẩn.[4]

## 1.3. Mục tiêu

**Mục tiêu tổng quát:** Phân tích, thiết kế và xây dựng hệ thống web gợi ý ngành học dựa trên năng lực học tập và sở thích cá nhân.

**Mục tiêu cụ thể:**

- Khảo sát yêu cầu và xác định phạm vi chức năng.
- Thiết kế cơ sở dữ liệu về môn học, ngành, tổ hợp xét tuyển, điểm chuẩn tham khảo và hồ sơ học sinh.
- Xây dựng chức năng nhập điểm và khảo sát sở thích.
- Xây dựng thuật toán xếp hạng ngành bằng Content-Based Filtering, Cosine Similarity và tính điểm có trọng số.
- Hiển thị điểm thành phần, lý do gợi ý và biểu đồ hồ sơ.
- Kiểm thử chức năng và đánh giá nguyên mẫu trên dữ liệu thử nghiệm.

**Phạm vi:** Ứng dụng phục vụ tra cứu, định hướng và thử nghiệm thuật toán; không đăng ký xét tuyển thay người dùng, không cam kết khả năng trúng tuyển. Độ hữu ích phụ thuộc vào chất lượng hồ sơ ngành và dữ liệu tuyển sinh.

---

# Chương 2. Đặc tả yêu cầu

## 2.1. Mô tả hệ thống

Hệ thống có hai vai trò: **Học sinh** và **Quản trị viên**. Học sinh tạo hồ sơ, nhập điểm, làm khảo sát sở thích, nhận gợi ý và tra cứu ngành. Quản trị viên cập nhật danh mục ngành, đặc trưng môn học/sở thích, tổ hợp xét tuyển và điểm chuẩn kèm nguồn.

Luồng chính: nhập hồ sơ → chuẩn hóa dữ liệu → dịch vụ thuật toán Python tính độ phù hợp → API Express trả kết quả → Vue hiển thị xếp hạng và biểu đồ.

## 2.2. Yêu cầu chức năng

| Mã   | Chức năng          | Mô tả                                              |
| ---- | ------------------ | -------------------------------------------------- |
| FR01 | Đăng ký, đăng nhập | Tạo tài khoản và xác thực                          |
| FR02 | Quản lý hồ sơ      | Cập nhật thông tin học sinh cần thiết              |
| FR03 | Nhập điểm          | Lưu điểm môn học theo năm học                      |
| FR04 | Khảo sát sở thích  | Trả lời câu hỏi và tổng hợp điểm nhóm sở thích     |
| FR05 | Gợi ý ngành        | Xếp hạng ngành theo điểm tương thích               |
| FR06 | Giải thích kết quả | Hiển thị điểm học tập, sở thích và lý do gợi ý     |
| FR07 | Tra cứu ngành      | Xem mô tả, môn liên quan và nghề nghiệp tham khảo  |
| FR08 | Tra cứu tuyển sinh | Xem tổ hợp, điểm chuẩn theo trường/năm/phương thức |
| FR09 | Lưu ngành quan tâm | Lưu hoặc bỏ lưu ngành                              |
| FR10 | Quản trị dữ liệu   | Quản lý ngành, tổ hợp, điểm chuẩn và nguồn         |
| FR11 | Trực quan hóa      | Biểu đồ hồ sơ và so sánh điểm phù hợp              |

## 2.3. Yêu cầu phi chức năng

- Giao diện tiếng Việt, dễ dùng trên máy tính và điện thoại.
- API kiểm tra dữ liệu đầu vào, xác thực và phân quyền.
- Mật khẩu lưu dưới dạng băm; chỉ thu thập dữ liệu cần thiết.
- Lưu nguồn, năm và phương thức xét tuyển của dữ liệu điểm chuẩn.
- Tách frontend, backend, cơ sở dữ liệu và mô-đun thuật toán để dễ bảo trì.
- Với dữ liệu nguyên mẫu, thao tác gợi ý cần phản hồi trong thời gian phù hợp, mục tiêu dưới 3 giây trên môi trường thử nghiệm.

## 2.4. Use case

```mermaid
flowchart LR
    HS[Học sinh] --> A((Đăng ký / đăng nhập))
    HS --> B((Cập nhật hồ sơ và điểm))
    HS --> C((Làm khảo sát sở thích))
    HS --> D((Nhận gợi ý ngành))
    HS --> E((Xem giải thích, biểu đồ))
    HS --> F((Tra cứu ngành, tổ hợp, điểm chuẩn))
    HS --> G((Lưu ngành quan tâm))
    QTV[Quản trị viên] --> A
    QTV --> H((Quản lý ngành và đặc trưng))
    QTV --> I((Cập nhật dữ liệu tuyển sinh))
```

**Quy tắc nghiệp vụ:** điểm phải thuộc thang điểm được cấu hình (ví dụ 0–10); ngành có thể gắn nhiều môn và nhóm sở thích; điểm chuẩn phải gắn năm, trường, phương thức và nguồn. Nếu hồ sơ thiếu dữ liệu, hệ thống yêu cầu bổ sung hoặc ghi rõ giới hạn kết quả.

---

# Chương 3. Thiết kế và cài đặt giải pháp

## 3.1. Kiến trúc

- **Vue.js 3:** giao diện học sinh và trang quản trị.
- **Node.js + Express.js:** REST API, xác thực, nghiệp vụ và kết nối PostgreSQL.
- **PostgreSQL:** lưu tài khoản, điểm học tập, sở thích, ngành và dữ liệu tuyển sinh.
- **Python:** dịch vụ tính vector, độ tương đồng và xếp hạng.
- **Chart.js:** biểu đồ radar sở thích và biểu đồ thanh điểm gợi ý.

Luồng xử lý: trình duyệt Vue → REST API Express → PostgreSQL lấy hồ sơ/danh mục → Express gọi dịch vụ Python → nhận điểm và lý do → trả JSON cho Vue.

## 3.2. Thiết kế cơ sở dữ liệu

| Bảng                  | Trường chính                                                               | Nội dung                |
| --------------------- | -------------------------------------------------------------------------- | ----------------------- |
| users                 | user_id, email, password_hash, role_id                                     | Tài khoản               |
| student_profiles      | profile_id, user_id, grade_level, school_name                              | Hồ sơ học sinh          |
| subjects              | subject_id, subject_code, subject_name                                     | Danh mục môn            |
| student_scores        | score_id, user_id, subject_id, academic_year, score                        | Điểm học sinh           |
| interest_categories   | category_id, code, name                                                    | Nhóm sở thích           |
| interest_questions    | question_id, category_id, question_text                                    | Câu hỏi khảo sát        |
| interest_answers      | answer_id, user_id, question_id, value                                     | Câu trả lời             |
| majors                | major_id, major_code, major_name, description                              | Ngành học               |
| major_subject_weights | major_id, subject_id, weight                                               | Trọng số môn theo ngành |
| student_preferences   | user_id, interest_tags, skill_tags                                         | Hồ sơ sở thích/kỹ năng  |
| admission_records     | major_id, institution, year, method, combination, cutoff_score, source_url | Thông tin tuyển sinh    |
| saved_majors          | user_id, major_id, created_at                                              | Ngành đã lưu            |

Các khóa ngoại bảo đảm tính toàn vẹn. Một ngành có thể có nhiều bản ghi tuyển sinh do khác trường, năm và phương thức.

## 3.3. Thuật toán gợi ý

Chuẩn hóa điểm môn học về khoảng 0–1 bằng điểm chia cho 10. Điểm khảo sát sở thích cũng được chuẩn hóa về khoảng 0–1. Hồ sơ ngành lưu vector đặc trưng tương ứng về môn học và sở thích.

Độ tương đồng Cosine:

`cos(u,f) = (u · f) / (||u|| ||f||)`

Trong đó u là vector hồ sơ học sinh, f là vector đặc trưng ngành. Nếu vector rỗng hoặc có chuẩn bằng 0, trả về 0 và xử lý như thiếu dữ liệu để tránh chia cho 0.

Điểm học tập có trọng số theo các môn liên quan:

`Academic(f) = 10 × sum(score_i × weight_i) / sum(weight_i)`

Điểm sở thích là Cosine Similarity nhân 100. Điểm cuối cùng:

`Final(f) = w_a × Academic(f) + w_i × Interest(f)`, với `w_a + w_i = 1`.

Giá trị thử nghiệm ban đầu có thể là `w_a = 0.6`, `w_i = 0.4`; cần ghi rõ đây là tham số khởi tạo và đánh giá lại bằng phản hồi thử nghiệm. Kết quả nên trả cả điểm thành phần để giải thích.

### Mã Python minh họa

```python
from math import sqrt

def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sqrt(sum(x * x for x in a))
    norm_b = sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)

def score_major(student, major, academic_weight=0.6, interest_weight=0.4):
    academic = cosine_similarity(
        student["subject_vector"], major["subject_vector"]
    ) * 100
    interest = cosine_similarity(
        student["interest_vector"], major["interest_vector"]
    ) * 100
    final = academic_weight * academic + interest_weight * interest
    return {
        "academic_score": round(academic, 2),
        "interest_score": round(interest, 2),
        "final_score": round(final, 2)
    }
```

Khi cài đặt thật, điểm học tập có thể dùng trung bình điểm môn theo trọng số thay vì cosine nếu cần phản ánh trực tiếp mức điểm; cần thống nhất công thức trong báo cáo và mã nguồn. Mô-đun Python trả danh sách ngành đã sắp xếp cùng điểm thành phần và phiên bản thuật toán.

## 3.4. API và giao diện

API đề xuất: POST /api/auth/register, POST /api/auth/login, GET/PUT /api/profiles/me, POST /api/scores, GET/POST /api/preferences, POST /api/recommendations, GET /api/majors/:id, GET /api/majors/:id/admissions, POST/DELETE /api/saved-majors/:id.

Màn hình gồm: giới thiệu; đăng nhập; hồ sơ học tập; khảo sát sở thích; danh sách gợi ý; chi tiết ngành; danh sách ngành đã lưu; trang quản trị. Chart.js dùng radar chart cho hồ sơ RIASEC và bar chart để so sánh các ngành gợi ý. Màn hình kết quả ghi rõ điểm phù hợp chỉ mang tính tham khảo.

## 3.5. Tích hợp AI

Các công thức Content-Based Filtering, Cosine Similarity và tính điểm có trọng số là thuật toán gợi ý, không đồng nghĩa với mô hình AI tạo sinh. Nếu mở rộng, có thể dùng mô hình ngôn ngữ để diễn giải thông tin ngành dựa trên dữ liệu đã kiểm duyệt; không để mô hình tự sinh điểm chuẩn hoặc quy định tuyển sinh.

---

# Chương 4. Đánh giá, kiểm thử và giới thiệu chương trình

## 4.1. Kiểm thử chức năng

| Mã   | Tình huống                          | Kết quả mong đợi                        |
| ---- | ----------------------------------- | --------------------------------------- |
| TC01 | Đăng ký email hợp lệ                | Tạo tài khoản                           |
| TC02 | Email đã tồn tại                    | Báo lỗi phù hợp                         |
| TC03 | Nhập điểm ngoài thang               | Từ chối và hướng dẫn sửa                |
| TC04 | Lưu điểm hợp lệ                     | Lưu và hiển thị lại                     |
| TC05 | Hoàn tất khảo sát                   | Tạo hồ sơ sở thích                      |
| TC06 | Gợi ý với hồ sơ đầy đủ              | Trả danh sách giảm dần theo điểm        |
| TC07 | Gợi ý khi thiếu dữ liệu             | Yêu cầu bổ sung hoặc nêu giới hạn       |
| TC08 | Xem chi tiết ngành                  | Có mô tả và dữ liệu tuyển sinh theo năm |
| TC09 | Người dùng thường mở trang quản trị | Từ chối truy cập                        |
| TC10 | Quản trị cập nhật điểm chuẩn        | Lưu kèm năm, phương thức và nguồn       |

Đánh giá nguyên mẫu gồm: kiểm tra đúng chức năng, tính nhất quán với cùng đầu vào, khả năng giải thích kết quả và khảo sát người dùng thử về độ dễ dùng/hữu ích. Nếu chưa có dữ liệu khảo sát đủ lớn, không kết luận độ chính xác tổng quát của thuật toán.

## 4.2. Hướng dẫn sử dụng

**Học sinh:** đăng ký/đăng nhập → nhập điểm → làm khảo sát sở thích → chọn “Gợi ý ngành học” → xem danh sách và giải thích → mở chi tiết để xem tổ hợp và điểm chuẩn tham khảo → lưu ngành cần tìm hiểu.

**Quản trị viên:** đăng nhập quyền quản trị → cập nhật ngành và đặc trưng → nhập dữ liệu tuyển sinh kèm nguồn/năm/phương thức → kiểm tra rồi công bố.

Báo cáo hoàn chỉnh cần chèn ảnh chụp giao diện thực tế của hồ sơ, khảo sát, kết quả, chi tiết ngành và trang quản trị.

---

# Chương 5. Kết luận

## 5.1. Đóng góp

Đề tài tạo nguyên mẫu web hỗ trợ tổng hợp năng lực học tập, sở thích và dữ liệu ngành học thành danh sách gợi ý có giải thích. Sản phẩm minh họa việc kết hợp Vue.js 3, Express.js, PostgreSQL, Python và Chart.js trong bài toán tư vấn ngành học.

## 5.2. Hạn chế

- Kết quả phụ thuộc vào chất lượng dữ liệu và trọng số đặc trưng ngành.
- Sở thích tự khai báo có thể thay đổi theo thời gian và cách diễn đạt câu hỏi.
- Chưa có đánh giá người dùng quy mô lớn thì chưa thể khẳng định mức phù hợp cho mọi học sinh.
- Điểm chuẩn biến động theo năm, trường và phương thức, không dùng để bảo đảm trúng tuyển.
- Hệ thống không thay thế tư vấn trực tiếp và trải nghiệm tìm hiểu ngành nghề.

## 5.3. Hướng phát triển

Bổ sung quy trình cập nhật dữ liệu có nguồn và kiểm duyệt; thử nghiệm nhiều bộ trọng số; thu thập phản hồi để cải thiện thứ hạng; bổ sung lọc theo học phí, khu vực, trường và phương thức; đánh giá khả năng tiếp cận, thiên lệch và mức dễ hiểu của lời giải thích; kết nối tới tài liệu chính thức và chuyên viên hướng nghiệp.

---

## Tài liệu tham khảo

[1] F. Ricci, L. Rokach, B. Shapira (eds.), _Recommender Systems Handbook_, Springer.  
[2] “Evaluating the Effectiveness of Collaborative Filtering Similarity Measures: A Comprehensive Review,” _Procedia Computer Science_, 2024. https://doi.org/10.1016/j.procs.2024.04.249  
[3] U.S. Department of Labor, *O*NET Interest Profiler Manual\*. https://www.onetcenter.org/dl_files/IP_Manual.pdf  
[4] Bộ Giáo dục và Đào tạo, “Hướng dẫn tuyển sinh đại học, tuyển sinh cao đẳng năm 2025.” https://tuyensinh.moet.gov.vn/ts/van-ban/huong-dan-tuyen-sinh-dai-hoc-tuyen-sinh-cao-dang-nam-2025--aef42fe9-a823-4465-9b86-d05e8d4bd7dc

> Trước khi nộp, bổ sung tên trường/khoa, thông tin sinh viên và giảng viên hướng dẫn; cập nhật dữ liệu tuyển sinh đúng năm nghiên cứu; chèn ảnh giao diện và kết quả kiểm thử thực tế.
