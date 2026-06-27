import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { 
  ArrowLeft, Compass, User, Calendar, Copy, Check, 
  Volume2, VolumeX, Printer, Share2, Download, RefreshCw 
} from 'lucide-react';
import { api } from '../api';
import { ErrorBanner } from './Generator';

const HistoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechUtteranceRef = useRef(null);
  const voicesRef = useRef([]);



  const fetchRecord = useCallback(async () => {
    try {
      setError('');
      const data = await api.getHistoryById(id);
      setRecord(data);
    } catch (err) {
      setError(err.message || 'Record not found');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecord();
    }, 0);
    return () => {
      clearTimeout(timer);
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [id, fetchRecord]);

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

  const handleCopy = () => {
    if (!record) return;
    navigator.clipboard.writeText(record.narration);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!record) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Trip cost breakdown for ${record.customer}`,
          text: record.narration
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      handleCopy();
      alert('Share API not supported. Copying narration text to clipboard instead.');
    }
  };

  const handleDownloadTxt = () => {
    if (!record) return;
    const element = document.createElement('a');
    const file = new Blob([record.narration], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Trip_Cost_Breakdown_${record.customer.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadPDF = () => {
    if (!record) return;

    const doc = new jsPDF();
    const FUEL_RATE_PER_KM = 18;
    const amountVal = Number(record.amount) || 0;
    let distanceKm = Number(record.distance);
    if (isNaN(distanceKm) || distanceKm <= 0) {
      distanceKm = Math.round(amountVal * 0.08) || 1;
    }
    let fuel = Math.round(distanceKm * FUEL_RATE_PER_KM);
    let toll = typeof record.toll_charges === 'number' && record.toll_charges >= 0 ? record.toll_charges : Math.round(distanceKm * 1.5);
    const tollsCount = typeof record.tolls_count === 'number' && record.tolls_count >= 0 ? record.tolls_count : Math.max(0, Math.floor(distanceKm / 60));
    let driverCharge = Math.max(1000, Math.round(distanceKm * 2));
    let distanceCharge = amountVal - (fuel + toll + driverCharge);

    // Proportional scaling if base fare falls below 20% of total
    if (distanceCharge < Math.round(amountVal * 0.20)) {
      const targetRemaining = Math.round(amountVal * 0.80);
      const sumOthers = fuel + toll + driverCharge;
      if (sumOthers > 0) {
        fuel = Math.round((fuel / sumOthers) * targetRemaining);
        toll = Math.round((toll / sumOthers) * targetRemaining);
        driverCharge = Math.round((driverCharge / sumOthers) * targetRemaining);
        distanceCharge = amountVal - (fuel + toll + driverCharge);
      }
    }

    // Styled PDF Header
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42);
    doc.text('MANIVTHA TOURS & TRAVELS', 20, 25);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('Custom & Luxury Vacation Curators', 20, 31);
    doc.text('Email: contact@manivthatravels.com | Phone: +91 98765 43210', 20, 36);

    doc.setLineWidth(0.5);
    doc.setDrawColor(203, 213, 225);
    doc.line(20, 42, 190, 42);

    // Summary Content
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.setFont('Helvetica', 'bold');
    doc.text('TRAVEL TRANSIT SUMMARY', 20, 52);

    doc.setFontSize(10);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(71, 85, 105); // slate-600

    doc.text(`Customer Name: ${record.customer}`, 20, 60);
    const routeStr = (record.from_city && record.to_city) 
      ? `${record.from_city} to ${record.to_city}` 
      : (record.destination || record.certain || '');
    doc.text(`Route: ${routeStr}`, 20, 66);
    const dateVal = record.created_at || record.timestamp;
    const dateStr = dateVal ? new Date(dateVal).toLocaleDateString('en-IN') : 'N/A';
    doc.text(`Date Generated: ${dateStr}`, 20, 72);

    // Expense Table Allocation
    doc.setFont('Helvetica', 'bold');
    doc.text('Expense Category', 20, 85);
    doc.text('Allocation', 110, 85);
    doc.text('Estimated Cost (INR)', 140, 85);
    doc.line(20, 88, 190, 88);

    doc.setFont('Helvetica', 'normal');
    let y = 95;
    const rows = [
      ['Fuel Charges', 'Fuel-driven cost', `Rs. ${fuel.toLocaleString('en-IN')}`],
      ['Driver Charge & Allowance', 'Allowance & daily fee', `Rs. ${driverCharge.toLocaleString('en-IN')}`],
      ['Toll Charges', `Highway tolls & transit fees (${tollsCount} tolls)`, `Rs. ${toll.toLocaleString('en-IN')}`],
      ['Distance Base Fare & Vehicle Charges', 'Base rental & wear charges', `Rs. ${distanceCharge.toLocaleString('en-IN')}`]
    ];

    rows.forEach(row => {
      const lines0 = doc.splitTextToSize(row[0], 85);
      const lines1 = doc.splitTextToSize(row[1], 28);
      const lines2 = doc.splitTextToSize(row[2], 45);
      
      const maxLines = Math.max(lines0.length, lines1.length, lines2.length);
      
      doc.text(lines0, 20, y);
      doc.text(lines1, 110, y);
      doc.text(lines2, 140, y);
      
      y += maxLines * 5 + 2;
    });

    doc.line(20, y - 2, 190, y - 2);
    doc.setFont('Helvetica', 'bold');
    doc.text('Grand Total package price', 20, y + 3);
    doc.text('100%', 110, y + 3);
    doc.text(`Rs. ${amountVal.toLocaleString('en-IN')}`, 140, y + 3);

    doc.setFont('Helvetica', 'normal');
    y += 7;
    doc.text(`Estimated Distance: ${distanceKm} km`, 20, y + 3);

    doc.line(20, y + 8, 190, y + 8);

    // AI Narration block
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('AI Generated Travel Narration', 20, y + 18);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    // Sanitize narration: strip markdown, replace ₹ with Rs. and clean up unicode characters to prevent jsPDF encoding corruption
    const pdfSafeNarration = record.narration
      .replace(/^###\s+/gm, '')      // Strip H3 headers
      .replace(/^##\s+/gm, '')       // Strip H2 headers
      .replace(/^#\s+/gm, '')        // Strip H1 headers
      .replace(/\*\*/g, '')          // Strip bold markers
      .replace(/\*/g, '')            // Strip italic markers
      .replace(/₹/g, 'Rs.')          // Replace ₹ with PDF-safe Rs.
      .replace(/[\u2018\u2019]/g, "'") // Replace smart single quotes
      .replace(/[\u201c\u201d]/g, '"') // Replace smart double quotes
      .replace(/[\u2013\u2014]/g, '-') // Replace em/en dashes
      // eslint-disable-next-line no-control-regex
      .replace(/[^\x00-\xFF]/g, '');   // Strip any remaining non-Latin-1 chars
    const splitText = doc.splitTextToSize(pdfSafeNarration, 160);
    let textY = y + 25;
    const pageHeight = 275;

    splitText.forEach(line => {
      if (textY > pageHeight) {
        doc.addPage();
        textY = 20;
      }
      doc.text(line, 20, textY);
      textY += 6;
    });

    doc.save(`Trip_Cost_Breakdown_${record.customer.replace(/\s+/g, '_')}.pdf`);
  };

  const startSpeechWithVoices = (systemVoices) => {
    if (!record) return;

    const cleanText = record.narration
      .replace(/\*\*/g, '')
      .replace(/#/g, '')
      .replace(/₹/g, 'Rupees ')
      .replace(/:/g, ',');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    speechUtteranceRef.current = utterance;

    utterance.onend = () => {
      console.log('Speech synthesis finished.');
      if (speechUtteranceRef.current === utterance) {
        setIsSpeaking(false);
      }
    };
    utterance.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        console.error('Speech synthesis error:', e.error || e);
      }
      if (speechUtteranceRef.current === utterance) {
        setIsSpeaking(false);
      }
    };

    const isFemale = record.tone === 'female';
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
    setIsSpeaking(true);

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

  const toggleSpeech = () => {
    if (!window.speechSynthesis) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!record) return;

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
        startSpeechWithVoices([]);
      } else {
        let voicesLoaded = false;
        const onVoicesReady = () => {
          if (voicesLoaded) return;
          voicesLoaded = true;
          voicesRef.current = window.speechSynthesis.getVoices();
          window.speechSynthesis.removeEventListener('voiceschanged', onVoicesReady);
          startSpeechWithVoices(voicesRef.current);
        };
        window.speechSynthesis.addEventListener('voiceschanged', onVoicesReady);
        setTimeout(() => {
          if (voicesLoaded) return;
          voicesLoaded = true;
          window.speechSynthesis.removeEventListener('voiceschanged', onVoicesReady);
          startSpeechWithVoices(window.speechSynthesis.getVoices());
        }, 500);
      }
      return;
    }

    startSpeechWithVoices(systemVoices);
  };

  if (loading) {
    return (
      <div className="glass-panel loading-state animated-scale-up" style={{ margin: '100px auto', maxWidth: '500px' }}>
        <RefreshCw className="animate-spin text-accent" size={36} />
        <p className="mt-2 text-secondary">Loading details for log #{id}...</p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto' }}>
        <button onClick={() => navigate('/history')} className="btn btn-secondary mb-4">
          <ArrowLeft size={16} />
          <span>Back to History</span>
        </button>
        <ErrorBanner message={error || 'Failed to load details.'} onRetry={fetchRecord} />
      </div>
    );
  }

  const FUEL_RATE_PER_KM = 18;
  const amountVal = Number(record.amount) || 0;
  let distanceKm = Number(record.distance);
  if (isNaN(distanceKm) || distanceKm <= 0) {
    distanceKm = Math.round(amountVal * 0.08) || 1;
  }
  let fuel = Math.round(distanceKm * FUEL_RATE_PER_KM);
  let toll = typeof record.toll_charges === 'number' && record.toll_charges >= 0 ? record.toll_charges : Math.round(distanceKm * 1.5);
  const tollsCount = typeof record.tolls_count === 'number' && record.tolls_count >= 0 ? record.tolls_count : Math.max(0, Math.floor(distanceKm / 60));
  let driverCharge = Math.max(1000, Math.round(distanceKm * 2));
  let distanceCharge = amountVal - (fuel + toll + driverCharge);

  // Proportional scaling if base fare falls below 20% of total
  if (distanceCharge < Math.round(amountVal * 0.20)) {
    const targetRemaining = Math.round(amountVal * 0.80);
    const sumOthers = fuel + toll + driverCharge;
    if (sumOthers > 0) {
      fuel = Math.round((fuel / sumOthers) * targetRemaining);
      toll = Math.round((toll / sumOthers) * targetRemaining);
      driverCharge = Math.round((driverCharge / sumOthers) * targetRemaining);
      distanceCharge = amountVal - (fuel + toll + driverCharge);
    }
  }

  let dateVal = record.created_at || record.timestamp;
  if (dateVal && typeof dateVal === 'string' && !dateVal.endsWith('Z') && !dateVal.includes('+') && !dateVal.includes('GMT')) {
    if (dateVal.includes('T')) {
      dateVal = dateVal + 'Z';
    } else {
      dateVal = dateVal.replace(' ', 'T') + 'Z';
    }
  }
  const dateStr = dateVal
    ? new Date(dateVal).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })
    : 'Unknown Date';

  return (
    <div className="history-detail-view animated-fade-in" style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => navigate('/history')} className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Back to History</span>
          </button>

        </div>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Log ID: #{record.id}</span>
      </div>

      <div className="glass-panel" style={{ padding: '24px', textAlign: 'left' }}>
        {/* Header Summary */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User className="text-accent" size={24} />
              <span>{record.customer}</span>
            </h1>
            <p style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '6px', margin: '6px 0 0' }}>
              <Compass className="text-secondary" size={18} />
              <span>
                Route: from <strong>{record.from_city || record.destination?.split(' to ')[0] || 'Hyderabad'}</strong> to <strong>{record.to_city || record.destination?.split(' to ')[1] || record.destination}</strong>
              </span>
            </p>
            <p style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '8px', margin: '8px 0 0' }}>
              <Calendar size={14} />
              <span>Generated on {dateStr}</span>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Package Cost</span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
              ₹{amountVal.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Cost breakdown details */}
        <div style={{ margin: '24px 0' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>Allocations & Estimations</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
            <div className="breakdown-card accommodation" style={{ padding: '12px', borderLeft: '4px solid var(--accent-primary)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Fuel Charges</div>
              <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>₹{fuel.toLocaleString('en-IN')}</strong>
            </div>
            <div className="breakdown-card transportation" style={{ padding: '12px', borderLeft: '4px solid var(--accent-secondary)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Driver Charge & Allowance</div>
              <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>₹{driverCharge.toLocaleString('en-IN')}</strong>
            </div>
            <div className="breakdown-card meals" style={{ padding: '12px', borderLeft: '4px solid var(--accent-success)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Toll Charges ({tollsCount} plazas)</div>
              <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>₹{toll.toLocaleString('en-IN')}</strong>
            </div>
            <div className="breakdown-card sightseeing" style={{ padding: '12px', borderLeft: '4px solid var(--accent-warning)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Distance Base Fare & Vehicle Rent</div>
              <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>₹{distanceCharge.toLocaleString('en-IN')}</strong>
            </div>
            <div className="breakdown-card taxes" style={{ padding: '12px', borderLeft: '4px solid var(--accent-error)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Trip Distance</div>
              <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>{distanceKm} km</strong>
            </div>
          </div>
        </div>

        {/* Output display container */}
        <div className="output-panel" style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '20px', marginTop: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>AI Cost Narration</h3>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {isSpeaking && (
                <div className="audio-visualizer-bars" style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '18px', marginRight: '8px' }}>
                  <div className="bar bar1"></div>
                  <div className="bar bar2"></div>
                  <div className="bar bar3"></div>
                  <div className="bar bar4"></div>
                  <div className="bar bar5"></div>
                </div>
              )}
              <button 
                onClick={toggleSpeech}
                className={`btn-icon-circle ${isSpeaking ? 'active pulse' : ''}`}
                title={isSpeaking ? "Pause Narration" : "Listen to Narration"}
              >
                {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button 
                onClick={handleDownloadPDF}
                className="btn-icon-circle"
                title="Download PDF document"
              >
                <Printer size={18} />
              </button>
              <button 
                onClick={handleDownloadTxt}
                className="btn-icon-circle"
                title="Download TXT file"
              >
                <Download size={18} />
              </button>
              <button 
                onClick={handleShare}
                className="btn-icon-circle"
                title="Share narration"
              >
                <Share2 size={18} />
              </button>
              <button 
                onClick={handleCopy} 
                className={`btn-icon-circle ${copied ? 'success' : ''}`}
                title="Copy to Clipboard"
              >
                {copied ? <Check size={18} className="text-success" /> : <Copy size={18} />}
              </button>
            </div>
          </div>

          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
            {record.narration.split('\n').map((paragraph, index) => (
              <p key={index} style={{ marginBottom: '16px' }}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryDetail;
