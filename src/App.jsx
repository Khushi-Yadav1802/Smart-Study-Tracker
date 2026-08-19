import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, Flame, Plus, Clock, 
  BarChart2, PieChart as PieChartIcon, 
  Sun, Moon, X, Play, Pause, Save, User,
  MessageSquare, Send, Settings, Paperclip, FileText
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

const COLORS = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A06CD5', '#FF9671', '#2A9D8F'];



// Helper to format date as YYYY-MM-DD local time
const formatDate = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split('T')[0];
};

function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const fileInputRef = React.useRef(null);
  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('study_profile');
    return saved ? JSON.parse(saved) : null;
  });
  const [profileForm, setProfileForm] = useState({
    name: '', email: '', phone: '', photo: '', goal: ''
  });

  useEffect(() => {
    if (profile) {
      localStorage.setItem('study_profile', JSON.stringify(profile));
    }
  }, [profile]);
  
  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatAttachment, setChatAttachment] = useState(null); // { name, base64, mimeType }
  const envApiKey = import.meta.env.VITE_GEMINI_API_KEY;
  const [chatApiKey, setChatApiKey] = useState(() => envApiKey || localStorage.getItem('study_gemini_api_key') || '');
  const [chatMessages, setChatMessages] = useState(() => {
    const saved = localStorage.getItem('study_gemini_messages');
    return saved ? JSON.parse(saved) : [{ role: 'model', text: 'Hi! I am your AI Study Assistant. Click the "+" button to upload your syllabus or notes, and ask me anything!' }];
  });

  useEffect(() => {
    localStorage.setItem('study_gemini_api_key', chatApiKey);
  }, [chatApiKey]);

  useEffect(() => {
    localStorage.setItem('study_gemini_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);
  
  // App State: Subjects
  const [subjects, setSubjects] = useState(() => {
    const saved = localStorage.getItem('study_subjects');
    return saved ? JSON.parse(saved) : ['Java', 'DSA', 'Aptitude', 'React', 'System Design'];
  });
  const [isCustomSubject, setIsCustomSubject] = useState(false);
  const [customSubjectName, setCustomSubjectName] = useState('');
  
  // Derived Data (Moved up for initial state)
  const todayStr = formatDate(new Date());

  // Timer State
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerSubject, setTimerSubject] = useState('Java');
  const [timerIsCustom, setTimerIsCustom] = useState(false);
  const [timerCustomName, setTimerCustomName] = useState('');

  // Chart Filters
  const [pieFilter, setPieFilter] = useState('All Time');

  // App State: Sessions
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('study_sessions');
    if (saved) return JSON.parse(saved);
    return [
      // Dummy initial data for visualization
      { id: 1, subject: 'Java', duration: 120, date: formatDate(new Date(Date.now() - 86400000 * 2)) },
      { id: 2, subject: 'DSA', duration: 90, date: formatDate(new Date(Date.now() - 86400000 * 1)) },
      { id: 3, subject: 'Aptitude', duration: 60, date: formatDate(new Date(Date.now() - 86400000 * 1)) },
    ];
  });

  useEffect(() => {
    localStorage.setItem('study_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('study_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const allSubjects = useMemo(() => {
    const unique = new Set(subjects);
    sessions.forEach(s => unique.add(s.subject));
    return Array.from(unique);
  }, [subjects, sessions]);

  const allTimeSubjectTotals = useMemo(() => {
    const totals = {};
    sessions.forEach(s => {
      totals[s.subject] = (totals[s.subject] || 0) + s.duration;
    });
    return Object.entries(totals)
      .map(([name, minutes]) => ({ name, minutes }))
      .sort((a, b) => b.minutes - a.minutes); // sort by most studied
  }, [sessions]);

  // Modal Form State
  const [formData, setFormData] = useState({
    subject: 'Java',
    duration: 60,
    date: todayStr
  });

  // Apply dark mode class to body
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  // Timer Interval
  useEffect(() => {
    let interval = null;
    if (timerActive) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else if (!timerActive && timerSeconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartTimer = () => setTimerActive(true);
  const handlePauseTimer = () => setTimerActive(false);

  const handleOpenProfile = () => {
    setShowProfileModal(true);
    if (!profile) {
      setIsEditingProfile(true);
      setProfileForm({ name: '', email: '', phone: '', photo: '', goal: '' });
    } else {
      setIsEditingProfile(false);
    }
  };

  const handleEditProfile = () => {
    setProfileForm(profile || { name: '', email: '', phone: '', photo: '', goal: '' });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfile(profileForm);
    setIsEditingProfile(false);
  };

  const handleFileAttach = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Limit to 10MB for browser processing
    if (file.size > 10 * 1024 * 1024) {
      alert("File is too large! Please upload a file smaller than 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result.split(',')[1];
      setChatAttachment({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64: base64String
      });
    };
    reader.readAsDataURL(file);
    // Clear input
    e.target.value = null;
  };
  
  const handleSendChatMessage = async (e) => {
    e?.preventDefault();
    if (!chatInput.trim() && !chatAttachment) return;
    
    if (!chatApiKey) {
      alert("Please provide a Gemini API Key in your .env file or local storage first.");
      return;
    }

    const userMessage = { 
      role: 'user', 
      text: chatInput, 
      attachmentName: chatAttachment ? chatAttachment.name : null 
    };
    
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);

    const currentAttachment = chatAttachment;
    setChatAttachment(null);

    try {
      const parts = [{ text: chatInput || "Analyze the attached file." }];
      
      if (currentAttachment) {
        parts.push({
          inlineData: {
            data: currentAttachment.base64,
            mimeType: currentAttachment.mimeType
          }
        });
      }

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${chatApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: { temperature: 0.7 }
        })
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      const botText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";
      
      setChatMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { role: 'model', text: "Error connecting to Gemini API. Please ensure your key is valid and the file type is supported (Images/PDFs)." }]);
    } finally {
      setIsChatLoading(false);
    }
  };
  
  const handleStopAndSaveTimer = () => {
    setTimerActive(false);
    
    let finalSubject = timerSubject;
    if (timerIsCustom) {
      if (!timerCustomName.trim()) {
        alert("Please enter a custom subject name.");
        return;
      }
      finalSubject = timerCustomName.trim();
      if (!subjects.includes(finalSubject)) {
        setSubjects(prev => [...prev, finalSubject]);
      }
    }
    
    const minutesStudied = Math.ceil(timerSeconds / 60);
    
    if (minutesStudied > 0) {
      const newSession = {
        id: Date.now(),
        subject: finalSubject,
        duration: minutesStudied,
        date: todayStr
      };
      setSessions(prev => [...prev, newSession]);
    }
    
    // Reset timer
    setTimerSeconds(0);
    setTimerIsCustom(false);
    setTimerCustomName('');
  };

  const todaySessions = sessions.filter(s => s.date === todayStr);
  const totalMinutesToday = todaySessions.reduce((acc, s) => acc + s.duration, 0);
  
  let displayTimeToday;
  if (totalMinutesToday < 60) {
    displayTimeToday = <>{totalMinutesToday} <span style={{fontSize:'1.2rem', color:'var(--text-secondary)'}}>mins</span></>;
  } else {
    const h = Math.floor(totalMinutesToday / 60);
    const m = totalMinutesToday % 60;
    displayTimeToday = <>{h}<span style={{fontSize:'1.2rem', color:'var(--text-secondary)'}}>h</span> {m > 0 && <>{m}<span style={{fontSize:'1.2rem', color:'var(--text-secondary)'}}>m</span></>}</>;
  }

  // Calculate Streak
  const streak = useMemo(() => {
    const daysStudied = new Set(sessions.map(s => s.date));
    let currentStreak = 0;
    
    let dateToCheck = new Date();
    dateToCheck.setDate(dateToCheck.getDate() - 1);
    
    // Check backwards from yesterday
    while (true) {
      const dStr = formatDate(dateToCheck);
      if (daysStudied.has(dStr)) {
        currentStreak++;
        dateToCheck.setDate(dateToCheck.getDate() - 1);
      } else {
        break;
      }
    }
    
    // Add today if studied today
    if (daysStudied.has(todayStr)) {
      currentStreak++;
    }
    
    return currentStreak;
  }, [sessions, todayStr]);

  // Chart Data: Last 7 Days
  const weeklyData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = formatDate(d);
      
      const daySessions = sessions.filter(s => s.date === dateStr);
      const totalMins = daySessions.reduce((acc, s) => acc + s.duration, 0);
      
      data.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        hours: Number((totalMins / 60).toFixed(1))
      });
    }
    return data;
  }, [sessions]);

  // Chart Data: Subject Breakdown
  const subjectData = useMemo(() => {
    const breakdown = {};
    
    let filteredSessions = sessions;
    if (pieFilter === 'Today') {
      filteredSessions = sessions.filter(s => s.date === todayStr);
    } else if (pieFilter === 'Last 7 Days') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const limitStr = formatDate(sevenDaysAgo);
      filteredSessions = sessions.filter(s => s.date >= limitStr);
    }
    
    filteredSessions.forEach(s => {
      breakdown[s.subject] = (breakdown[s.subject] || 0) + s.duration;
    });
    
    return Object.entries(breakdown).map(([name, value]) => ({
      name,
      value
    })).filter(item => item.value > 0);
  }, [sessions, pieFilter, todayStr]);

  // Today's Subjects grouping
  const todaySubjects = useMemo(() => {
    const breakdown = {};
    todaySessions.forEach(s => {
      breakdown[s.subject] = (breakdown[s.subject] || 0) + s.duration;
    });
    return Object.entries(breakdown).map(([name, value], index) => ({
      name,
      minutes: value,
      color: COLORS[index % COLORS.length]
    }));
  }, [todaySessions]);

  const handleAddSession = (e) => {
    e.preventDefault();
    
    let finalSubject = formData.subject;
    
    if (isCustomSubject) {
      if (!customSubjectName.trim()) return;
      finalSubject = customSubjectName.trim();
      if (!subjects.includes(finalSubject)) {
        setSubjects([...subjects, finalSubject]);
      }
    }

    if (formData.date > todayStr) {
      alert("You cannot log study sessions in the future!");
      return;
    }

    const newSession = {
      id: Date.now(),
      subject: finalSubject,
      duration: parseInt(formData.duration, 10),
      date: formData.date
    };
    
    setSessions([...sessions, newSession]);
    setShowModal(false);
    
    // Reset to defaults
    setFormData({
      subject: finalSubject,
      duration: 60,
      date: todayStr
    });
    setIsCustomSubject(false);
    setCustomSubjectName('');
  };

  const todayDisplay = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      let displayValue = '';
      
      if (data.dataKey === 'hours') {
        displayValue = `${data.value} hrs`;
      } else {
        const mins = data.value;
        displayValue = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
      }

      return (
        <div style={{
          background: isDarkMode ? '#1e293b' : '#fff',
          border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`,
          padding: '10px',
          borderRadius: '8px',
          color: isDarkMode ? '#f8fafc' : '#0f172a'
        }}>
          <p style={{ fontWeight: 600, marginBottom: '4px' }}>{label || data.name}</p>
          <p style={{ margin: 0 }}>{displayValue}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <h1 className="header-title">Study Dashboard</h1>
          <p className="header-date">{todayDisplay}</p>
        </div>
        <div className="header-right">
          <button 
            className="theme-toggle" 
            onClick={() => setIsDarkMode(!isDarkMode)}
            title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} Mode`}
          >
            {isDarkMode ? <Sun size={24} color="#FFE66D" /> : <Moon size={24} color="#A06CD5" />}
          </button>
          <button className="primary-btn" onClick={handleOpenProfile} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
            <User size={20} />
            Profile
          </button>
        </div>
      </header>

      {/* Overview Stats */}
      <section className="overview-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon" style={{ color: '#4ECDC4' }}>
            <Clock size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{displayTimeToday}</span>
            <span className="stat-label">Studied Today</span>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon" style={{ color: '#FF6B6B' }}>
            <Flame size={32} className={streak > 0 ? 'streak-icon' : ''} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{streak} <span style={{fontSize:'1.2rem', color:'var(--text-secondary)'}}>days</span></span>
            <span className="stat-label">Current Streak</span>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon" style={{ color: '#FFE66D' }}>
            <BookOpen size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{todaySubjects.length}</span>
            <span className="stat-label">Subjects Today</span>
          </div>
        </div>
      </section>

      {/* Live Timer Section */}
      <section className="glass-card" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', borderLeft: '4px solid #4ECDC4' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="stat-icon" style={{ background: timerActive ? 'rgba(78, 205, 196, 0.2)' : 'rgba(255,255,255,0.05)', color: timerActive ? '#4ECDC4' : 'var(--text-secondary)' }}>
            <Play size={24} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontFamily: 'Outfit' }}>Live Study Session</h3>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>Track your time in real-time</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '250px' }}>
          <select 
            className="form-select"
            value={timerIsCustom ? "ADD_NEW" : timerSubject}
            onChange={(e) => {
              if (e.target.value === "ADD_NEW") {
                setTimerIsCustom(true);
              } else {
                setTimerIsCustom(false);
                setTimerSubject(e.target.value);
              }
            }}
            disabled={timerActive}
            style={{ padding: '0.6rem 1rem' }}
          >
            {allSubjects.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
            <option value="ADD_NEW">+ Add Custom Subject...</option>
          </select>
          
          {timerIsCustom && (
            <input 
              type="text" 
              className="form-input"
              placeholder="Subject name"
              value={timerCustomName}
              onChange={(e) => setTimerCustomName(e.target.value)}
              disabled={timerActive}
              style={{ padding: '0.6rem 1rem' }}
            />
          )}
        </div>

        <div style={{ fontSize: '2.5rem', fontFamily: 'Outfit', fontWeight: 'bold', color: timerActive ? '#4ECDC4' : 'var(--text-primary)', minWidth: '150px', textAlign: 'center', letterSpacing: '2px' }}>
          {formatTime(timerSeconds)}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {!timerActive ? (
            <button className="primary-btn" onClick={handleStartTimer} style={{ background: 'linear-gradient(135deg, #4ECDC4, #2A9D8F)' }}>
              <Play size={18} /> Start
            </button>
          ) : (
            <button className="primary-btn" onClick={handlePauseTimer} style={{ background: 'linear-gradient(135deg, #FF9671, #F4A261)' }}>
              <Pause size={18} /> Pause
            </button>
          )}
          
          {timerSeconds > 0 && (
            <button className="primary-btn" onClick={handleStopAndSaveTimer} style={{ background: 'linear-gradient(135deg, #FF6B6B, #E63946)' }}>
              <Save size={18} /> Save
            </button>
          )}
        </div>
      </section>

      {/* Main Grid: Charts & Details */}
      <main className="dashboard-main">
        {/* Left Column: Charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-card">
            <h2 className="card-title">
              <BarChart2 size={24} color="#4ECDC4" />
              Weekly Progress
            </h2>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="hours" fill="#4ECDC4" radius={[6, 6, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 className="card-title" style={{ margin: 0 }}>
                <PieChartIcon size={24} color="#A06CD5" />
                Subject Breakdown
              </h2>
              <select 
                className="form-select" 
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}
                value={pieFilter}
                onChange={(e) => setPieFilter(e.target.value)}
              >
                <option value="All Time">All Time</option>
                <option value="Today">Today</option>
                <option value="Last 7 Days">Last 7 Days</option>
              </select>
            </div>
            <div className="chart-container">
              {subjectData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {subjectData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: 'var(--text-primary)', fontSize: '14px', fontFamily: 'Inter' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  No subjects studied for this period.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Today's Subjects & All-Time Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 className="card-title" style={{ margin: 0 }}>
                <BookOpen size={24} color="#FF9671" />
                Today's Studies
              </h2>
              {todaySubjects.length > 0 && (
                <button className="primary-btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }} onClick={() => {
                  setFormData(prev => ({ ...prev, date: todayStr }));
                  setIsCustomSubject(false);
                  setCustomSubjectName('');
                  setShowModal(true);
                }}>
                  <Plus size={16} /> Add
                </button>
              )}
            </div>
            
            {todaySubjects.length > 0 ? (
              <div className="subject-list">
                {todaySubjects.map((subject, idx) => (
                  <div key={idx} className="subject-item">
                    <div className="subject-info">
                      <div className="subject-color" style={{ backgroundColor: subject.color }}></div>
                      <span className="subject-name">{subject.name}</span>
                    </div>
                    <span className="subject-time" style={{ '--subject-color': subject.color }}>
                      {Math.floor(subject.minutes / 60)}h {subject.minutes % 60}m
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <Clock size={48} opacity={0.5} />
                <p>No study sessions recorded today.</p>
                <button className="primary-btn" style={{ marginTop: '1rem' }} onClick={() => {
                  setFormData(prev => ({ ...prev, date: todayStr }));
                  setIsCustomSubject(false);
                  setCustomSubjectName('');
                  setShowModal(true);
                }}>
                  <Plus size={16} /> Add Study
                </button>
              </div>
            )}
          </div>

          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 className="card-title" style={{ margin: 0 }}>
                <BarChart2 size={24} color="#FFE66D" />
                All-Time Subject Totals
              </h2>
            </div>
            
            {allTimeSubjectTotals.length > 0 ? (
              <div className="subject-list">
                {allTimeSubjectTotals.map((subject, idx) => {
                  const subjectColor = COLORS[idx % COLORS.length];
                  return (
                    <div key={idx} className="subject-item">
                      <div className="subject-info">
                        <div className="subject-color" style={{ backgroundColor: subjectColor }}></div>
                        <span className="subject-name">{subject.name}</span>
                      </div>
                      <span className="subject-time" style={{ '--subject-color': subjectColor }}>
                        {subject.minutes >= 60 ? `${Math.floor(subject.minutes / 60)}h ${subject.minutes % 60}m` : `${subject.minutes}m`}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Clock size={32} opacity={0.5} style={{ marginBottom: '1rem' }} />
                <p>No study data available yet.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Add Study Session Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>
              <X size={24} />
            </button>
            <h2 className="modal-title">Log Study Session</h2>
            
            <form onSubmit={handleAddSession}>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <select 
                  className="form-select"
                  value={isCustomSubject ? "ADD_NEW" : formData.subject}
                  onChange={(e) => {
                    if (e.target.value === "ADD_NEW") {
                      setIsCustomSubject(true);
                    } else {
                      setIsCustomSubject(false);
                      setFormData({...formData, subject: e.target.value});
                    }
                  }}
                >
                  {allSubjects.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                  <option value="ADD_NEW">+ Add Custom Subject...</option>
                </select>
                
                {isCustomSubject && (
                  <input 
                    type="text" 
                    className="form-input"
                    style={{ marginTop: '0.8rem' }}
                    placeholder="Enter new subject name"
                    value={customSubjectName}
                    onChange={(e) => setCustomSubjectName(e.target.value)}
                    required
                  />
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Time Studied (minutes)</label>
                <input 
                  type="number" 
                  min="1"
                  className="form-input"
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input 
                  type="date" 
                  className="form-input"
                  value={formData.date}
                  max={todayStr}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>

              <button type="submit" className="primary-btn form-submit" style={{ justifyContent: 'center' }}>
                Save Session
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Profile Modal */}
      {showProfileModal && (
        <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <button className="modal-close" onClick={() => setShowProfileModal(false)}>
              <X size={24} />
            </button>
            <h2 className="modal-title" style={{ marginBottom: '1.5rem' }}>User Profile</h2>
            
            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} style={{ textAlign: 'left' }}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input type="text" className="form-input" required value={profileForm.name} onChange={(e) => setProfileForm({...profileForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" required value={profileForm.email} onChange={(e) => setProfileForm({...profileForm, email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="tel" className="form-input" value={profileForm.phone} onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Profile Photo (Optional)</label>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    {profileForm.photo ? (
                      <img src={profileForm.photo} alt="Preview" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #4ECDC4', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(78, 205, 196, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ECDC4', flexShrink: 0 }}>
                        <User size={24} />
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="form-input" 
                      style={{ padding: '0.4rem', cursor: 'pointer' }}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProfileForm({...profileForm, photo: reader.result});
                          };
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">My Goal</label>
                  <textarea className="form-input" required value={profileForm.goal} onChange={(e) => setProfileForm({...profileForm, goal: e.target.value})} rows="3" />
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                   {profile && (
                     <button type="button" className="primary-btn" style={{ flex: 1, background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)', justifyContent: 'center' }} onClick={() => setIsEditingProfile(false)}>Cancel</button>
                   )}
                   <button type="submit" className="primary-btn" style={{ flex: 1, justifyContent: 'center' }}>Save Profile</button>
                </div>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                {profile.photo ? (
                  <img src={profile.photo} alt="Profile" style={{ width: '100px', height: '100px', borderRadius: '50%', border: '4px solid #4ECDC4', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(78, 205, 196, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ECDC4' }}>
                    <User size={48} />
                  </div>
                )}
                <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{profile.name}</h3>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{profile.email}</p>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{profile.phone}</p>
                
                <div style={{ marginTop: '1.5rem', background: 'rgba(255, 255, 255, 0.03)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)', width: '100%' }}>
                  <h4 style={{ color: '#FFE66D', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <Flame size={18} /> My Goal
                  </h4>
                  <p style={{ margin: 0, fontStyle: 'italic', lineHeight: '1.5' }}>"{profile.goal}"</p>
                </div>
                
                <button className="primary-btn" style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} onClick={handleEditProfile}>
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Chatbot FAB */}
      <button className="chatbot-fab" onClick={() => setIsChatOpen(!isChatOpen)}>
        {isChatOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </button>

      {/* AI Chatbot Panel */}
      {isChatOpen && (
        <div className="chatbot-panel">
          <div className="chatbot-header">
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem' }}>
              <MessageSquare size={20} color="#A06CD5" /> AI Assistant
            </h3>
            <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setIsChatOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="chatbot-messages">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.role}`}>
                {msg.attachmentName && (
                  <div style={{ fontSize: '0.75rem', opacity: 0.7, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Paperclip size={12} /> {msg.attachmentName}
                  </div>
                )}
                {msg.text}
              </div>
            ))}
            {isChatLoading && (
              <div className="chat-message model" style={{ opacity: 0.7 }}>
                Thinking...
              </div>
            )}
          </div>

          {chatAttachment && (
            <div className="chat-attachment-preview">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={14} /> {chatAttachment.name}
              </span>
              <X size={14} style={{ cursor: 'pointer' }} onClick={() => setChatAttachment(null)} />
            </div>
          )}

          <form className="chatbot-input-area" onSubmit={handleSendChatMessage}>
            <button 
              type="button" 
              className="chat-attach-btn" 
              title="Attach Image or PDF"
              onClick={() => fileInputRef.current?.click()}
            >
              <Plus size={20} />
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              hidden 
              accept="image/*,application/pdf" 
              onChange={handleFileAttach} 
            />
            <input 
              type="text" 
              className="chat-input" 
              placeholder="Ask a question..." 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={isChatLoading}
            />
            <button type="submit" className="chat-send-btn" disabled={isChatLoading || (!chatInput.trim() && !chatAttachment)}>
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
