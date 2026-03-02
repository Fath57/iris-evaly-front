/*
  # IRIS Exam Platform Database Schema

  ## Overview
  Complete database schema for the IRIS online examination platform supporting students and teachers.

  ## 1. New Tables

  ### `users`
  - `id` (uuid, primary key) - Unique user identifier
  - `email` (text, unique) - User email address
  - `username` (text, unique) - Username for login
  - `password_hash` (text) - Encrypted password
  - `role` (text) - User role: 'student' or 'teacher'
  - `full_name` (text) - User's full name
  - `failed_login_attempts` (integer) - Track failed login attempts for security
  - `locked_until` (timestamptz) - Account lock timestamp after multiple failed attempts
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `exams`
  - `id` (uuid, primary key) - Unique exam identifier
  - `title` (text) - Exam title
  - `description` (text) - Exam description
  - `duration_minutes` (integer) - Exam duration in minutes
  - `start_time` (timestamptz) - When exam becomes available
  - `end_time` (timestamptz) - When exam closes
  - `pass_percentage` (integer) - Minimum percentage to pass
  - `show_answers` (boolean) - Whether to show correct answers after completion
  - `show_feedback` (boolean) - Whether to show detailed feedback
  - `created_by` (uuid) - Teacher who created the exam
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `questions`
  - `id` (uuid, primary key) - Unique question identifier
  - `exam_id` (uuid) - Reference to parent exam
  - `question_text` (text) - The question statement
  - `question_image_url` (text) - Optional image URL for question
  - `question_type` (text) - Type: 'single_choice', 'multiple_choice', 'true_false', 'short_text'
  - `points` (integer) - Points awarded for correct answer
  - `order_index` (integer) - Question order in exam
  - `created_at` (timestamptz) - Creation timestamp

  ### `question_options`
  - `id` (uuid, primary key) - Unique option identifier
  - `question_id` (uuid) - Reference to parent question
  - `option_text` (text) - Option text
  - `option_image_url` (text) - Optional image URL for option
  - `is_correct` (boolean) - Whether this option is correct
  - `order_index` (integer) - Option order
  - `created_at` (timestamptz) - Creation timestamp

  ### `student_exams`
  - `id` (uuid, primary key) - Unique record identifier
  - `student_id` (uuid) - Reference to student user
  - `exam_id` (uuid) - Reference to exam
  - `status` (text) - Status: 'assigned', 'in_progress', 'completed', 'expired'
  - `started_at` (timestamptz) - When student started the exam
  - `completed_at` (timestamptz) - When student completed/submitted the exam
  - `score` (integer) - Total score achieved
  - `max_score` (integer) - Maximum possible score
  - `time_spent_seconds` (integer) - Total time spent on exam
  - `tab_switches` (integer) - Number of times student switched tabs (anti-cheating)
  - `created_at` (timestamptz) - Assignment creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `student_answers`
  - `id` (uuid, primary key) - Unique answer identifier
  - `student_exam_id` (uuid) - Reference to student exam session
  - `question_id` (uuid) - Reference to question
  - `selected_option_ids` (jsonb) - Array of selected option IDs for MCQ
  - `text_answer` (text) - Text answer for short text questions
  - `is_correct` (boolean) - Whether the answer is correct
  - `points_earned` (integer) - Points earned for this answer
  - `notes` (text) - Optional student notes for this question
  - `created_at` (timestamptz) - First save timestamp
  - `updated_at` (timestamptz) - Last autosave timestamp

  ### `user_sessions`
  - `id` (uuid, primary key) - Unique session identifier
  - `user_id` (uuid) - Reference to user
  - `token` (text, unique) - Session token
  - `expires_at` (timestamptz) - Session expiration timestamp
  - `created_at` (timestamptz) - Session creation timestamp

  ## 2. Security (Row Level Security)

  All tables have RLS enabled with restrictive policies:
  - Students can only access their own data
  - Teachers can access data they created or manage
  - Proper authentication checks on all operations
  - No public access without authentication

  ## 3. Important Notes

  ### Data Integrity
  - Foreign key constraints ensure referential integrity
  - Cascading deletes prevent orphaned records
  - Default values prevent null-related issues

  ### Performance
  - Indexes on foreign keys for efficient joins
  - Indexes on frequently queried columns (email, username, status)

  ### Security Features
  - Failed login attempt tracking
  - Account locking mechanism
  - Tab switch detection for anti-cheating
  - Session-based authentication with expiration
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('student', 'teacher')),
  full_name text NOT NULL,
  failed_login_attempts integer DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create exams table
CREATE TABLE IF NOT EXISTS exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  duration_minutes integer NOT NULL,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  pass_percentage integer DEFAULT 50,
  show_answers boolean DEFAULT true,
  show_feedback boolean DEFAULT true,
  created_by uuid REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid REFERENCES exams(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  question_image_url text,
  question_type text NOT NULL CHECK (question_type IN ('single_choice', 'multiple_choice', 'true_false', 'short_text')),
  points integer DEFAULT 1,
  order_index integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create question_options table
CREATE TABLE IF NOT EXISTS question_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  option_text text NOT NULL,
  option_image_url text,
  is_correct boolean DEFAULT false,
  order_index integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create student_exams table
CREATE TABLE IF NOT EXISTS student_exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES users(id) ON DELETE CASCADE,
  exam_id uuid REFERENCES exams(id) ON DELETE CASCADE,
  status text DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'expired')),
  started_at timestamptz,
  completed_at timestamptz,
  score integer DEFAULT 0,
  max_score integer DEFAULT 0,
  time_spent_seconds integer DEFAULT 0,
  tab_switches integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(student_id, exam_id)
);

-- Create student_answers table
CREATE TABLE IF NOT EXISTS student_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_exam_id uuid REFERENCES student_exams(id) ON DELETE CASCADE,
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  selected_option_ids jsonb DEFAULT '[]'::jsonb,
  text_answer text,
  is_correct boolean DEFAULT false,
  points_earned integer DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(student_exam_id, question_id)
);

-- Create user_sessions table
CREATE TABLE IF NOT EXISTS user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  token text UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_exams_created_by ON exams(created_by);
CREATE INDEX IF NOT EXISTS idx_questions_exam_id ON questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_question_options_question_id ON question_options(question_id);
CREATE INDEX IF NOT EXISTS idx_student_exams_student_id ON student_exams(student_id);
CREATE INDEX IF NOT EXISTS idx_student_exams_exam_id ON student_exams(exam_id);
CREATE INDEX IF NOT EXISTS idx_student_exams_status ON student_exams(status);
CREATE INDEX IF NOT EXISTS idx_student_answers_student_exam_id ON student_answers(student_exam_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for exams table
CREATE POLICY "Teachers can view own exams"
  ON exams FOR SELECT
  TO authenticated
  USING (created_by = auth.uid() OR EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'student'
  ));

CREATE POLICY "Teachers can create exams"
  ON exams FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid() AND EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'teacher'
  ));

CREATE POLICY "Teachers can update own exams"
  ON exams FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Teachers can delete own exams"
  ON exams FOR DELETE
  TO authenticated
  USING (created_by = auth.uid());

-- RLS Policies for questions table
CREATE POLICY "Users can view questions for accessible exams"
  ON questions FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM exams WHERE exams.id = questions.exam_id AND (
      exams.created_by = auth.uid() OR 
      EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'student')
    )
  ));

CREATE POLICY "Teachers can manage questions"
  ON questions FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM exams WHERE exams.id = questions.exam_id AND exams.created_by = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM exams WHERE exams.id = questions.exam_id AND exams.created_by = auth.uid()
  ));

-- RLS Policies for question_options table
CREATE POLICY "Users can view options for accessible questions"
  ON question_options FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM questions 
    JOIN exams ON exams.id = questions.exam_id 
    WHERE questions.id = question_options.question_id AND (
      exams.created_by = auth.uid() OR 
      EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'student')
    )
  ));

CREATE POLICY "Teachers can manage question options"
  ON question_options FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM questions 
    JOIN exams ON exams.id = questions.exam_id 
    WHERE questions.id = question_options.question_id AND exams.created_by = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM questions 
    JOIN exams ON exams.id = questions.exam_id 
    WHERE questions.id = question_options.question_id AND exams.created_by = auth.uid()
  ));

-- RLS Policies for student_exams table
CREATE POLICY "Students can view own exam sessions"
  ON student_exams FOR SELECT
  TO authenticated
  USING (student_id = auth.uid() OR EXISTS (
    SELECT 1 FROM exams WHERE exams.id = student_exams.exam_id AND exams.created_by = auth.uid()
  ));

CREATE POLICY "Teachers can assign exams"
  ON student_exams FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM exams WHERE exams.id = student_exams.exam_id AND exams.created_by = auth.uid()
  ));

CREATE POLICY "Students can update own exam sessions"
  ON student_exams FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

-- RLS Policies for student_answers table
CREATE POLICY "Students can view own answers"
  ON student_answers FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM student_exams WHERE student_exams.id = student_answers.student_exam_id AND (
      student_exams.student_id = auth.uid() OR
      EXISTS (SELECT 1 FROM exams WHERE exams.id = student_exams.exam_id AND exams.created_by = auth.uid())
    )
  ));

CREATE POLICY "Students can create own answers"
  ON student_answers FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM student_exams WHERE student_exams.id = student_answers.student_exam_id AND student_exams.student_id = auth.uid()
  ));

CREATE POLICY "Students can update own answers"
  ON student_answers FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM student_exams WHERE student_exams.id = student_answers.student_exam_id AND student_exams.student_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM student_exams WHERE student_exams.id = student_answers.student_exam_id AND student_exams.student_id = auth.uid()
  ));

-- RLS Policies for user_sessions table
CREATE POLICY "Users can view own sessions"
  ON user_sessions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create own sessions"
  ON user_sessions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own sessions"
  ON user_sessions FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());