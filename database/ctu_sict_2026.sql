-- Official 2026 undergraduate catalog and admission scores for
-- Can Tho University's School of Information and Communication Technology.
-- Sources: CICT/CTU official catalog and CTU 2026 admission-result notice.
BEGIN;

CREATE TABLE IF NOT EXISTS university_programs (
    program_code VARCHAR(20) PRIMARY KEY,
    major_id INTEGER NOT NULL REFERENCES majors(major_id) ON DELETE CASCADE,
    institution VARCHAR(250) NOT NULL,
    program_name VARCHAR(200) NOT NULL,
    catalog_year SMALLINT NOT NULL,
    program_type VARCHAR(60) NOT NULL,
    study_location TEXT NOT NULL,
    quota INTEGER NOT NULL CHECK (quota >= 0),
    combinations_by_method JSONB NOT NULL DEFAULT '{}'::jsonb,
    official_url TEXT NOT NULL,
    last_verified DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS program_admission_records (
    admission_id SERIAL PRIMARY KEY,
    program_code VARCHAR(20) NOT NULL REFERENCES university_programs(program_code) ON DELETE CASCADE,
    admission_year SMALLINT NOT NULL,
    method VARCHAR(200) NOT NULL,
    cutoff_score NUMERIC(5,2) NOT NULL CHECK (cutoff_score >= 0 AND cutoff_score <= 30),
    score_note TEXT,
    source_url TEXT NOT NULL,
    UNIQUE (program_code, admission_year, method)
);

-- A model/profile used by the recommendation engine. The subject and skill
-- tags are project features; program facts and admissions below are CTU data.
INSERT INTO majors (major_code, major_name, major_group, description, interest_tags, skill_tags) VALUES
 ('CTU-7480101','Khoa học máy tính','CNTT & Truyền thông','Chương trình đào tạo đại học chính quy tại Trường Công nghệ Thông tin và Truyền thông, Đại học Cần Thơ.','{investigative,conventional,realistic}','{analysis,technology,creativity}'),
 ('CTU-7480102','Mạng máy tính và truyền thông dữ liệu','CNTT & Truyền thông','Chương trình đào tạo về mạng máy tính và truyền thông dữ liệu tại Đại học Cần Thơ.','{investigative,realistic,conventional}','{analysis,technology,organization}'),
 ('CTU-7480103','Kỹ thuật phần mềm','CNTT & Truyền thông','Chương trình đào tạo kỹ sư Kỹ thuật phần mềm tại Đại học Cần Thơ.','{investigative,artistic,enterprising}','{analysis,technology,creativity}'),
 ('CTU-7480104','Hệ thống thông tin','CNTT & Truyền thông','Chương trình đào tạo về phân tích, thiết kế và vận hành hệ thống thông tin tại Đại học Cần Thơ.','{investigative,conventional,enterprising}','{analysis,technology,organization}'),
 ('CTU-7480106','Kỹ thuật máy tính','CNTT & Truyền thông','Chuyên ngành Thiết kế vi mạch bán dẫn thuộc ngành Kỹ thuật máy tính tại Đại học Cần Thơ.','{investigative,realistic}','{analysis,technology,creativity}'),
 ('CTU-7480107','Trí tuệ nhân tạo','CNTT & Truyền thông','Chương trình đào tạo ngành Trí tuệ nhân tạo tại Đại học Cần Thơ.','{investigative,conventional}','{analysis,technology,creativity}'),
 ('CTU-7480201','Công nghệ thông tin','CNTT & Truyền thông','Chương trình đào tạo ngành Công nghệ thông tin tại Đại học Cần Thơ.','{investigative,realistic,enterprising}','{analysis,technology,communication}'),
 ('CTU-7480202','An toàn thông tin','CNTT & Truyền thông','Chương trình đào tạo ngành An toàn thông tin tại Đại học Cần Thơ.','{investigative,conventional,realistic}','{analysis,technology,organization}')
ON CONFLICT (major_code) DO UPDATE SET
 major_name=EXCLUDED.major_name, major_group=EXCLUDED.major_group,
 description=EXCLUDED.description, interest_tags=EXCLUDED.interest_tags,
 skill_tags=EXCLUDED.skill_tags;

INSERT INTO major_subject_weights (major_id, subject_id, weight)
SELECT m.major_id, s.subject_id, x.weight
FROM (VALUES
 ('CTU-7480101','MATH',0.95),('CTU-7480101','INFORMATICS',0.95),('CTU-7480101','ENGLISH',0.75),
 ('CTU-7480102','MATH',0.85),('CTU-7480102','INFORMATICS',0.95),('CTU-7480102','PHYSICS',0.80),
 ('CTU-7480103','MATH',0.85),('CTU-7480103','INFORMATICS',1.00),('CTU-7480103','ENGLISH',0.75),
 ('CTU-7480104','MATH',0.85),('CTU-7480104','INFORMATICS',0.90),('CTU-7480104','ENGLISH',0.75),
 ('CTU-7480106','MATH',0.95),('CTU-7480106','PHYSICS',0.95),('CTU-7480106','INFORMATICS',0.80),
 ('CTU-7480107','MATH',1.00),('CTU-7480107','INFORMATICS',0.95),('CTU-7480107','ENGLISH',0.75),
 ('CTU-7480201','MATH',0.90),('CTU-7480201','INFORMATICS',0.95),('CTU-7480201','ENGLISH',0.75),
 ('CTU-7480202','MATH',0.90),('CTU-7480202','INFORMATICS',1.00),('CTU-7480202','ENGLISH',0.75)
) AS x(major_code, subject_code, weight)
JOIN majors m ON m.major_code=x.major_code
JOIN subjects s ON s.subject_code=x.subject_code
ON CONFLICT (major_id, subject_id) DO UPDATE SET weight=EXCLUDED.weight;

WITH program_seed(program_code, major_code, program_name, program_type, study_location, quota, combinations) AS (
 VALUES
 ('7480101','CTU-7480101','Khoa học máy tính','Đại trà','Cần Thơ',83,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb),
 ('7480102','CTU-7480102','Mạng máy tính và truyền thông dữ liệu','Đại trà','Cần Thơ',80,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb),
 ('7480102C','CTU-7480102','Mạng máy tính và truyền thông dữ liệu (CTCLC)','Chất lượng cao','Cần Thơ',40,'{"THPT":["A01","D01","D07","X26"],"V-SAT":["A01","D01","D07"],"Học bạ":["A01","D01","D07","X26"]}'::jsonb),
 ('7480103','CTU-7480103','Kỹ thuật phần mềm','Đại trà','Cần Thơ',105,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb),
 ('7480103C','CTU-7480103','Kỹ thuật phần mềm (CTCLC)','Chất lượng cao','Cần Thơ',40,'{"THPT":["A01","D01","D07","X26"],"V-SAT":["A01","D01","D07"],"Học bạ":["A01","D01","D07","X26"]}'::jsonb),
 ('7480104','CTU-7480104','Hệ thống thông tin','Đại trà','Cần Thơ',105,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb),
 ('7480104C','CTU-7480104','Hệ thống thông tin (CTCLC)','Chất lượng cao','Cần Thơ',40,'{"THPT":["A01","D01","D07","X26"],"V-SAT":["A01","D01","D07"],"Học bạ":["A01","D01","D07","X26"]}'::jsonb),
 ('7480106','CTU-7480106','Kỹ thuật máy tính (Thiết kế vi mạch bán dẫn)','Đại trà','Cần Thơ',145,'{"THPT":["A00","A01","X06","X07"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X07"]}'::jsonb),
 ('7480107','CTU-7480107','Trí tuệ nhân tạo','Đại trà','Cần Thơ',200,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb),
 ('7480201','CTU-7480201','Công nghệ thông tin','Đại trà','Cần Thơ',145,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb),
 ('7480201C','CTU-7480201','Công nghệ thông tin (CTCLC)','Chất lượng cao','Cần Thơ',40,'{"THPT":["A01","D01","D07","X26"],"V-SAT":["A01","D01","D07"],"Học bạ":["A01","D01","D07","X26"]}'::jsonb),
 ('7480201H','CTU-7480201','Công nghệ thông tin - học tại Cơ sở Hậu Giang','Đại trà','Cơ sở Hậu Giang; năm thứ nhất và năm cuối tại Cần Thơ',40,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb),
 ('7480202','CTU-7480202','An toàn thông tin','Đại trà','Cần Thơ',80,'{"THPT":["A00","A01","X06","X26"],"V-SAT":["A00","A01"],"Học bạ":["A00","A01","X06","X26"]}'::jsonb)
)
INSERT INTO university_programs(program_code, major_id, institution, program_name, catalog_year,
 program_type, study_location, quota, combinations_by_method, official_url, last_verified)
SELECT p.program_code,m.major_id,'Trường Công nghệ Thông tin và Truyền thông - Đại học Cần Thơ',
 p.program_name,2026,p.program_type,p.study_location,p.quota,p.combinations,
 'https://tuyensinh.ctu.edu.vn/thong-tin-tuyen-sinh/166-d-i-h-c-chinh-quy/841-danh-muc-nganh-va-chi-tieu-tuyen-sinh-dhcq.html',DATE '2026-12-07'
FROM program_seed p JOIN majors m ON m.major_code=p.major_code
ON CONFLICT(program_code) DO UPDATE SET major_id=EXCLUDED.major_id, institution=EXCLUDED.institution,
 program_name=EXCLUDED.program_name,catalog_year=EXCLUDED.catalog_year,program_type=EXCLUDED.program_type,
 study_location=EXCLUDED.study_location,quota=EXCLUDED.quota,combinations_by_method=EXCLUDED.combinations_by_method,
 official_url=EXCLUDED.official_url,last_verified=EXCLUDED.last_verified;

INSERT INTO program_admission_records(program_code, admission_year, method, cutoff_score, score_note, source_url)
VALUES
 ('7480101',2026,'Điểm chuẩn trúng tuyển đợt 1',23.22,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480102',2026,'Điểm chuẩn trúng tuyển đợt 1',20.70,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480102C',2026,'Điểm chuẩn trúng tuyển đợt 1',18.85,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480103',2026,'Điểm chuẩn trúng tuyển đợt 1',22.20,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480103C',2026,'Điểm chuẩn trúng tuyển đợt 1',20.10,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480104',2026,'Điểm chuẩn trúng tuyển đợt 1',20.85,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480104C',2026,'Điểm chuẩn trúng tuyển đợt 1',19.28,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480106',2026,'Điểm chuẩn trúng tuyển đợt 1',24.03,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480107',2026,'Điểm chuẩn trúng tuyển đợt 1',20.55,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480201',2026,'Điểm chuẩn trúng tuyển đợt 1',23.73,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480201C',2026,'Điểm chuẩn trúng tuyển đợt 1',21.40,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480201H',2026,'Điểm chuẩn trúng tuyển đợt 1',17.60,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf'),
 ('7480202',2026,'Điểm chuẩn trúng tuyển đợt 1',22.85,'Dùng chung các phương thức THPT, học bạ và V-SAT sau quy đổi theo quy định của ĐHCT.','https://tuyensinh.ctu.edu.vn/images/upload/TT_TS/2026/TB2532_Thong-bao-ket-qua-va-diem-chuan_2026_web.pdf')
ON CONFLICT(program_code, admission_year, method) DO UPDATE SET
 cutoff_score=EXCLUDED.cutoff_score, score_note=EXCLUDED.score_note, source_url=EXCLUDED.source_url;

COMMIT;
