-- Voice-Based Mock Interview Agent - Supabase Database Schema
-- Run these SQL queries in your Supabase SQL editor (https://app.supabase.com)

-- ============================================================================
-- TABLE 1: INTERVIEWS
-- ============================================================================
-- Stores main interview session data

CREATE TABLE IF NOT EXISTS interviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  candidate_name TEXT NOT NULL,
  candidate_email TEXT NOT NULL,
  resume_text TEXT NOT NULL,
  job_description TEXT NOT NULL,
  match_score INTEGER,  -- 0-100 score of resume vs job fit
  total_questions INTEGER DEFAULT 10,
  status TEXT DEFAULT 'in_progress',  -- in_progress, completed, abandoned
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_interviews_email ON interviews(candidate_email);
CREATE INDEX IF NOT EXISTS idx_interviews_status ON interviews(status);

-- ============================================================================
-- TABLE 2: QUESTIONS
-- ============================================================================
-- Stores all interview questions (can be referenced for consistency)

CREATE TABLE IF NOT EXISTS questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT,  -- "scenario", "technical", "behavioral"
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_interview ON questions(interview_id);

-- ============================================================================
-- TABLE 3: ANSWERS
-- ============================================================================
-- Stores candidate's answers to each question

CREATE TABLE IF NOT EXISTS answers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  answer_text TEXT NOT NULL,
  submitted_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_answers_interview ON answers(interview_id);
CREATE INDEX IF NOT EXISTS idx_answers_question_num ON answers(interview_id, question_number);

-- ============================================================================
-- TABLE 4: SCORES
-- ============================================================================
-- Stores evaluation scores for each interview

CREATE TABLE IF NOT EXISTS scores (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
  resume_fit_score INTEGER,  -- 0-10
  communication_score INTEGER,  -- 0-10
  problem_solving_score INTEGER,  -- 0-10
  confidence_score INTEGER,  -- 0-10
  overall_score INTEGER,  -- 0-10
  feedback TEXT,
  evaluated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scores_interview ON scores(interview_id);

-- ============================================================================
-- OPTIONAL: ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- If you want to enable security, uncomment these:

-- ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "Enable read for all users" ON interviews FOR SELECT USING (true);
-- CREATE POLICY "Enable insert for all users" ON interviews FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Enable read for all users" ON answers FOR SELECT USING (true);
-- CREATE POLICY "Enable insert for all users" ON answers FOR INSERT WITH CHECK (true);

-- ============================================================================
-- HELPFUL QUERIES FOR TESTING
-- ============================================================================

-- Get all interviews:
-- SELECT * FROM interviews;

-- Get all answers for an interview:
-- SELECT * FROM answers WHERE interview_id = 'YOUR_INTERVIEW_ID' ORDER BY question_number;

-- Get scores for an interview:
-- SELECT * FROM scores WHERE interview_id = 'YOUR_INTERVIEW_ID';

-- Delete an interview and all related data:
-- DELETE FROM interviews WHERE id = 'YOUR_INTERVIEW_ID';
