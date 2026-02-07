# 🎤 Voice-Based Mock Interview Agent - Complete Setup Guide

## PROJECT STRUCTURE

```
MICRO_PRJCT/
├── backend/
│   ├── .env                  # API Keys (KEEP PRIVATE!)
│   ├── requirements.txt      # Python dependencies
│   ├── main.py              # FastAPI application
│   ├── schema.sql           # Supabase database schema
│   └── venv/                # Python virtual environment
│
└── frontend/
    ├── index.html           # Main UI (3 screens)
    ├── styles.css           # Styling
    ├── script.js            # JavaScript logic
    └── server.js            # Frontend HTTP server
```

---

## STEP 1: SETUP BACKEND

### 1.1 Navigate to Backend Directory

```powershell
cd "c:\Users\ASUS\OneDrive\Desktop\MICRO_PRJCT\backend"
```

### 1.2 Activate Python Virtual Environment

```powershell
.\venv\Scripts\Activate.ps1
```

You should see `(venv)` in your PowerShell prompt.

### 1.3 Verify Python Installation

```powershell
python --version
pip --version
```

### 1.4 Install Python Dependencies

```powershell
pip install -r requirements.txt
```

**This installs:**
- ✅ FastAPI (web framework)
- ✅ Uvicorn (ASGI server)
- ✅ Groq (LLM API)
- ✅ Supabase (database)
- ✅ ElevenLabs (text-to-speech)
- ✅ PyPDF2 (PDF processing)
- ✅ And more...

### 1.5 Verify .env File

Check that `.env` file exists with your API keys:

```powershell
cat .env
```

You should see:
- ✅ GROQ_API_KEY
- ✅ ELEVENLABS_API_KEY
- ✅ SUPABASE_URL
- ✅ SUPABASE_ANON_KEY

---

## STEP 2: SETUP SUPABASE DATABASE

### 2.1 Go to Supabase Console

1. Open: https://app.supabase.com
2. Sign in with your email
3. Select your project
4. Go to **SQL Editor** (left sidebar)

### 2.2 Create Database Tables

1. Click **"New Query"**
2. Copy ALL content from `backend/schema.sql`
3. Paste into the SQL editor
4. Click **"Run"**

✅ **You should see message: "Success. No rows returned"**

### 2.3 Verify Tables Were Created

In SQL Editor, run:

```sql
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```

You should see:
- ✅ interviews
- ✅ questions
- ✅ answers
- ✅ scores

---

## STEP 3: START BACKEND SERVER

### 3.1 Ensure You're in the Backend Directory

```powershell
cd "c:\Users\ASUS\OneDrive\Desktop\MICRO_PRJCT\backend"
```

### 3.2 Ensure Virtual Environment is Activated

```powershell
.\venv\Scripts\Activate.ps1
```

### 3.3 Start FastAPI Server

```powershell
python main.py
```

**Expected output:**
```
✅ Backend starting up...
Backend ready!
Uvicorn running on http://0.0.0.0:8000
```

⚠️ **LEAVE THIS RUNNING IN TERMINAL**

### 3.4 Verify Backend is Working

Open a NEW PowerShell window and run:

```powershell
curl http://localhost:8000/
```

You should see:
```json
{"status":"Voice Interview Agent Backend is running"}
```

✅ **Backend is working!**

---

## STEP 4: SETUP FRONTEND

### 4.1 Navigate to Frontend Directory

```powershell
cd "c:\Users\ASUS\OneDrive\Desktop\MICRO_PRJCT\frontend"
```

### 4.2 Install Node Packages (Optional - Server.js uses only Node built-ins)

Node.js already installed. No need for npm packages.

---

## STEP 5: START FRONTEND SERVER

### 5.1 Start Node Server

In a NEW PowerShell window:

```powershell
cd "c:\Users\ASUS\OneDrive\Desktop\MICRO_PRJCT\frontend"
node server.js
```

**Expected output:**
```
🚀 Frontend server running at http://localhost:3000
📂 Serving files from: c:\Users\ASUS\OneDrive\Desktop\MICRO_PRJCT\frontend
✅ Open http://localhost:3000 in your browser
```

⚠️ **LEAVE THIS RUNNING IN TERMINAL**

---

## STEP 6: OPEN APPLICATION

### 6.1 Open Browser

1. Open any browser (Chrome, Edge, Firefox)
2. Go to: **http://localhost:3000**

### 6.2 You Should See

✅ **Screen 1: Resume & Job Description Upload**
- Input field for your name
- Input field for your email
- File upload for resume
- Text area for job description
- Blue "Analyze & Start Interview" button

---

## STEP 7: TEST THE APPLICATION

### 7.1 Sample Resume

```
JOHN DOE
Email: john@example.com
Phone: (555) 123-4567

PROFESSIONAL SUMMARY
Full Stack Engineer with 5+ years of experience in Python, JavaScript, and cloud platforms.

EXPERIENCE
Senior Backend Engineer | TechCorp | 2022-Present
- Built REST APIs using FastAPI and Node.js
- Designed PostgreSQL databases
- Worked with AWS and GCP

TECHNICAL SKILLS
- Languages: Python, JavaScript, SQL
- Frameworks: FastAPI, React, Node.js
- Databases: PostgreSQL, MongoDB
- Cloud: AWS, GCP, Azure

EDUCATION
Bachelor of Computer Science | State University | 2018
```

### 7.2 Sample Job Description

```
Senior Full Stack Engineer
TechCorp Inc.

We are looking for a Senior Full Stack Engineer to join our team!

Requirements:
- 5+ years of experience with Python or JavaScript
- Experience with FastAPI, Django, or Flask
- Strong database design skills (SQL/PostgreSQL)
- Cloud experience (AWS/GCP/Azure)
- Communication and problem-solving skills

Responsibilities:
- Design and build scalable APIs
- Work with cross-functional teams
- Mentor junior engineers
- Improve code quality and testing

Salary: Competitive
```

### 7.3 Start Interview

1. Enter your name and email
2. Click "Choose File" and select any PDF or TXT resume
3. Paste job description
4. Click "Analyze & Start Interview"

⏳ **Wait 10-30 seconds** (LLM is generating questions...)

### 7.4 Answer Questions

You will see:
- 📌 Question text
- 🔊 "Play Question Audio" button
- 🎙️ "Start Recording" button
- Text area to type answer

**How to answer:**
1. Click "Play Question Audio" to hear the question
2. Click "Start Recording" to record your voice answer
3. Speak your answer clearly
4. Click "Stop Recording" when done
5. Review your transcribed answer
6. Click "Submit Answer & Next Question"

**Or type your answer** if speech recognition doesn't work.

### 7.5 View Summary

After all questions are answered:
- ✅ See your interview scores (0-10)
- ✅ View all questions and answers
- ✅ Read AI feedback
- ✅ Download summary as text file

---

## TROUBLESHOOTING

### Issue: "Backend not responding"

**Solution:** 
1. Check that FastAPI is running: `curl http://localhost:8000/`
2. If not, start it: `python main.py` in backend folder

### Issue: "Speech recognition not working"

**Solution:**
1. Google Chrome, Edge, or Firefox required (not all browsers support it)
2. Must be on http://localhost:3000 (not HTTPS for mic access)
3. Browser will ask for microphone permission - click "Allow"
4. Or type your answer manually instead

### Issue: "Supabase connection error"

**Solution:**
1. Check .env file has correct SUPABASE_URL and SUPABASE_ANON_KEY
2. Verify tables exist in Supabase SQL editor
3. Check internet connection

### Issue: "Groq API error"

**Solution:**
1. Verify GROQ_API_KEY in .env is correct
2. Visit https://console.groq.com to confirm API key is valid
3. Check you have Groq free tier credits remaining

### Issue: "Port already in use"

**Solution:**
1. For backend (port 8000): `netstat -ano | findstr :8000`
2. For frontend (port 3000): `netstat -ano | findstr :3000`
3. Kill the process: `taskkill /PID <PID> /F`

---

## API ENDPOINTS REFERENCE

### POST /analyze
Upload resume and job description
```
Request:
{
  "resume_file": <file>,
  "job_description": "string",
  "candidate_name": "string",
  "candidate_email": "string"
}

Response:
{
  "interview_id": "uuid",
  "candidate_name": "string",
  "match_score": 0-100,
  "total_questions": 10,
  "questions": [
    {
      "question_number": 1,
      "question_text": "string",
      "question_type": "scenario|technical",
      "audio_base64": "string"
    }
  ]
}
```

### POST /submit-answer
Submit answer to a question
```
Request:
{
  "interview_id": "uuid",
  "question_number": 1,
  "question_text": "string",
  "answer_text": "string"
}

Response:
{
  "status": "continue|interview_complete",
  "message": "string",
  "next_question_number": 2 | null
}
```

### GET /summary/{interview_id}
Get interview summary and scores
```
Response:
{
  "interview_id": "uuid",
  "candidate_name": "string",
  "candidate_email": "string",
  "match_score": 0-100,
  "total_questions": 10,
  "total_answers": 10,
  "questions_and_answers": [
    {
      "question_number": 1,
      "question_text": "string",
      "answer_text": "string"
    }
  ],
  "evaluation": {
    "resume_fit_score": 0-10,
    "communication_score": 0-10,
    "problem_solving_score": 0-10,
    "confidence_score": 0-10,
    "overall_score": 0-10,
    "feedback": "string"
  }
}
```

---

## FEATURES IMPLEMENTED

✅ **Resume Upload**
- Supports PDF, TXT, DOC, DOCX
- Automatic text extraction from PDF

✅ **Interview Questions**
- 10-12 questions generated using Groq LLM
- At least 2 scenario-based questions
- Tailored to resume + job description

✅ **Speech Recognition**
- Voice recording using Web Speech API
- Real-time transcript display
- Manual text input fallback

✅ **Text-to-Speech**
- Questions played aloud using browser TTS
- Clear pronunciation

✅ **Data Storage**
- All questions, answers stored in Supabase
- Interview metadata tracked
- No data loss

✅ **Evaluation & Scoring**
- Resume fit analysis (0-100)
- Communication, problem-solving, confidence scores (0-10)
- AI-generated feedback using Groq

✅ **Summary Report**
- All Q&A displayed
- Score breakdown
- Downloadable summary file

---

## NEXT STEPS

1. **Test the application thoroughly**
2. **Share feedback on questions**
3. **Improve prompts in main.py if needed**
4. **Add more interview topics**
5. **Deploy to cloud** (optional)

---

## SUPPORT

For issues:
1. Check this file's **TROUBLESHOOTING** section
2. Review backend logs in terminal
3. Check browser console (F12 → Console)
4. Verify all API keys are correct

---

**Happy interviewing! 🎉**
