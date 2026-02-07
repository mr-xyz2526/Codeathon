# 🎤 Voice-Based Mock Interview Agent

A complete AI-powered voice interview system that conducts realistic mock interviews with speech recognition, text-to-speech, and intelligent evaluation.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![Python](https://img.shields.io/badge/python-3.12-blue.svg)
![Node.js](https://img.shields.io/badge/node-24.13.0-green.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## 🌟 Features

- **📄 Resume Analysis** - Upload PDF/TXT resumes and analyze against job descriptions
- **🤖 AI Question Generation** - 10-12 personalized interview questions using Groq LLM
- **🎙️ Voice Recording** - Speech-to-text for answering questions
- **🔊 Text-to-Speech** - Questions read aloud using ElevenLabs
- **📊 AI Evaluation** - Comprehensive scoring on communication, problem-solving, and confidence
- **💾 Database Storage** - All interviews stored in Supabase
- **📈 Summary Reports** - Detailed performance analysis with downloadable results

## 🎯 Demo

1. Upload your resume and job description
2. AI generates personalized interview questions
3. Answer questions using voice or text
4. Receive detailed performance scores and feedback

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Groq API** - LLM for question generation and evaluation
- **ElevenLabs** - Text-to-speech conversion
- **Supabase** - PostgreSQL database
- **PyPDF2** - PDF text extraction

### Frontend
- **HTML/CSS/JavaScript** - Pure vanilla frontend
- **Web Speech API** - Browser-based speech recognition
- **Speech Synthesis API** - Text-to-speech playback

## 📋 Prerequisites

- Python 3.12+
- Node.js 20+ (LTS)
- Supabase account (free tier)
- Groq API key (free tier)
- ElevenLabs API key (free tier)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/voice-interview-agent.git
cd voice-interview-agent
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and add your API keys
```

### 3. Database Setup

1. Go to [Supabase](https://app.supabase.com)
2. Create a new project
3. Open SQL Editor
4. Run the SQL from `backend/schema.sql`
5. Copy your project URL and anon key to `.env`

### 4. Start Backend Server

```bash
python main.py
```

Backend will run on `http://localhost:8000`

### 5. Start Frontend Server

```bash
cd ../frontend
node server.js
```

Frontend will run on `http://localhost:3000`

### 6. Open Application

Open your browser and go to `http://localhost:3000`

## 🔑 Environment Variables

Create a `.env` file in the `backend/` directory:

```env
GROQ_API_KEY=your_groq_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Get API Keys:
- **Groq**: https://console.groq.com
- **ElevenLabs**: https://elevenlabs.io
- **Supabase**: https://app.supabase.com

## 📁 Project Structure

```
voice-interview-agent/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── schema.sql          # Database schema
│   ├── .env.example        # Environment template
│   └── venv/               # Virtual environment (not in git)
├── frontend/
│   ├── index.html          # Main UI
│   ├── script.js           # JavaScript logic
│   ├── styles.css          # Styling
│   └── server.js           # Node.js server
├── .gitignore
└── README.md
```

## 🎮 Usage

1. **Upload Resume**: PDF or text file
2. **Enter Job Description**: Paste the job requirements
3. **Start Interview**: AI generates 10 questions
4. **Answer Questions**: 
   - Click "Play Audio" to hear the question
   - Click "Record" to answer with voice
   - Or type your answer manually
5. **View Results**: See your scores and detailed feedback

## 📊 Database Schema

- **interviews** - Main interview sessions
- **questions** - Generated interview questions
- **answers** - Candidate responses
- **scores** - Performance evaluations

## 🔒 Security

- ✅ API keys stored in `.env` (not committed to git)
- ✅ Environment variables for sensitive data
- ✅ CORS configured for local development
- ⚠️ For production: Enable Supabase RLS policies

## 🐛 Troubleshooting

### Speech Recognition Not Working
- Use Chrome or Edge browser
- Allow microphone permissions
- Check HTTPS/localhost requirement

### Backend Won't Start
- Verify Python 3.12+ is installed
- Check all dependencies installed: `pip list`
- Ensure `.env` file exists with valid API keys

### Database Errors
- Verify Supabase tables created
- Check API keys in `.env`
- Test connection in Supabase dashboard

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Groq](https://groq.com) - Fast LLM inference
- [ElevenLabs](https://elevenlabs.io) - High-quality text-to-speech
- [Supabase](https://supabase.com) - Open-source Firebase alternative
- [FastAPI](https://fastapi.tiangolo.com) - Modern Python web framework

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Built with ❤️ for better interview preparation**
