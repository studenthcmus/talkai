import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FaPlay, FaPause, FaMicrophone, FaStop, FaChevronLeft, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import './Shadowing.css';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    // Don't auto-redirect on 401, let component handle it
    return Promise.reject(error);
  }
);

export default function Shadowing() {
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [filterLevel, setFilterLevel] = useState('all');
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [isPlayingOriginal, setIsPlayingOriginal] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const originalAudioRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    console.log('🔑 Token present:', !!token);
    
    loadExercises();
    
    // Only load attempts if we have a token
    if (token) {
      loadAttempts();
    } else {
      console.warn('⚠️ No token - skipping attempts load. Please login again.');
    }
  }, [filterLevel]);

  const loadExercises = async () => {
    try {
      const params = filterLevel !== 'all' ? { level: filterLevel } : {};
      const response = await api.get('/shadowing/exercises', { params });
      setExercises(response.data);
    } catch (error) {
      console.error('Failed to load exercises:', error);
    }
  };

  const loadAttempts = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        console.log('❌ No token found, skipping attempts load');
        return;
      }
      
      console.log('🔐 Loading attempts with token:', token.substring(0, 30) + '...');
      console.log('🔐 Token length:', token.length);
      console.log('🔐 Authorization header will be:', `Bearer ${token.substring(0, 30)}...`);
      
      const response = await api.get('/shadowing/attempts');
      console.log('✅ Attempts loaded successfully:', response.data.length, 'attempts');
      setAttempts(response.data);
    } catch (error) {
      console.error('❌ Failed to load attempts:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Request config:', error.config?.headers);
      
      if (error.response?.status === 401) {
        console.error('🚫 Got 401 Unauthorized');
        // Check if token exists
        const token = localStorage.getItem('access_token');
        if (token) {
          try {
            // Decode and check expiration
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));
            const isExpired = Date.now() > payload.exp * 1000;
            console.log('Token expired?', isExpired, 'Expires at:', new Date(payload.exp * 1000));
          } catch (e) {
            console.error('Token parse error:', e);
          }
        }
        alert('⚠️ Session expired. Please login again.');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        window.location.href = '/';
      }
    }
  };

  const selectExercise = (exercise) => {
    setSelectedExercise(exercise);
    setResult(null);
    setAudioBlob(null);
  };

  const playOriginalAudio = () => {
    if (!selectedExercise) return;
    
    if (isPlayingOriginal) {
      // Stop playing
      window.speechSynthesis.cancel();
      setIsPlayingOriginal(false);
    } else {
      // Play using browser TTS (no Azure needed!)
      const utterance = new SpeechSynthesisUtterance(selectedExercise.transcript);
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang === 'en-US' && v.name.includes('Female')) 
        || voices.find(v => v.lang.startsWith('en-US')) 
        || voices[0];
      
      utterance.voice = englishVoice;
      utterance.rate = 0.85; // Slower for learning
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      utterance.onstart = () => setIsPlayingOriginal(true);
      utterance.onend = () => setIsPlayingOriginal(false);
      utterance.onerror = () => setIsPlayingOriginal(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Could not access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const submitAttempt = async () => {
    if (!audioBlob || !selectedExercise) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');

      const response = await api.post(
        `/shadowing/exercises/${selectedExercise._id}/submit`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      setResult(response.data);
      loadAttempts();
    } catch (error) {
      console.error('Failed to submit:', error);
      alert('Submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const backToList = () => {
    setSelectedExercise(null);
    setResult(null);
    setAudioBlob(null);
  };

  const getLevelColor = (level) => {
    const colors = {
      beginner: '#10b981',
      intermediate: '#f59e0b',
      advanced: '#ef4444',
    };
    return colors[level] || '#6b7280';
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  if (selectedExercise) {
    return (
      <div className="shadowing-container">
        <div className="shadowing-header">
          <button className="back-btn" onClick={backToList}>
            <FaChevronLeft /> Back
          </button>
          <h2>{selectedExercise.title}</h2>
        </div>

        <div className="shadowing-content">
          {/* Original Audio Player */}
          <div className="audio-section">
            <h3>🎧 Listen to the Original (Browser TTS)</h3>
            <button className="play-btn" onClick={playOriginalAudio}>
              {isPlayingOriginal ? <FaPause /> : <FaPlay />}
              {isPlayingOriginal ? 'Stop' : 'Play Original'}
            </button>
            <p className="duration">~{selectedExercise.duration}s</p>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '5px' }}>
              💡 Using browser's text-to-speech (no API needed)
            </p>
          </div>

          {/* Transcript */}
          <div className="transcript-section">
            <h3>📝 Transcript</h3>
            <p className="transcript-text">{selectedExercise.transcript}</p>
          </div>

          {/* Recording Section */}
          <div className="recording-section">
            <h3>🎤 Your Recording</h3>
            {!audioBlob ? (
              <button
                className={`record-btn ${isRecording ? 'recording' : ''}`}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isSubmitting}
              >
                {isRecording ? <FaStop /> : <FaMicrophone />}
                {isRecording ? 'Stop Recording' : 'Start Recording'}
              </button>
            ) : (
              <div className="recorded-controls">
                <audio src={URL.createObjectURL(audioBlob)} controls />
                <button className="submit-btn" onClick={submitAttempt} disabled={isSubmitting}>
                  {isSubmitting ? 'Analyzing...' : 'Submit & Compare'}
                </button>
                <button className="retry-btn" onClick={() => setAudioBlob(null)}>
                  Record Again
                </button>
              </div>
            )}
          </div>

          {/* Results */}
          {result && (
            <div className="results-section">
              <h3>📊 Results</h3>
              <div className="score-cards">
                <div className="score-card">
                  <div className="score-label">Overall</div>
                  <div
                    className="score-value"
                    style={{ color: getScoreColor(result.overallScore) }}
                  >
                    {result.overallScore}
                  </div>
                </div>
                <div className="score-card">
                  <div className="score-label">Accuracy</div>
                  <div className="score-value">{result.accuracyScore}</div>
                </div>
                <div className="score-card">
                  <div className="score-label">Fluency</div>
                  <div className="score-value">{result.fluencyScore}</div>
                </div>
                <div className="score-card">
                  <div className="score-label">Pronunciation</div>
                  <div className="score-value">{result.pronunciationScore}</div>
                </div>
              </div>

              <div className="word-comparison">
                <h4>Word-by-Word Comparison</h4>
                <div className="words-grid">
                  {result.detailedComparison?.map((item, index) => (
                    <div
                      key={index}
                      className={`word-item ${item.isCorrect ? 'correct' : 'incorrect'}`}
                    >
                      <span className="original-word">{item.original}</span>
                      <span className="user-word">{item.userSaid || '(missed)'}</span>
                      {item.isCorrect ? (
                        <FaCheckCircle className="check-icon" />
                      ) : (
                        <FaTimesCircle className="cross-icon" />
                      )}
                    </div>
                  ))}
                </div>
                <p className="match-summary">
                  Matched: {result.matchedWords}/{result.totalWords} words
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="shadowing-container">
      <div className="shadowing-header">
        <h1>🎯 Shadowing Practice</h1>
        <p>Listen, repeat, and improve your pronunciation!</p>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: '5px' }}>
          💡 Using browser's built-in text-to-speech - no API needed!
        </p>
        
        {/* Generate Exercises from Free APIs */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '15px', justifyContent: 'center' }}>
          <button 
            style={{
              padding: '10px 20px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '600',
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)',
              transition: 'all 0.3s'
            }}
            onClick={async () => {
              if (!confirm('Generate new exercises from free APIs? (Quotes, random sentences)')) return;
              try {
                const response = await api.post('/shadowing/generate-from-apis?count=10');
                alert(`✅ ${response.data.message}`);
                loadExercises();
              } catch (error) {
                alert('❌ Failed: ' + error.message);
              }
            }}
          >
            🌐 Generate from Free APIs
          </button>
          
          <button 
            style={{
              padding: '10px 20px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '600',
              boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)',
              transition: 'all 0.3s'
            }}
            onClick={async () => {
              try {
                const response = await api.get('/shadowing/daily-quote');
                alert(`💬 Quote: "${response.data.content}"\n\n- ${response.data.author}`);
              } catch (error) {
                alert('❌ Failed to fetch quote');
              }
            }}
          >
            💭 Daily Quote
          </button>
        </div>
      </div>

      {/* Level Filter */}
      <div className="level-filter">
        {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
          <button
            key={level}
            className={`filter-btn ${filterLevel === level ? 'active' : ''}`}
            onClick={() => setFilterLevel(level)}
          >
            {level.charAt(0).toUpperCase() + level.slice(1)}
          </button>
        ))}
      </div>

      {/* Exercise List */}
      <div className="exercises-grid">
        {exercises.map((exercise) => (
          <div key={exercise._id} className="exercise-card" onClick={() => selectExercise(exercise)}>
            <div
              className="exercise-level"
              style={{ backgroundColor: getLevelColor(exercise.level) }}
            >
              {exercise.level}
            </div>
            <h3>{exercise.title}</h3>
            <p>{exercise.description}</p>
            <div className="exercise-meta">
              <span>⏱️ {exercise.duration}s</span>
              <span>💬 {exercise.transcript.split(' ').length} words</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Attempts */}
      {attempts.length > 0 && (
        <div className="attempts-section">
          <h2>📈 Recent Attempts</h2>
          <div className="attempts-list">
            {attempts.slice(0, 5).map((attempt) => (
              <div key={attempt.id} className="attempt-item">
                <div className="attempt-info">
                  <strong>{attempt.exerciseTitle}</strong>
                  <span className="attempt-date">
                    {new Date(attempt.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div
                  className="attempt-score"
                  style={{ color: getScoreColor(attempt.overallScore) }}
                >
                  {attempt.overallScore}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
