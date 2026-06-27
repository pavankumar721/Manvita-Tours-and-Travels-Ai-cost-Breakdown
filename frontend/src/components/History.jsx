import { useState, useEffect, useRef, useCallback } from 'react';
import { History as HistoryIcon, Search, Compass, User, Calendar, Copy, Check, ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';

const History = ({ API_BASE_URL }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const speechUtteranceRef = useRef(null);
  const voicesRef = useRef([]);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/history`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setHistory(data);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    setTimeout(() => {
      fetchHistory();
    }, 0);
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [fetchHistory]);

  // Pre-load speech synthesis voices (Chrome/Edge load them asynchronously)
  useEffect(() => {
    if (window.speechSynthesis) {
      const loadVoices = () => {
        voicesRef.current = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      };
    }
  }, []);

  const handleCopy = (id, text, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const startSpeechWithVoices = (id, text, itemTone, systemVoices) => {
    const cleanText = text
      .replace(/\*\*/g, '')
      .replace(/#/g, '')
      .replace(/₹/g, 'Rupees ')
      .replace(/:/g, ',');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Assign to ref immediately so that any cancel() triggered before this can be distinguished
    speechUtteranceRef.current = utterance;

    utterance.onend = () => {
      console.log('Speech synthesis finished.');
      if (speechUtteranceRef.current === utterance) {
        setSpeakingId(null);
      }
    };
    utterance.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        console.error('Speech synthesis error:', e.error || e);
      }
      if (speechUtteranceRef.current === utterance) {
        setSpeakingId(null);
      }
    };
    
    const isFemale = itemTone === 'female';
    const femaleClues = ['heera', 'neerja', 'harshita', 'female', 'zira', 'hazel', 'susan', 'en-in-female', 'catherine', 'kira', 'lisa', 'karen', 'moira', 'veena', 'hema'];
    const maleClues = ['ravi', 'male', 'david', 'george', 'mark', 'en-in-male', 'richard', 'james', 'daniel'];

    const isVoiceFemale = (v) => femaleClues.some(clue => v.name.toLowerCase().includes(clue));
    const isVoiceMale = (v) => maleClues.some(clue => v.name.toLowerCase().includes(clue));
    const isIndian = (v) => {
      const langLower = v.lang.toLowerCase();
      const nameLower = v.name.toLowerCase();
      return langLower === 'en-in' || langLower.startsWith('en-in') || nameLower.includes('india') || nameLower.includes('indian');
    };
    const isEnglish = (v) => v.lang.toLowerCase().startsWith('en');

    const chosenVoice = systemVoices.find(v => isIndian(v) && (isFemale ? isVoiceFemale(v) : isVoiceMale(v))) ||
      systemVoices.find(v => isEnglish(v) && (isFemale ? isVoiceFemale(v) : isVoiceMale(v))) ||
      systemVoices.find(v => (isFemale ? isVoiceFemale(v) : isVoiceMale(v))) ||
      systemVoices.find(v => isIndian(v)) ||
      systemVoices.find(v => isEnglish(v)) ||
      (systemVoices.length > 0 ? systemVoices[0] : null);

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    window.speechSynthesis.cancel();
    setSpeakingId(id);
    
    setTimeout(() => {
      if (speechUtteranceRef.current === utterance) {
        window.speechSynthesis.speak(utterance);
      }
    }, 100);
  };

  const toggleSpeech = (id, text, itemTone, e) => {
    e.stopPropagation();
    if (!window.speechSynthesis) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    let systemVoices = voicesRef.current;
    if (!systemVoices || systemVoices.length === 0) {
      systemVoices = window.speechSynthesis.getVoices();
      voicesRef.current = systemVoices;
    }

    if (!systemVoices || systemVoices.length === 0) {
      let voicesLoaded = false;
      const onVoicesReady = () => {
        if (voicesLoaded) return;
        voicesLoaded = true;
        voicesRef.current = window.speechSynthesis.getVoices();
        window.speechSynthesis.removeEventListener('voiceschanged', onVoicesReady);
        startSpeechWithVoices(id, text, itemTone, voicesRef.current);
      };
      window.speechSynthesis.addEventListener('voiceschanged', onVoicesReady);
      setTimeout(() => {
        if (voicesLoaded) return;
        voicesLoaded = true;
        window.speechSynthesis.removeEventListener('voiceschanged', onVoicesReady);
        startSpeechWithVoices(id, text, itemTone, window.speechSynthesis.getVoices());
      }, 500);
      return;
    }

    startSpeechWithVoices(id, text, itemTone, systemVoices);
  };

  const filteredHistory = history.filter(item => 
    item.customer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.destination?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="history-view animated-fade-in">
      <div className="view-header">
        <h1 className="title-large">History Logs</h1>
        <p className="subtitle-large">Review, search, and listen to previously generated travel cost narrations.</p>
      </div>

      {/* Search Bar */}
      <div className="search-section glass-panel mb-6">
        <div className="search-bar-wrapper">
          <Search className="search-icon text-muted" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by customer or destination..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="glass-panel loading-state animated-scale-up">
          <HistoryIcon className="animate-spin text-accent" size={36} />
          <p className="mt-2 text-secondary">Loading history records...</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="glass-panel empty-state animated-scale-up">
          <HistoryIcon className="empty-state-icon text-muted" size={48} />
          <h3>No History Found</h3>
          <p className="text-secondary mt-2">
            {searchQuery ? 'No records match your search criteria.' : 'Create some cost narrations to see them here.'}
          </p>
        </div>
      ) : (
        <div className="history-timeline">
          {filteredHistory.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const isSpeaking = speakingId === item.id;
            const isCopied = copiedId === item.id;
            let dateVal = item.timestamp;
            if (dateVal && typeof dateVal === 'string' && !dateVal.endsWith('Z') && !dateVal.includes('+') && !dateVal.includes('GMT')) {
              if (dateVal.includes('T')) {
                dateVal = dateVal + 'Z';
              } else {
                dateVal = dateVal.replace(' ', 'T') + 'Z';
              }
            }
            const dateStr = dateVal 
              ? new Date(dateVal).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
              : 'Unknown Date';

            const cardColors = ['gold', 'teal', 'purple', 'emerald', 'rose', 'blue'];
            const accentClass = `card-accent-${cardColors[idx % cardColors.length]}`;

            return (
              <div 
                key={item.id} 
                className={`history-card glass-panel animated-scale-up ${isExpanded ? 'expanded' : ''} ${accentClass}`}
                style={{ animationDelay: `${idx * 0.05}s` }}
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <div className="history-card-header">
                  <div className="history-meta-group">
                    <div className="history-meta-title">
                      <User size={16} className="text-accent inline-block mr-1" />
                      <strong className="text-primary">{item.customer}</strong>
                      <span className="text-muted mx-2">to</span>
                      <Compass size={16} className="text-secondary inline-block mr-1" />
                      <strong className="text-primary">{item.destination}</strong>
                    </div>
                    <div className="history-date">
                      <Calendar size={14} className="inline-block mr-1" />
                      <span>{dateStr}</span>
                    </div>
                  </div>
                  
                  <div className="history-actions-group">
                    <span className="history-price">₹{Number(item.amount).toLocaleString('en-IN')}</span>
                    <button 
                      onClick={(e) => toggleSpeech(item.id, item.narration, item.tone, e)}
                      className={`btn-icon-circle mr-2 ${isSpeaking ? 'active' : ''}`}
                      title="Listen"
                    >
                      {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                    <button 
                      onClick={(e) => handleCopy(item.id, item.narration, e)}
                      className={`btn-icon-circle mr-2 ${isCopied ? 'success' : ''}`}
                      title="Copy"
                    >
                      {isCopied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
                    </button>

                    <button className="btn-icon-circle">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="history-card-body animated-fade-in" onClick={(e) => e.stopPropagation()}>
                    <div className="narration-text-content border-t mt-4 pt-4">
                      {item.narration?.split('\n').map((para, pIdx) => (
                        <p key={pIdx} className="narration-paragraph">{para}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default History;
