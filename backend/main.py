"""
Voice-Based Mock Interview Agent - Backend
Handles resume analysis, question generation, and interview management
"""

import os
import json
from datetime import datetime
from io import BytesIO
import re

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from groq import Groq
from supabase import create_client, Client
import PyPDF2
import requests

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="Voice Interview Agent", version="1.0.0")

# Add CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq client
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Initialize Supabase client
supabase: Client = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_ANON_KEY")
)

# Configuration
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")
ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"  # Rachel voice (free tier)

# ============================================================================
# PYDANTIC MODELS (Data Validation)
# ============================================================================

class AnalyzeRequest(BaseModel):
    """Request model for resume and job description analysis"""
    resume_text: str
    job_description: str
    candidate_email: str
    candidate_name: str


class SubmitAnswerRequest(BaseModel):
    """Request model for submitting interview answers"""
    interview_id: str
    question_number: int
    question_text: str
    answer_text: str


class EvaluationScore(BaseModel):
    """Score breakdown for candidate"""
    resume_fit_score: int
    communication_score: int
    problem_solving_score: int
    confidence_score: int
    overall_score: int
    feedback: str


# ============================================================================
# UTILITY FUNCTIONS
# ============================================================================

def extract_text_from_pdf(pdf_file: bytes) -> str:
    """
    Extract text from PDF file
    
    Args:
        pdf_file: Bytes of uploaded PDF
    
    Returns:
        Extracted text from PDF
    """
    try:
        pdf_reader = PyPDF2.PdfReader(BytesIO(pdf_file))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"PDF extraction failed: {str(e)}")


def generate_interview_questions(resume: str, job_description: str, candidate_name: str) -> list:
    """
    Generate 10-12 interview questions using Groq LLM
    
    Args:
        resume: Candidate's resume text
        job_description: Job requirements
        candidate_name: Candidate's name
    
    Returns:
        List of interview questions (mix of scenario-based and technical)
    """
    prompt = f"""
You are a senior technical interviewer. Generate exactly 10 interview questions for {candidate_name} based on their resume and the job description.

RESUME:
{resume}

JOB DESCRIPTION:
{job_description}

REQUIREMENTS:
1. Include AT LEAST 2 scenario-based questions about:
   - Handling conflict with team members
   - Dealing with project failure
   - Leadership experience
2. Remaining questions should be technical/professional and sound like a senior interviewer asking them
3. Return questions as a JSON array with this format:
[
  {{"question_number": 1, "question_text": "...", "type": "scenario_or_technical"}},
  {{"question_number": 2, "question_text": "...", "type": "scenario_or_technical"}},
  ...
]

Make questions conversational, realistic, and challenging. No numbering in the question text itself.
"""
    
    try:
        completion = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            max_tokens=2000,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        
        # Extract JSON from response
        response_text = completion.choices[0].message.content
        
        # Try to parse JSON
        try:
            questions = json.loads(response_text)
        except json.JSONDecodeError:
            # If JSON parsing fails, try to extract it
            import re
            json_match = re.search(r'\[.*\]', response_text, re.DOTALL)
            if json_match:
                questions = json.loads(json_match.group())
            else:
                raise ValueError("Could not extract questions from LLM response")
        
        return questions
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Question generation failed: {str(e)}")


def convert_text_to_speech(text: str) -> bytes:
    """
    Convert text to speech using ElevenLabs API
    
    Args:
        text: Text to convert to speech
    
    Returns:
        Audio bytes (MP3 format)
    """
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVENLABS_VOICE_ID}"
    
    headers = {
        "xi-api-key": ELEVENLABS_API_KEY,
        "Content-Type": "application/json"
    }
    
    data = {
        "text": text,
        "model_id": "eleven_monolingual_v1",
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.75
        }
    }
    
    try:
        response = requests.post(url, json=data, headers=headers)
        if response.status_code != 200:
            raise HTTPException(status_code=500, detail=f"ElevenLabs API error: {response.text}")
        return response.content
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Text-to-speech conversion failed: {str(e)}")


def calculate_resume_job_match(resume: str, job_description: str) -> float:
    """
    Calculate how well resume matches job description using Groq
    
    Args:
        resume: Candidate's resume
        job_description: Job requirements
    
    Returns:
        Match score (0-100)
    """
    prompt = f"""
Analyze how well this resume matches the job description.
Return ONLY a JSON object with this exact format:
{{"match_score": number_between_0_and_100, "missing_skills": ["skill1", "skill2"], "strong_matches": ["skill1", "skill2"]}}

RESUME:
{resume}

JOB DESCRIPTION:
{job_description}
"""
    
    try:
        completion = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            max_tokens=500,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        
        response_text = completion.choices[0].message.content
        
        try:
            result = json.loads(response_text)
            return result.get("match_score", 50)
        except json.JSONDecodeError:
            import re
            match = re.search(r'"match_score":\s*(\d+)', response_text)
            if match:
                return int(match.group(1))
            return 50
    
    except Exception as e:
        print(f"Resume match calculation error: {str(e)}")
        return 50


# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "Voice Interview Agent Backend is running"}


@app.post("/analyze")
async def analyze_resume_and_job(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    candidate_email: str = Form(...),
    candidate_name: str = Form(...)
):
    """
    Analyze resume and job description, generate interview questions
    
    - Extracts text from PDF/text resume
    - Analyzes job description
    - Calculates match score
    - Generates 10-12 interview questions
    - Creates interview record in Supabase
    - Returns questions with audio URLs
    
    Returns:
        JSON with interview_id, questions, audio URLs, and match score
    """
    try:
        # Read resume file
        resume_content = await resume_file.read()
        
        # Extract text from PDF or use as text
        if resume_file.filename.endswith('.pdf'):
            resume_text = extract_text_from_pdf(resume_content)
        else:
            resume_text = resume_content.decode('utf-8')
        
        # Validate inputs
        if not resume_text.strip() or not job_description.strip():
            raise HTTPException(status_code=400, detail="Resume and job description cannot be empty")
        
        # Calculate resume-job match
        match_score = calculate_resume_job_match(resume_text, job_description)
        
        # Generate interview questions
        questions = generate_interview_questions(resume_text, job_description, candidate_name)
        
        # Create interview record in Supabase
        interview_data = {
            "candidate_name": candidate_name,
            "candidate_email": candidate_email,
            "resume_text": resume_text,
            "job_description": job_description,
            "match_score": match_score,
            "total_questions": len(questions),
            "created_at": datetime.utcnow().isoformat(),
            "status": "in_progress"
        }
        
        response = supabase.table("interviews").insert(interview_data).execute()
        interview_id = response.data[0]["id"]
        
        # Convert each question to speech and prepare response
        questions_with_audio = []
        for q in questions:
            # Generate audio
            audio_bytes = convert_text_to_speech(q["question_text"])
            
            # Store audio URL (in real scenario, upload to storage)
            # For now, we'll pass audio bytes as base64 in response
            import base64
            audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
            
            questions_with_audio.append({
                "question_number": q["question_number"],
                "question_text": q["question_text"],
                "question_type": q.get("type", "technical"),
                "audio_base64": audio_base64  # Audio data in base64
            })
        
        return {
            "interview_id": interview_id,
            "candidate_name": candidate_name,
            "match_score": match_score,
            "total_questions": len(questions),
            "questions": questions_with_audio,
            "message": "Analysis complete. Ready to start interview!"
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/submit-answer")
async def submit_answer(request: SubmitAnswerRequest):
    """
    Store interview answer in Supabase
    
    - Receives answer text from speech-to-text conversion
    - Stores question + answer pair
    - Returns confirmation
    
    Returns:
        JSON with next_question_number or end interview signal
    """
    try:
        # Store answer in Supabase
        answer_data = {
            "interview_id": request.interview_id,
            "question_number": request.question_number,
            "question_text": request.question_text,
            "answer_text": request.answer_text,
            "submitted_at": datetime.utcnow().isoformat()
        }
        
        supabase.table("answers").insert(answer_data).execute()
        
        # Determine if interview continues or ends
        interview = supabase.table("interviews").select("total_questions").eq("id", request.interview_id).execute()
        total_questions = interview.data[0]["total_questions"]
        
        next_question_number = request.question_number + 1
        
        if next_question_number > total_questions:
            return {
                "status": "interview_complete",
                "message": "Interview completed!",
                "next_question_number": None
            }
        else:
            return {
                "status": "continue",
                "message": f"Question {next_question_number} coming up...",
                "next_question_number": next_question_number
            }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Answer submission failed: {str(e)}")


@app.get("/summary/{interview_id}")
async def get_summary(interview_id: str):
    """
    Get interview summary with all questions, answers, and evaluation scores
    
    - Fetches all Q&A from Supabase
    - Calculates evaluation scores
    - Returns formatted summary
    
    Returns:
        JSON with interview details, Q&A, and scores
    """
    try:
        # Fetch interview
        interview_response = supabase.table("interviews").select("*").eq("id", interview_id).execute()
        if not interview_response.data:
            raise HTTPException(status_code=404, detail="Interview not found")
        
        interview = interview_response.data[0]
        
        # Fetch all answers
        answers_response = supabase.table("answers").select("*").eq("interview_id", interview_id).order("question_number").execute()
        answers = answers_response.data
        
        # Calculate evaluation scores
        evaluation = evaluate_interview(interview, answers)
        
        return {
            "interview_id": interview_id,
            "candidate_name": interview["candidate_name"],
            "candidate_email": interview["candidate_email"],
            "match_score": interview["match_score"],
            "total_questions": interview["total_questions"],
            "total_answers": len(answers),
            "questions_and_answers": [
                {
                    "question_number": a["question_number"],
                    "question_text": a["question_text"],
                    "answer_text": a["answer_text"]
                }
                for a in answers
            ],
            "evaluation": {
                "resume_fit_score": evaluation["resume_fit_score"],
                "communication_score": evaluation["communication_score"],
                "problem_solving_score": evaluation["problem_solving_score"],
                "confidence_score": evaluation["confidence_score"],
                "overall_score": evaluation["overall_score"],
                "feedback": evaluation["feedback"]
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summary retrieval failed: {str(e)}")


def evaluate_interview(interview: dict, answers: list) -> dict:
    """
    Evaluate candidate's performance based on answers
    
    Args:
        interview: Interview record from Supabase
        answers: List of answer records
    
    Returns:
        Dictionary with evaluation scores (0-10 scale)
    """
    if not answers:
        return {
            "resume_fit_score": interview.get("match_score", 50) // 10,
            "communication_score": 5,
            "problem_solving_score": 5,
            "confidence_score": 5,
            "overall_score": 5,
            "feedback": "Interview incomplete"
        }
    
    # Use Groq to evaluate answers
    answers_text = "\n\n".join([
        f"Q{a['question_number']}: {a['question_text']}\nA: {a['answer_text']}"
        for a in answers
    ])
    
    prompt = f"""
Evaluate this candidate's interview performance. Return ONLY a JSON object with this format:
{{
  "communication_score": 0-10,
  "problem_solving_score": 0-10,
  "confidence_score": 0-10,
  "feedback": "Brief feedback (1-2 sentences)"
}}

INTERVIEW ANSWERS:
{answers_text}
"""
    
    try:
        completion = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            max_tokens=500,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        
        response_text = completion.choices[0].message.content
        
        try:
            eval_result = json.loads(response_text)
        except json.JSONDecodeError:
            import re
            comm_match = re.search(r'"communication_score":\s*(\d+)', response_text)
            prob_match = re.search(r'"problem_solving_score":\s*(\d+)', response_text)
            conf_match = re.search(r'"confidence_score":\s*(\d+)', response_text)
            
            eval_result = {
                "communication_score": int(comm_match.group(1)) if comm_match else 5,
                "problem_solving_score": int(prob_match.group(1)) if prob_match else 5,
                "confidence_score": int(conf_match.group(1)) if conf_match else 5,
                "feedback": "Evaluation complete"
            }
        
        # Calculate overall score
        resume_fit = interview.get("match_score", 50) // 10
        comm = eval_result.get("communication_score", 5)
        prob = eval_result.get("problem_solving_score", 5)
        conf = eval_result.get("confidence_score", 5)
        
        overall = (resume_fit + comm + prob + conf) // 4
        
        return {
            "resume_fit_score": resume_fit,
            "communication_score": comm,
            "problem_solving_score": prob,
            "confidence_score": conf,
            "overall_score": overall,
            "feedback": eval_result.get("feedback", "Interview completed successfully")
        }
    
    except Exception as e:
        print(f"Evaluation error: {str(e)}")
        return {
            "resume_fit_score": 5,
            "communication_score": 5,
            "problem_solving_score": 5,
            "confidence_score": 5,
            "overall_score": 5,
            "feedback": "Unable to evaluate at this time"
        }


# ============================================================================
# STARTUP & SHUTDOWN
# ============================================================================

@app.on_event("startup")
async def startup_event():
    """Initialize tables if they don't exist"""
    print("Backend starting up...")
    # Tables will be created via Supabase SQL setup
    print("Backend ready!")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
