-- Hướng nghiệp: database schema and starter catalog
-- Run with psql after creating database major_recommendation_db.

CREATE TABLE IF NOT EXISTS roles (
  role_id SERIAL PRIMARY KEY,
  role_name VARCHAR(30) UNIQUE NOT NULL,
  description TEXT
);
INSERT INTO roles (role_name, description) VALUES
  ('student', 'Học sinh sử dụng chức năng tư vấn'),
  ('admin', 'Quản trị dữ liệu hệ thống')
ON CONFLICT (role_name) DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
  user_id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role_id INTEGER NOT NULL REFERENCES roles(role_id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
CREATE TABLE IF NOT EXISTS student_profiles (
  profile_id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  date_of_birth DATE,
  school_name VARCHAR(150),
  grade_level VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS subjects (
  subject_id SERIAL PRIMARY KEY,
  subject_code VARCHAR(20) UNIQUE NOT NULL,
  subject_name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);
INSERT INTO subjects (subject_code, subject_name) VALUES
  ('MATH','Toán học'), ('LITERATURE','Ngữ văn'), ('ENGLISH','Tiếng Anh'),
  ('PHYSICS','Vật lý'), ('CHEMISTRY','Hóa học'), ('BIOLOGY','Sinh học'),
  ('INFORMATICS','Tin học'), ('HISTORY','Lịch sử'), ('GEOGRAPHY','Địa lý')
ON CONFLICT (subject_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS student_scores (
  score_id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  subject_id INTEGER NOT NULL REFERENCES subjects(subject_id),
  score NUMERIC(4,2) NOT NULL CHECK (score >= 0 AND score <= 10),
  academic_year VARCHAR(20) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, subject_id, academic_year)
);
CREATE TABLE IF NOT EXISTS student_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  interest_tags TEXT[] NOT NULL DEFAULT '{}',
  skill_tags TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS majors (
  major_id SERIAL PRIMARY KEY,
  major_code VARCHAR(20) UNIQUE NOT NULL,
  major_name VARCHAR(150) NOT NULL,
  major_group VARCHAR(100),
  description TEXT,
  interest_tags TEXT[] NOT NULL DEFAULT '{}',
  skill_tags TEXT[] NOT NULL DEFAULT '{}'
);
ALTER TABLE majors ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
CREATE TABLE IF NOT EXISTS major_subject_weights (
  major_id INTEGER NOT NULL REFERENCES majors(major_id) ON DELETE CASCADE,
  subject_id INTEGER NOT NULL REFERENCES subjects(subject_id),
  weight NUMERIC(5,2) NOT NULL DEFAULT 1 CHECK (weight > 0),
  PRIMARY KEY (major_id, subject_id)
);
CREATE TABLE IF NOT EXISTS admission_records (
  admission_id SERIAL PRIMARY KEY,
  major_id INTEGER NOT NULL REFERENCES majors(major_id) ON DELETE CASCADE,
  institution VARCHAR(180) NOT NULL,
  academic_year INTEGER NOT NULL,
  method VARCHAR(120) NOT NULL,
  combination_code VARCHAR(30),
  cutoff_score NUMERIC(5,2),
  source_url TEXT,
  CHECK (cutoff_score IS NULL OR (cutoff_score >= 0 AND cutoff_score <= 30))
);
CREATE TABLE IF NOT EXISTS saved_majors (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  major_id INTEGER NOT NULL REFERENCES majors(major_id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, major_id)
);

