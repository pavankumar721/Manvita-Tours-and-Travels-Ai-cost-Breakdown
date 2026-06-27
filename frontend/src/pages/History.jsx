import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  History as HistoryIcon, Search, Compass, User, Calendar, 
  Copy, Check, Volume2, VolumeX, Eye, ArrowDown
} from 'lucide-react';
import { api } from '../api';

const History = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Client-side pagination state
  const [visibleCount, setVisibleCount] = useState(6);
  
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const speechUtteranceRef = useRef(null);
  const voicesRef = useRef([]);

  const fetchHistory = useCallback(async () => {
    try {
      const data = await api.getHistory();
      if (Array.isArray(data)) {
        setHistory(data);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHistory();
    }, 0);
    return () => {
      clearTimeout(timer);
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

    const isVoiceFemale = (v) => {
      const nameLower = v.name.toLowerCase();
      return femaleClues.some(clue => nameLower.includes(clue));
    };

    const isVoiceMale = (v) => {
      const nameLower = v.name.toLowerCase();
      return maleClues.some(clue => nameLower.includes(clue));
    };

    const isIndian = (v) => {
      const langLower = v.lang.toLowerCase();
      const nameLower = v.name.toLowerCase();
      return langLower === 'en-in' || langLower.startsWith('en-in') || nameLower.includes('india') || nameLower.includes('indian');
    };

    const isEnglish = (v) => {
      return v.lang.toLowerCase().startsWith('en');
    };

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
    
    // Synchronous execution for mobile to preserve user gesture context
    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isMobile) {
      window.speechSynthesis.speak(utterance);
    } else {
      // Timeout workaround for Chrome/Edge where synchronous cancel() stops the subsequent speak()
      setTimeout(() => {
        if (speechUtteranceRef.current === utterance) {
          window.speechSynthesis.speak(utterance);
        }
      }, 100);
    }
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

    // Use cached voices from the ref (pre-loaded on mount)
    let systemVoices = voicesRef.current;
    if (!systemVoices || systemVoices.length === 0) {
      systemVoices = window.speechSynthesis.getVoices();
      voicesRef.current = systemVoices;
    }

    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    // If still empty, wait for the voiceschanged event and then start
    if (!systemVoices || systemVoices.length === 0) {
      if (isMobile) {
        // Speak synchronously on mobile, do not wait asynchronously for voiceschanged!
        startSpeechWithVoices(id, text, itemTone, []);
      } else {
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
      }
      return;
    }

    startSpeechWithVoices(id, text, itemTone, systemVoices);
  };

  const filteredHistory = history.filter(item => 
    item.customer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.destination?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedHistory = filteredHistory.slice(0, visibleCount);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 6);
  };

  return (
    <div className="history-view animated-fade-in">
      <div className="view-header">
        <h1 className="title-large">History Logs</h1>
        <p className="subtitle-large">Review, search, and listen to previously generated travel cost narrations.</p>
      </div>

      {/* Search Filter section */}
      <div className="search-section glass-panel glass-panel-3d glow-effect-3d mb-6">
        <div className="search-bar-wrapper">
          <Search className="search-icon text-muted" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by customer or destination..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(6); // Reset pagination on search change
            }}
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
        <>
          <div className="templates-grid animated-fade-in">
            {paginatedHistory.map((item, idx) => {
              const isSpeaking = speakingId === item.id;
              const isCopied = copiedId === item.id;
              
              let dateVal = item.created_at || item.timestamp;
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
                  className={`template-card glass-panel glass-panel-3d glow-effect-3d animated-scale-up ${accentClass}`}
                  style={{ animationDelay: `${idx * 0.05}s`, cursor: 'pointer' }}
                  onClick={() => navigate(`/history/${item.id}`)}
                >
                  <div className="template-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 className="template-name" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <User size={16} className="text-accent" />
                        <span>{item.customer}</span>
                      </h3>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        <Compass size={14} className="text-secondary" />
                        <span>{(item.from_city && item.to_city) ? `${item.from_city} to ${item.to_city}` : item.destination}</span>
                      </p>
                    </div>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                      ₹{Number(item.amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                  
                  <div className="template-card-body" style={{ margin: '14px 0', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <Calendar size={14} />
                      <span>{dateStr}</span>
                    </div>
                    {item.narration && (
                      <p className="text-muted text-sm line-clamp-3" style={{ marginTop: '8px', lineHeight: 1.4, height: '4.2em', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                        {item.narration}
                      </p>
                    )}
                  </div>

                  <div className="template-card-footer" style={{ display: 'flex', gap: '8px', marginTop: '12px' }} onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={(e) => toggleSpeech(item.id, item.narration, item.tone, e)}
                      className={`btn btn-secondary btn-3d ${isSpeaking ? 'active pulse' : ''}`}
                      style={{ flex: 1, padding: '8px', justifyContent: 'center' }}
                      title="Listen to Narration"
                    >
                      {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      <span style={{ fontSize: '0.8rem' }}>Listen</span>
                    </button>
                    <button 
                      onClick={(e) => handleCopy(item.id, item.narration, e)}
                      className={`btn btn-secondary btn-3d ${isCopied ? 'success' : ''}`}
                      style={{ flex: 1, padding: '8px', justifyContent: 'center' }}
                      title="Copy text"
                    >
                      {isCopied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
                      <span style={{ fontSize: '0.8rem' }}>Copy</span>
                    </button>
                    <button 
                      onClick={() => navigate(`/history/${item.id}`)}
                      className="btn btn-primary btn-3d"
                      style={{ padding: '8px 12px' }}
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>

                  </div>
                </div>
              );
            })}
          </div>

          {/* Load more triggers */}
          {visibleCount < filteredHistory.length && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
              <button 
                onClick={handleLoadMore} 
                className="btn btn-secondary btn-3d"
                style={{ gap: '8px', padding: '10px 24px' }}
              >
                <ArrowDown size={18} />
                <span>Load More Logs</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default History;
