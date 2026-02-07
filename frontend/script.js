/**
 * Voice-Based Mock Interview Agent - Frontend JavaScript
 * Handles UI interactions, recording, speech-to-text, and API communication
 */

// ============================================================================
// CONFIGURATION & GLOBALS
// ============================================================================

const API_BASE_URL = "http://localhost:8000";
const BACKEND_TIMEOUT = 60000; // 60 seconds

// Global State
let interviewState = {
    interviewId: null,
    currentQuestion: 1,
    totalQuestions: 10,
    questions: [],
    answers: [],
    allAnswers: [], // Store for summary
    candidateName: "",
    candidateEmail: "",
    matchScore: 0,
    isRecording: false,
    recordingTime: 0,
    recordingInterval: null,
    mediaRecorder: null,
    audioChunks: [],
    finalTranscript: ""
};

// Web Audio & Speech Recognition APIs
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechRecognition = new SpeechRecognition();

// ============================================================================
// SPEECH RECOGNITION SETUP
// ============================================================================

speechRecognition.lang = "en-US";
speechRecognition.continuous = true; // Keep listening for long answers
speechRecognition.interimResults = true;

speechRecognition.onstart = () => {
    console.log("🎤 Speech recognition started");
    document.getElementById("statusText").textContent = "Listening...";
};

// Check for Secure Context (Required for Mic)
if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    alert("⚠️ Speech Recognition requires HTTPS or localhost!");
}

speechRecognition.onend = () => {
    console.log("🎤 Speech recognition service disconnected");

    // Only auto-restart if we are supposed to be recording
    if (interviewState.isRecording) {
        console.log("🔄 connection dropped, reconnecting in 1s...");
        setTimeout(() => {
            if (interviewState.isRecording) {
                try {
                    speechRecognition.start();
                } catch (e) {
                    console.error("Restart failed:", e);
                }
            }
        }, 1000); // 1 second delay to prevent rapid loops
    }
};

speechRecognition.onerror = (event) => {
    console.error("❌ Speech recognition error:", event.error);
    document.getElementById("statusText").textContent = `Error: ${event.error}`;
};

speechRecognition.onresult = (event) => {
    let interimTranscript = "";
    let finalTranscriptChunk = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
            finalTranscriptChunk += transcript + " ";
        } else {
            interimTranscript += transcript;
        }
    }

    // Update global state
    interviewState.finalTranscript += finalTranscriptChunk;

    // Display what we have so far
    const displayText = interviewState.finalTranscript + interimTranscript;
    console.log("🗣️ Hearing:", displayText);

    const transcriptEl = document.getElementById("transcriptText");
    transcriptEl.textContent = displayText;
    transcriptEl.style.display = "block"; // Ensure it's visible!

    // Also update the manual input just in case
    document.getElementById("manualAnswer").value = displayText;
};

// ============================================================================
// TEXT-TO-SPEECH SETUP
// ============================================================================

function playTextAudio(text) {
    /**
     * Play question audio using Web Speech API (TTS)
     * This is a browser native feature
     */
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        window.speechSynthesis.speak(utterance);
    } else {
        alert("Text-to-Speech not supported in this browser");
    }
}

// ============================================================================
// SCREEN NAVIGATION
// ============================================================================

function showScreen(screenNumber) {
    /**
     * Switch between the 3 main screens
     * Screen 1: Resume upload
     * Screen 2: Interview
     * Screen 3: Summary
     */
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });
    document.getElementById(`screen${screenNumber}`).classList.add("active");
}

function showLoading(show = true) {
    /**
     * Show/hide loading spinner overlay
     */
    const spinner = document.getElementById("loadingSpinner");
    if (show) {
        spinner.style.display = "flex";
    } else {
        spinner.style.display = "none";
    }
}

function showError(message) {
    /**
     * Display error message on Screen 1
     */
    const errorDiv = document.getElementById("errorMessage");
    errorDiv.textContent = message;
    errorDiv.style.display = "block";
    setTimeout(() => {
        errorDiv.style.display = "none";
    }, 5000);
}

// ============================================================================
// STEP 1: ANALYZE RESUME & JOB DESCRIPTION
// ============================================================================

document.getElementById("uploadForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    console.log("📝 Form submitted - Starting analysis...");

    try {
        showLoading(true);

        // Get form data
        const candidateName = document.getElementById("candidateName").value;
        const candidateEmail = document.getElementById("candidateEmail").value;
        const resumeFile = document.getElementById("resumeFile").files[0];
        const jobDescription = document.getElementById("jobDescription").value;

        // Validate inputs
        if (!candidateName || !candidateEmail || !resumeFile || !jobDescription) {
            throw new Error("All fields are required");
        }

        // Store candidate info
        interviewState.candidateName = candidateName;
        interviewState.candidateEmail = candidateEmail;

        // Create FormData for multipart request
        const formData = new FormData();
        formData.append("resume_file", resumeFile);
        formData.append("job_description", jobDescription);
        formData.append("candidate_name", candidateName);
        formData.append("candidate_email", candidateEmail);

        // Call backend /analyze endpoint
        console.log("📤 Sending to backend...");
        const response = await fetch(`${API_BASE_URL}/analyze`, {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || "Analysis failed");
        }

        const data = await response.json();
        console.log("✅ Analysis complete:", data);

        // Store interview data
        interviewState.interviewId = data.interview_id;
        interviewState.totalQuestions = data.total_questions;
        interviewState.matchScore = data.match_score;
        interviewState.questions = data.questions;

        // Update UI with interview info
        document.getElementById("totalQuestions").textContent = interviewState.totalQuestions;
        document.getElementById("debugInterviewId").textContent = interviewState.interviewId;

        // Move to Screen 2 (Interview)
        showScreen(2);
        loadNextQuestion();

    } catch (error) {
        console.error("❌ Error during analysis:", error);
        showError(error.message);
    } finally {
        showLoading(false);
    }
});

// ============================================================================
// STEP 2: INTERVIEW FLOW
// ============================================================================

function loadNextQuestion() {
    /**
     * Load and display the next interview question
     */
    console.log(`📌 Loading question ${interviewState.currentQuestion} of ${interviewState.totalQuestions}`);

    if (interviewState.currentQuestion > interviewState.totalQuestions) {
        console.log("✅ All questions answered");
        completeInterview();
        return;
    }

    // Get question (array is 0-indexed)
    const questionIndex = interviewState.currentQuestion - 1;
    const questionData = interviewState.questions[questionIndex];

    if (!questionData) {
        console.error("❌ Question not found");
        return;
    }

    // Update UI
    document.getElementById("currentQuestion").textContent = interviewState.currentQuestion;
    document.getElementById("questionText").textContent = questionData.question_text;
    document.getElementById("questionType").textContent = `Type: ${questionData.question_type}`;

    // Update progress bar
    const progress = (interviewState.currentQuestion / interviewState.totalQuestions) * 100;
    document.getElementById("progressFill").style.width = progress + "%";

    // Reset recording state
    resetRecordingUI();

    // Store current question text for later submission
    interviewState.currentQuestionText = questionData.question_text;

    console.log("Question loaded:", questionData);
}

function resetRecordingUI() {
    /**
     * Reset recording UI elements for new question
     */
    interviewState.isRecording = false;
    interviewState.recordingTime = 0;
    interviewState.finalTranscript = "";

    document.getElementById("recordBtn").textContent = "🎙️ Start Recording";
    document.getElementById("recordBtn").classList.remove("recording");
    document.getElementById("statusText").textContent = "Ready to record";
    document.getElementById("recordingTimer").textContent = "00:00";
    document.getElementById("transcriptText").textContent = "";
    document.getElementById("answerTranscript").style.display = "none";
    document.getElementById("submitAnswerBtn").style.display = "none";
    document.getElementById("manualAnswer").style.display = "none";
}

// Play Question Audio
document.getElementById("playAudioBtn").addEventListener("click", () => {
    const questionText = document.getElementById("questionText").textContent;
    const currentQIndex = interviewState.currentQuestion - 1;
    const questionData = interviewState.questions[currentQIndex];

    console.log("🔊 Playing audio for:", questionText);

    // Check if we have ElevenLabs audio from backend
    if (questionData && questionData.audio_base64) {
        console.log("🎵 Using ElevenLabs high-quality audio");
        try {
            const audio = new Audio("data:audio/mp3;base64," + questionData.audio_base64);
            audio.play().catch(e => {
                console.error("Audio play error:", e);
                // Fallback if playback fails
                playTextAudio(questionText);
            });
        } catch (e) {
            console.error("Audio creation error:", e);
            playTextAudio(questionText);
        }
    } else {
        console.log("🗣️ Using Web Speech API fallback");
        playTextAudio(questionText);
    }
});

// ============================================================================
// STEP 3: RECORDING & SPEECH-TO-TEXT
// ============================================================================

document.getElementById("recordBtn").addEventListener("click", () => {
    /**
     * Toggle recording on/off
     */
    if (!interviewState.isRecording) {
        startRecording();
    } else {
        stopRecording();
    }
});

function startRecording() {
    /**
     * Start recording user's voice
     */
    console.log("🎤 Recording started");

    interviewState.isRecording = true;
    interviewState.recordingTime = 0;
    interviewState.finalTranscript = "";

    // Update UI
    document.getElementById("recordBtn").textContent = "⏹️ Stop Recording";
    document.getElementById("recordBtn").classList.add("recording");
    document.getElementById("statusText").textContent = "Recording...";

    // Start timer
    interviewState.recordingInterval = setInterval(() => {
        interviewState.recordingTime++;
        const minutes = Math.floor(interviewState.recordingTime / 60);
        const seconds = interviewState.recordingTime % 60;
        const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.getElementById("recordingTimer").textContent = timeStr;
    }, 1000);

    // Explicitly request mic permission first (fixes some browser issues)
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            // Permission granted
            stream.getTracks().forEach(track => track.stop()); // Close stream, we just needed permission

            try {
                speechRecognition.start();
            } catch (e) {
                console.error("Already started", e);
            }
        })
        .catch(err => {
            console.error("Mic Access Denied:", err);
            alert("Microphone access denied! Please allow microphone access in your browser settings (click the lock icon in the address bar).");
            stopRecording();
        });
}

function stopRecording() {
    /**
     * Stop recording and process transcript
     */
    console.log("⏹️ Recording stopped");

    interviewState.isRecording = false;

    // Update UI
    document.getElementById("recordBtn").textContent = "🎙️ Start Recording";
    document.getElementById("recordBtn").classList.remove("recording");
    document.getElementById("statusText").textContent = "Ready to record";

    // Stop timer
    clearInterval(interviewState.recordingInterval);

    // Stop speech recognition
    speechRecognition.stop();

    // Show transcript and submit button
    if (interviewState.finalTranscript.trim()) {
        document.getElementById("answerTranscript").style.display = "block";
        document.getElementById("submitAnswerBtn").style.display = "block";
    } else {
        // If no speech recognized, show manual input
        document.getElementById("manualAnswer").style.display = "block";
        document.getElementById("submitAnswerBtn").style.display = "block";
        document.getElementById("statusText").textContent = "No speech detected - please type your answer";
    }
}

// ============================================================================
// STEP 4: SUBMIT ANSWER
// ============================================================================

document.getElementById("submitAnswerBtn").addEventListener("click", async () => {
    /**
     * Submit the answer and move to next question
     */
    try {
        showLoading(true);

        // Get answer text (from speech or manual input)
        let answerText = interviewState.finalTranscript.trim();
        if (!answerText) {
            answerText = document.getElementById("manualAnswer").value.trim();
        }

        if (!answerText) {
            alert("Please provide an answer");
            return;
        }

        console.log(`📝 Submitting answer for question ${interviewState.currentQuestion}`);

        // Prepare request
        const submitData = {
            interview_id: interviewState.interviewId,
            question_number: interviewState.currentQuestion,
            question_text: interviewState.currentQuestionText,
            answer_text: answerText
        };

        // Call backend /submit-answer endpoint
        const response = await fetch(`${API_BASE_URL}/submit-answer`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(submitData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || "Failed to submit answer");
        }

        const data = await response.json();
        console.log("✅ Answer submitted:", data);

        // Store answer for summary
        interviewState.allAnswers.push({
            question_number: interviewState.currentQuestion,
            question_text: interviewState.currentQuestionText,
            answer_text: answerText
        });

        // Check if interview is complete
        if (data.status === "interview_complete") {
            console.log("🎉 Interview completed!");
            completeInterview();
        } else {
            // Move to next question
            interviewState.currentQuestion++;
            loadNextQuestion();
        }

    } catch (error) {
        console.error("❌ Error submitting answer:", error);
        alert("Failed to submit answer: " + error.message);
    } finally {
        showLoading(false);
    }
});

// ============================================================================
// STEP 5: INTERVIEW COMPLETE & SUMMARY
// ============================================================================

async function completeInterview() {
    /**
     * Fetch summary and display results on Screen 3
     */
    try {
        showLoading(true);

        console.log("📊 Fetching interview summary...");

        // Call backend /summary endpoint
        const response = await fetch(`${API_BASE_URL}/summary/${interviewState.interviewId}`);

        if (!response.ok) {
            throw new Error("Failed to fetch summary");
        }

        const summaryData = await response.json();
        console.log("✅ Summary fetched:", summaryData);

        // Display summary on Screen 3
        displaySummary(summaryData);
        showScreen(3);

    } catch (error) {
        console.error("❌ Error fetching summary:", error);
        alert("Error fetching summary: " + error.message);
    } finally {
        showLoading(false);
    }
}

function displaySummary(data) {
    /**
     * Populate Screen 3 with interview results
     */
    // Candidate info
    document.getElementById("summaryName").textContent = data.candidate_name;
    document.getElementById("summaryEmail").textContent = data.candidate_email;
    document.getElementById("summaryMatch").textContent = data.match_score;

    // Scores
    document.getElementById("scoreResumeFit").textContent = data.evaluation.resume_fit_score;
    document.getElementById("scoreCommunication").textContent = data.evaluation.communication_score;
    document.getElementById("scoreProblemSolving").textContent = data.evaluation.problem_solving_score;
    document.getElementById("scoreConfidence").textContent = data.evaluation.confidence_score;
    document.getElementById("scoreOverall").textContent = data.evaluation.overall_score;

    // Feedback
    document.getElementById("summaryFeedback").textContent = data.evaluation.feedback;

    // Q&A List
    const qaList = document.getElementById("qaList");
    qaList.innerHTML = "";

    data.questions_and_answers.forEach((qa) => {
        const qaDiv = document.createElement("div");
        qaDiv.className = "qa-item";
        qaDiv.innerHTML = `
            <div class="qa-item-num">Question ${qa.question_number}</div>
            <div class="qa-item-q">Q: ${qa.question_text}</div>
            <div class="qa-item-a"><strong>A:</strong> ${qa.answer_text}</div>
        `;
        qaList.appendChild(qaDiv);
    });
}

function downloadSummary() {
    /**
     * Download interview summary as text file
     */
    const summaryContent = `
INTERVIEW SUMMARY
=================

Candidate: ${interviewState.candidateName}
Email: ${interviewState.candidateEmail}
Interview ID: ${interviewState.interviewId}
Date: ${new Date().toLocaleString()}

SCORES (0-10)
=============
Resume Fit: ${document.getElementById("scoreResumeFit").textContent}
Communication: ${document.getElementById("scoreCommunication").textContent}
Problem Solving: ${document.getElementById("scoreProblemSolving").textContent}
Confidence: ${document.getElementById("scoreConfidence").textContent}
Overall: ${document.getElementById("scoreOverall").textContent}

FEEDBACK
========
${document.getElementById("summaryFeedback").textContent}

QUESTIONS & ANSWERS
===================
${interviewState.allAnswers.map((qa, i) => `
Q${qa.question_number}: ${qa.question_text}
A: ${qa.answer_text}
`).join("\n---\n")}
    `;

    const blob = new Blob([summaryContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview_summary_${interviewState.candidateName.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

function restartInterview() {
    /**
     * Reset everything and go back to Screen 1
     */
    // Reset state
    interviewState = {
        interviewId: null,
        currentQuestion: 1,
        totalQuestions: 10,
        questions: [],
        answers: [],
        allAnswers: [],
        candidateName: "",
        candidateEmail: "",
        matchScore: 0,
        isRecording: false,
        recordingTime: 0,
        recordingInterval: null,
        mediaRecorder: null,
        audioChunks: [],
        finalTranscript: ""
    };

    // Clear form
    document.getElementById("uploadForm").reset();
    document.getElementById("errorMessage").style.display = "none";

    // Return to Screen 1
    showScreen(1);
};

// ============================================================================
// INITIALIZATION
// ============================================================================

console.log("✅ Frontend application loaded");
console.log("🌐 API Base URL:", API_BASE_URL);
