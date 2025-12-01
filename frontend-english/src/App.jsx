import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import './App.css';
import Auth from './Auth';
import Shadowing from './Shadowing';
// Import Icons
import { FaMicrophone, FaStop, FaRobot, FaUser, FaVolumeUp, FaCog, FaSignOutAlt, FaComments, FaBookOpen } from 'react-icons/fa';

// 🔥 OPTIMIZATION: Create axios instance with request timeout and retry logic
const api = axios.create({
  timeout: 30000, // 30s timeout
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

// 🔥 Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🔥 OPTIMIZATION: Add retry interceptor
api.interceptors.response.use(
  response => response,
  async (error) => {
    const config = error.config;
    if (!config || !config.__retryCount) {
      config.__retryCount = 0;
    }
    
    config.__retryCount++;
    if (config.__retryCount <= 2 && error.response?.status >= 500) {
      await new Promise(resolve => setTimeout(resolve, 1000 * config.__retryCount));
      return api(config);
    }
    
    // Don't auto-reload on 401, let App handle via user state
    
    return Promise.reject(error);
  }
);

// 🔥 OPTIMIZATION: Memoized component for message rendering
const MessageBubble = React.memo(({ msg, onSpeak, renderIPA }) => (
  <div style={{maxWidth: '100%'}}>
    <div className={`bubble ${msg.role === 'user' ? 'user-bubble' : 'ai-bubble'}`}>
      {msg.text}
      {msg.role === 'ai' && (
        <div className="msg-tools">
          <button className="tool-btn" onClick={() => onSpeak(msg.text)}>
            <FaVolumeUp />
          </button>
        </div>
      )}
    </div>
    
    {/* 🔥 Grammar/Pronunciation Correction */}
    {msg.correction && msg.role === 'user' && (
      <div className="correction-box">
        <div className="correction-icon">💡</div>
        <div className="correction-content">
          <strong>Góp ý:</strong> {msg.correction}
        </div>
      </div>
    )}
    
    {/* 🔥 IPA Transcription: Click to hear pronunciation, errors highlighted in red */}
    {msg.user_ipa && msg.role === 'user' && renderIPA && renderIPA(msg.user_ipa, 'user', msg.pronunciation_detail)}
  </div>
));

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('access_token');
    // Only restore user if we have both user data and token
    return (savedUser && token) ? JSON.parse(savedUser) : null;
  });
  const [threadId] = useState(() => 'user-' + Math.random().toString(36).substr(2, 9));
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hello! I'm your AI Coach. Press the microphone to start practicing! 🎙️" }
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [currentPage, setCurrentPage] = useState('chat'); // 'chat' or 'shadowing'

  const [authChecking, setAuthChecking] = useState(true);
  
  const handleLogin = async (data) => {
    if (!data || !data.access_token || !data.user) {
      console.error('Invalid login data:', data);
      return;
    }
    
    try {
      console.log('🔐 Saving token to localStorage...');
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      console.log('✅ Token saved:', data.access_token.substring(0, 30) + '...');
      
      // Small delay to ensure localStorage is updated
      await new Promise(resolve => setTimeout(resolve, 100));
      
      setUser(data.user);
      console.log('✅ User state updated');
    } catch (error) {
      console.error('Error in handleLogin:', error);
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setUser(null);
    setMessages([{ role: 'ai', text: "Hello! I'm your AI Coach. Press the microphone to start practicing! 🎙️" }]);
  };
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(new AbortController());
  const speechSynthesisRef = useRef(null);
  const selectedVoiceRef = useRef(null);

  // 🔥 Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
      setAvailableVoices(englishVoices);
      if (englishVoices.length > 0 && !selectedVoice) {
        // Set default voice (prefer US English)
        const defaultVoice = englishVoices.find(v => v.lang === 'en-US') || englishVoices[0];
        setSelectedVoice(defaultVoice);
        selectedVoiceRef.current = defaultVoice;
      }
    };
    
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [selectedVoice]);

  // 🔥 Update ref when selectedVoice changes
  useEffect(() => {
    selectedVoiceRef.current = selectedVoice;
  }, [selectedVoice]);

  // Set auth checking to false after user state is determined
  useEffect(() => {
    setAuthChecking(false);
  }, [user]);

  // 🔥 OPTIMIZATION: Auto-scroll with passive event listener
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // 🔥 OPTIMIZATION: Memoized speakText function
  const speakText = useCallback((text) => {
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9; // Slightly slower for clarity
    if (selectedVoiceRef.current) {
      utterance.voice = selectedVoiceRef.current;
    }
    window.speechSynthesis.speak(utterance);
    speechSynthesisRef.current = utterance;
  }, []);

  // Hàm phát âm từ
  const speakWord = useCallback((word) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  // 🔥 Render IPA transcription với highlight từ sai và click để nghe
  const renderIPA = useCallback((ipaData, role, pronunciationDetail) => {
    if (!ipaData || !ipaData.ipa) return null;
    
    // Tạo set các từ sai từ pronunciation detail
    const errorWordsSet = new Set();
    if (role === 'user' && pronunciationDetail && pronunciationDetail.words) {
      pronunciationDetail.words.forEach(word => {
        if (word.AccuracyScore < 80) {
          errorWordsSet.add(word.Word.toLowerCase());
        }
      });
    }
    
    // Render IPA text với highlight từ sai
    const renderIPAText = () => {
      if (!ipaData.words || ipaData.words.length === 0) {
        return <div className="ipa-text">{ipaData.ipa}</div>;
      }
      
      return (
        <div className="ipa-text">
          {ipaData.words.map((wordData, idx) => {
            const isError = errorWordsSet.has(wordData.word.toLowerCase());
            return (
              <span key={idx}>
                <span 
                  className={`ipa-inline-word ${isError ? 'ipa-error-inline' : ''}`}
                  onClick={() => speakWord(wordData.word)}
                  title={`Click để nghe: ${wordData.word}`}
                  style={{ cursor: 'pointer' }}
                >
                  {wordData.ipa}
                </span>
                {idx < ipaData.words.length - 1 && ' '}
              </span>
            );
          })}
        </div>
      );
    };
    
    return (
      <div className={`ipa-transcription ${role === 'user' ? 'ipa-user' : 'ipa-ai'}`}>
        <div className="ipa-header">
          <span className="ipa-icon">🔤</span>
          <span className="ipa-label">IPA Transcription:</span>
        </div>
        {renderIPAText()}
      </div>
    );
  }, [speakWord]);

  const startRecording = useCallback(async () => {
    try {
      window.speechSynthesis.cancel();
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorderRef.current.onstop = sendAudioToServer;
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      alert("Please allow microphone access!");
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  const sendAudioToServer = useCallback(async () => {
    setLoading(true);
    // 🔥 OPTIMIZATION: Cancel previous request if still pending
    abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
    audioChunksRef.current = [];

    const formData = new FormData();
    formData.append('audio', audioBlob, 'voice.wav');
    formData.append('threadId', threadId);

    try {
      const response = await api.post('/api/chat', formData, {
        signal: abortControllerRef.current.signal
      });
      const data = response.data;

      // 🔍 DEBUG: Log pronunciation data
      console.log("📊 Pronunciation Detail:", data.pronunciation_detail);
      console.log("🔤 User IPA:", data.user_ipa);
      console.log("🔤 AI IPA:", data.ai_ipa);
      console.log("💡 Correction:", data.correction);

      setMessages(prev => [
        ...prev, 
        { 
          role: 'user', 
          text: data.transcription, 
          correction: data.correction,
          pronunciation_detail: data.pronunciation_detail,
          user_ipa: data.user_ipa
        },
        { 
          role: 'ai', 
          text: data.reply,
          ai_ipa: data.ai_ipa
        }
      ]);

      if (data.reply) speakText(data.reply);

    } catch (error) {
      if (error.code !== 'ECONNABORTED') {
        console.error(error);
        setMessages(prev => [...prev, { 
          role: 'ai', 
          text: "Sorry, I couldn't process that." 
        }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', text: "Oops! Something went wrong. Please try again." }]);
      }
    } finally {
      setLoading(false);
    }
  }, [threadId, speakText]);

  // Show loading while checking auth
  if (authChecking) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0e27',
        color: 'white',
        fontSize: '1.2rem'
      }}>
        Loading...
      </div>
    );
  }

  // Show auth screen if not logged in
  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  // Show Shadowing page if selected
  if (currentPage === 'shadowing') {
    return (
      <div style={{ minHeight: '100vh', width: '100%' }}>
        {/* Navigation Bar */}
        <div className="nav-bar">
          <h2 className="nav-logo">🎙️ English Coach AI</h2>
          <div className="nav-links">
            <button 
              className="nav-btn"
              onClick={() => setCurrentPage('chat')}
            >
              <FaComments /> Chat
            </button>
            <button 
              className="nav-btn active"
              onClick={() => setCurrentPage('shadowing')}
            >
              <FaBookOpen /> Shadowing
            </button>
          </div>
          <div className="nav-user">
            <span className="user-name">👤 {user.name}</span>
            <button className="logout-btn" onClick={handleLogout}>
              🚪 Logout
            </button>
          </div>
        </div>
        <Shadowing />
      </div>
    );
  }

  return (
    <div className="chat-container">
      {/* Navigation Bar */}
      <div className="nav-bar">
        <h2 className="nav-logo">🎙️ English Coach AI</h2>
        <div className="nav-links">
          <button 
            className="nav-btn active"
            onClick={() => setCurrentPage('chat')}
          >
            <FaComments /> Chat
          </button>
          <button 
            className="nav-btn"
            onClick={() => setCurrentPage('shadowing')}
          >
            <FaBookOpen /> Shadowing
          </button>
        </div>
        <div className="nav-user">
          <span className="user-name">👤 {user.name}</span>
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </div>

      {/* HEADER */}
      <div className="chat-header">
        <div className="avatar ai-avatar"><FaRobot /></div>
        <div className="header-title">
          <h2>AI Chat Coach</h2>
          <div style={{display:'flex', alignItems:'center', gap:'8px', fontSize:'0.8rem', color:'rgba(255, 255, 255, 0.9)'}}>
            <div style={{display:'flex', alignItems:'center', gap:'5px'}}>
              <div className="status-dot"></div> Online
            </div>
          </div>
        </div>
        <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
          <button 
            className="settings-btn voice-settings-btn" 
            onClick={() => setShowSettings(!showSettings)} 
            title="Voice Settings"
          >
            ⚙️
          </button>
          <button 
            className="settings-btn logout-btn" 
            onClick={handleLogout} 
            title="Logout"
          >
            🚪
          </button>
        </div>
      </div>

      {/* VOICE SETTINGS PANEL */}
      {showSettings && (
        <div className="settings-panel">
          <h3>🎤 AI Voice Settings</h3>
          <div className="voice-selector">
            <label>Choose AI Voice:</label>
            <select 
              value={selectedVoice?.name || ''}
              onChange={(e) => {
                const voice = availableVoices.find(v => v.name === e.target.value);
                setSelectedVoice(voice);
              }}
            >
              {availableVoices.map((voice, idx) => (
                <option key={idx} value={voice.name}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </div>
          {selectedVoice && (
            <button 
              className="test-voice-btn"
              onClick={() => speakText("Hello! This is how I sound.")}
            >
              🔊 Test Voice
            </button>
          )}
        </div>
      )}

      {/* MESSAGES LIST */}
      <div className="messages-area">
        {messages.map((msg, index) => (
          <div key={index} className={`message-group ${msg.role === 'user' ? 'user-message' : 'ai-message'}`}>
            <div className={`avatar ${msg.role === 'user' ? 'user-avatar' : 'ai-avatar'}`}>
              {msg.role === 'user' ? <FaUser /> : <FaRobot />}
            </div>
            <MessageBubble 
              msg={msg} 
              onSpeak={speakText}
              renderIPA={renderIPA}
            />
          </div>
        ))}

        {/* LOADING INDICATOR */}
        {loading && (
          <div className="message-group ai-message">
            <div className="avatar ai-avatar"><FaRobot /></div>
            <div className="bubble ai-bubble typing">
              <div className="dot"></div>
              <div className="dot"></div>
              <div className="dot"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* FOOTER CONTROLS */}
      <div className="input-area">
        {isRecording ? (
           <div className="wave-container">
             <div className="bar"></div>
             <div className="bar"></div>
             <div className="bar"></div>
             <div className="bar"></div>
             <div className="bar"></div>
           </div>
        ) : (
          <div style={{height: '20px', color:'#9ca3af', fontSize:'0.9rem'}}>Tap microphone to speak</div>
        )}

        <button 
          className={`record-btn ${isRecording ? 'recording' : ''}`}
          onClick={isRecording ? stopRecording : startRecording}
        >
          {isRecording ? <FaStop /> : <FaMicrophone />}
        </button>
      </div>
    </div>
  );
}

export default App;
