import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { 
  Copy, Check, Volume2, VolumeX, RefreshCw, Star, Save, Sparkles, 
  AlertCircle, Compass, Printer, Share2, Download, User, X
} from 'lucide-react';
import { api } from '../api';
import CustomDropdown from '../components/CustomDropdown';
import ModernDropdownSection from '../components/ModernDropdownSection';

// Reusable Error Banner
export const ErrorBanner = ({ message, onRetry }) => {
  if (!message) return null;
  return (
    <div className="error-message glass-panel glass-panel-3d glow-effect-3d animated-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', margin: '16px 0', border: '1px solid var(--accent-error)', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
      <AlertCircle className="icon-error" style={{ color: 'var(--accent-error)', flexShrink: 0 }} />
      <div style={{ flex: 1, textAlign: 'left' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Error Encountered</div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{message}</div>
      </div>
      {onRetry && (
        <button 
          onClick={onRetry} 
          className="btn btn-secondary btn-3d" 
          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
        >
          Try Again
        </button>
      )}
    </div>
  );
};

// Animated Number Counter
const AnimatedNumber = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValueRef = useRef(0);

  useEffect(() => {
    const end = parseInt(value, 10);
    if (isNaN(end) || end <= 0) {
      requestAnimationFrame(() => setDisplayValue(0));
      prevValueRef.current = 0;
      return;
    }
    
    if (end === prevValueRef.current) return;

    const start = prevValueRef.current;
    prevValueRef.current = end;

    const duration = 1000;
    let startTime = null;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = progress * (2 - progress);
      const currentVal = Math.floor(start + easeProgress * (end - start));
      setDisplayValue(currentVal);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(end);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  return <span>₹{displayValue.toLocaleString('en-IN')}</span>;
};

// Cost Allocation Donut Chart Component
const CostDonutChart = ({ amount, fuel, driverCharge, toll, distanceCharge }) => {
  if (amount <= 0) return null;
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  
  const segments = [
    { value: (fuel / amount) * 100, color: 'var(--accent-primary)', label: 'Fuel Charges' },
    { value: (driverCharge / amount) * 100, color: 'var(--accent-secondary)', label: 'Driver Charges' },
    { value: (toll / amount) * 100, color: 'var(--accent-success)', label: 'Toll Charges' },
    { value: (distanceCharge / amount) * 100, color: 'var(--accent-warning)', label: 'Base Fare & Rental' },
  ];

  let accumulatedPercent = 0;

  return (
    <div className="donut-chart-container animated-scale-up" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '20px auto 0' }}>
      <div className="donut-chart-wrapper" style={{ width: '220px', height: '220px', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <svg width="220" height="220" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="10" />
          {segments.map((seg, i) => {
            const strokeLength = (seg.value / 100) * circumference;
            const strokeOffset = circumference - (accumulatedPercent / 100) * circumference;
            accumulatedPercent += seg.value;
            return (
              <circle
                key={i}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="10"
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                className="donut-segment"
                style={{
                  transition: 'stroke-dashoffset 0.8s ease-in-out',
                  cursor: 'pointer'
                }}
              />
            );
          })}
        </svg>
        <div className="donut-center-label" style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Total Package</span>
          <strong style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginTop: '2px' }}>₹{amount.toLocaleString('en-IN')}</strong>
        </div>
      </div>
    </div>
  );
};

const departureCities = [
  // Hyderabad
  { value: 'Charminar, Hyderabad', label: 'Charminar, Hyderabad' },
  { value: 'Gachibowli, Hyderabad', label: 'Gachibowli, Hyderabad' },
  { value: 'Secunderabad, Hyderabad', label: 'Secunderabad, Hyderabad' },
  { value: 'RGIA Airport, Hyderabad', label: 'RGIA Airport, Hyderabad' },
  // Goa
  { value: 'Panaji, Goa', label: 'Panaji (Capital City), Goa' },
  { value: 'Calangute Beach, Goa', label: 'Calangute Beach, Goa' },
  { value: 'Mopa Airport, Goa', label: 'Mopa Airport (North Goa)' },
  { value: 'Dabolim Airport, Goa', label: 'Dabolim Airport (South Goa)' },
  // Mumbai
  { value: 'Gateway of India, Mumbai', label: 'Gateway of India, Mumbai' },
  { value: 'Bandra, Mumbai', label: 'Bandra West, Mumbai' },
  { value: 'CSIA Airport, Mumbai', label: 'Chhatrapati Shivaji Airport, Mumbai' },
  { value: 'Borivali, Mumbai', label: 'Borivali, Mumbai' },
  // Bengaluru
  { value: 'Majestic, Bengaluru', label: 'Majestic Station, Bengaluru' },
  { value: 'Electronic City, Bengaluru', label: 'Electronic City, Bengaluru' },
  { value: 'Kempegowda Airport, Bengaluru', label: 'Kempegowda Airport, Bengaluru' },
  { value: 'Whitefield, Bengaluru', label: 'Whitefield IT Hub, Bengaluru' },
  // Delhi NCR
  { value: 'Connaught Place, Delhi', label: 'Connaught Place, Delhi' },
  { value: 'IGI Airport, Delhi', label: 'Indira Gandhi Airport, Delhi' },
  { value: 'Red Fort, Delhi', label: 'Red Fort, Delhi' },
  { value: 'Noida, Delhi NCR', label: 'Noida Sector 62, Delhi NCR' },
  { value: 'Gurugram, Delhi NCR', label: 'Gurugram Cyber City, Delhi NCR' }
];

const destinations = [
  // Short Trips from Hyderabad
  { value: 'Srisailam Temple, Andhra Pradesh', label: 'Srisailam (Mallikarjuna Jyotirlinga)' },
  { value: 'Warangal Fort, Telangana', label: 'Warangal (Kakatiya Heritage)' },
  { value: 'Nagarjuna Sagar Dam, Telangana', label: 'Nagarjuna Sagar (Krishna River)' },
  // Goa
  { value: 'Panaji, Goa', label: 'Panaji (Capital City), Goa' },
  { value: 'Calangute Beach, Goa', label: 'Calangute Beach, Goa' },
  // Mumbai / Maharashtra
  { value: 'Gateway of India, Mumbai', label: 'Gateway of India, Mumbai' },
  { value: 'Lonavala Hills, Maharashtra', label: 'Lonavala (Hill Station)' },
  { value: 'Shirdi Sai Temple, Maharashtra', label: 'Shirdi (Sai Baba Temple)' },
  { value: 'Mahabaleshwar, Maharashtra', label: 'Mahabaleshwar (Western Ghats)' },
  // Karnataka
  { value: 'Majestic, Bengaluru', label: 'Majestic Station, Bengaluru' },
  { value: 'Mysore Palace, Karnataka', label: 'Mysore (Amba Vilas Palace)' },
  { value: 'Coorg Hills, Karnataka', label: 'Coorg (Madikeri Coffee Estates)' },
  { value: 'Gokarna Beach, Karnataka', label: 'Gokarna (Om Beach)' },
  // Kerala
  { value: 'Kochi Airport', label: 'Kochi (Cochin Airport)' },
  { value: 'Munnar Tea Gardens, Kerala', label: 'Munnar (Tea Valley Estates)' },
  { value: 'Alleppey Houseboats, Kerala', label: 'Alleppey (Backwater Houseboats)' },
  // Tamil Nadu
  { value: 'Ooty Lake, Tamil Nadu', label: 'Ooty (Nilgiri Hills resort)' },
  { value: 'Kodaikanal, Tamil Nadu', label: 'Kodaikanal (Princess of Hill Stations)' },
  { value: 'Marina Beach, Chennai', label: 'Marina Beach, Chennai' },
  // Golden Triangle & North
  { value: 'Taj Mahal, Agra', label: 'Agra (Taj Mahal Palace)' },
  { value: 'Jaipur City, Rajasthan', label: 'Jaipur (The Pink City Palace)' },
  { value: 'Varanasi Ghats, Uttar Pradesh', label: 'Varanasi (Ganga Dashashwamedh Ghat)' },
  { value: 'Leh Ladakh', label: 'Leh Ladakh (High Passes)' },
  { value: 'Darjeeling Mall Road, West Bengal', label: 'Darjeeling (Mall Road)' },
  { value: 'Hampi Ruins, Karnataka', label: 'Hampi (Vijayanagara Ruins)' },
  { value: 'Rishikesh Laxman Jhula, Uttarakhand', label: 'Rishikesh (Laxman Jhula)' }
];

const tones = [
  { id: 'male', label: 'Male Tone', icon: User, desc: 'Confident and clear male voice' },
  { id: 'female', label: 'Female Tone', icon: User, desc: 'Warm and detailed female voice' }
];

const Generator = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [isCustomFrom, setIsCustomFrom] = useState(false);
  const [isCustomTo, setIsCustomTo] = useState(false);
  const [distance, setDistance] = useState('');
  const [amount, setAmount] = useState('');
  const [tone, setTone] = useState('male');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  
  // Real-time researched route details state
  const [tollsCount, setTollsCount] = useState(0);
  const [tollCharges, setTollCharges] = useState(0);
  const [scenicSpot, setScenicSpot] = useState('');
  const [routeLoading, setRouteLoading] = useState(false);
  
  // Generation & State management
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  
  // Interaction Utilities
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Feedback Rating state
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [showFeedback, setShowFeedback] = useState(true);

  // Template Saving
  const [templates, setTemplates] = useState([]);
  const [templateName, setTemplateName] = useState('');
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [templateSuccess, setTemplateSuccess] = useState('');

  const speechUtteranceRef = useRef(null);
  const voicesRef = useRef([]);

  const steps = [
    'Validating customer inputs...',
    'Structuring cost components...',
    'Consulting travel intelligence AI...',
    'Formatting professional narration...',
    'Finalizing travel package breakdown...'
  ];

  // Vehicle-type-aware fuel/per-km rate configuration
  const VEHICLE_RATES = {
    hatchback:  { fuelPerKm: 12, driverBase: 800,  driverPerKm: 1.5, label: 'Hatchback' },
    sedan:      { fuelPerKm: 16, driverBase: 1000, driverPerKm: 2.0, label: 'Sedan' },
    suv:        { fuelPerKm: 20, driverBase: 1200, driverPerKm: 2.5, label: 'SUV' },
    minivan:    { fuelPerKm: 22, driverBase: 1200, driverPerKm: 2.5, label: 'Mini Van' },
    van:        { fuelPerKm: 26, driverBase: 1500, driverPerKm: 3.0, label: 'Van' },
    tempo:      { fuelPerKm: 28, driverBase: 1500, driverPerKm: 3.0, label: 'Tempo Traveller' },
    minibus:    { fuelPerKm: 32, driverBase: 2000, driverPerKm: 3.5, label: 'Mini Bus' },
    bus:        { fuelPerKm: 38, driverBase: 2500, driverPerKm: 4.0, label: 'Bus' },
    coach:      { fuelPerKm: 42, driverBase: 3000, driverPerKm: 4.5, label: 'Luxury Coach' },
    luxury:     { fuelPerKm: 24, driverBase: 1500, driverPerKm: 3.0, label: 'Luxury Car' },
  };
  const vehicleConfig = VEHICLE_RATES[selectedVehicle] || { fuelPerKm: 18, driverBase: 1000, driverPerKm: 2.0, label: 'Standard' };
  const FUEL_RATE_PER_KM = vehicleConfig.fuelPerKm;

  // Dynamic cost allocation calculations
  const numericAmount = Number(amount) || 0;
  const distanceKm = Number(distance) || 0;

  const rawFuel = Math.round(distanceKm * FUEL_RATE_PER_KM);
  const rawToll = Number(tollCharges) || Math.round(distanceKm * 1.5);
  const rawDriver = Math.max(vehicleConfig.driverBase, Math.round(distanceKm * vehicleConfig.driverPerKm));
  const minCost = rawFuel + rawToll + rawDriver;
  const isInsufficient = numericAmount > 0 && distanceKm > 0 && numericAmount < minCost;

  let fuel = rawFuel;
  let toll = rawToll;
  let driverCharge = rawDriver;
  let distanceCharge = numericAmount - (fuel + toll + driverCharge);

  // Proportional scaling if base fare falls below 20% of total
  if (!isInsufficient && distanceCharge < Math.round(numericAmount * 0.20)) {
    const targetRemaining = Math.round(numericAmount * 0.80);
    const sumOthers = fuel + toll + driverCharge;
    if (sumOthers > 0) {
      fuel = Math.round((fuel / sumOthers) * targetRemaining);
      toll = Math.round((toll / sumOthers) * targetRemaining);
      driverCharge = Math.round((driverCharge / sumOthers) * targetRemaining);
      distanceCharge = numericAmount - (fuel + toll + driverCharge);
    }
  }

  if (numericAmount <= 0) {
    fuel = 0;
    toll = 0;
    driverCharge = 0;
    distanceCharge = 0;
  }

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

  const fetchTemplates = useCallback(async () => {
    try {
      const data = await api.getTemplates();
      if (Array.isArray(data)) {
        setTemplates(data);
      }
    } catch (err) {
      console.error('Error fetching templates:', err);
    }
  }, []);

  // Load templates on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTemplates();
    }, 0);
    return () => {
      clearTimeout(timer);
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [fetchTemplates]);

  // Listen for template load state passed by navigation
  useEffect(() => {
    if (location.state?.template) {
      const tpl = location.state.template;
      setTimeout(() => {
        setCustomer(tpl.customer || '');
        setAmount(tpl.amount || '');
        setDistance((tpl.distance || Math.round(Number(tpl.amount) * 0.08) || 1).toString());
        setTollsCount(tpl.tolls_count || 0);
        setTollCharges(tpl.toll_charges || 0);
        
        let fCity = tpl.from_city || '';
        let tCity = tpl.to_city || '';
        
        if (!fCity && !tCity && tpl.destination) {
          const parts = tpl.destination.split(' to ');
          fCity = parts[0] || 'Hyderabad';
          tCity = parts[1] || tpl.destination;
        }
        
        if (fCity) {
          const isPopularFrom = departureCities.some(d => d.value === fCity);
          if (isPopularFrom) {
            setFromCity(fCity);
            setIsCustomFrom(false);
          } else {
            setFromCity('custom');
            setIsCustomFrom(true);
            setCustomFrom(fCity);
          }
        }
        
        if (tCity) {
          const isPopularTo = destinations.some(d => d.value === tCity);
          if (isPopularTo) {
            setToCity(tCity);
            setIsCustomTo(false);
          } else {
            setToCity('custom');
            setIsCustomTo(true);
            setCustomTo(tCity);
          }
        }
        
        // Clear navigation state
        navigate(location.pathname, { replace: true, state: {} });
      }, 0);
    }
  }, [location.state, navigate, location.pathname]);

  // Handle loading animations step timer
  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < steps.length - 1) return prev + 1;
          return prev;
        });
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [loading, steps.length]);

  // Automatic background geocoding & routing details fetch
  useEffect(() => {
    const finalFrom = isCustomFrom ? customFrom : fromCity;
    const finalTo = isCustomTo ? customTo : toCity;

    if (!finalFrom || !finalTo || finalFrom === 'custom' || finalTo === 'custom' || !finalFrom.trim() || !finalTo.trim()) {
      return;
    }

    let active = true;

    const fetchRoute = async () => {
      setRouteLoading(true);
      setError('');
      try {
        const res = await api.getRouteInfo(finalFrom, finalTo);
        if (active && res.success) {
          setDistance(res.distance.toString());
          setTollsCount(res.tolls_count);
          setTollCharges(res.toll_charges);
          setScenicSpot(res.scenic_spot || '');
        }
      } catch (err) {
        console.error("Failed to load route info:", err);
        if (active) {
          // Fallback to basic heuristics if API fails
          const fallbackDistance = 100;
          setDistance(fallbackDistance.toString());
          const fc = Math.round(fallbackDistance / 70) || 1;
          setTollsCount(fc);
          setTollCharges(fc * 110);
          setScenicSpot("Scenic route");
        }
      } finally {
        if (active) {
          setRouteLoading(false);
        }
      }
    };

    // Debounce slightly to allow custom input typing to settle
    const delayDebounceFn = setTimeout(() => {
      fetchRoute();
    }, 1000);

    return () => {
      active = false;
      clearTimeout(delayDebounceFn);
    };
  }, [fromCity, customFrom, toCity, customTo, isCustomFrom, isCustomTo]);

  const handleFromChange = (e) => {
    const val = e.target.value;
    setFromCity(val);
    setIsCustomFrom(val === 'custom');
  };

  const handleToChange = (e) => {
    const val = e.target.value;
    setToCity(val);
    setIsCustomTo(val === 'custom');
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    
    if (!customer.trim()) return setError('Customer name is required');
    if (!selectedVehicle) return setError('Please select a vehicle type to continue');
    const finalFrom = isCustomFrom ? customFrom : fromCity;
    const finalTo = isCustomTo ? customTo : toCity;
    if (!finalFrom || !finalFrom.trim()) return setError('From city is required');
    if (!finalTo || !finalTo.trim()) return setError('To city is required');
    if (!distance || distanceKm <= 0) return setError('Distance must be a positive number');
    if (!amount || numericAmount <= 0) return setError('Amount must be a positive number');
    if (numericAmount < minCost) {
      return setError(`Package cost (₹${numericAmount.toLocaleString('en-IN')}) is less than the minimum actual trip cost (₹${minCost.toLocaleString('en-IN')}) required for fuel, tolls, and driver charges.`);
    }

    setLoading(true);
    setLoadingStep(0);
    setError('');
    setResult(null);
    setCopied(false);
    setShowFeedback(true);
    
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    try {
      const data = await api.generateNarration(
        customer.trim(),
        finalFrom.trim(),
        finalTo.trim(),
        distanceKm,
        numericAmount,
        tone,
        tollsCount,
        tollCharges
      );

      setResult({
        generation_id: data.generation_id,
        narration: data.narration,
        response_time_ms: data.response_time_ms,
        customer: customer.trim(),
        from_city: finalFrom.trim(),
        to_city: finalTo.trim(),
        destination: `${finalFrom.trim()} to ${finalTo.trim()}`,
        certain: `${finalFrom.trim()} to ${finalTo.trim()}`,
        distance: distanceKm,
        tolls_count: tollsCount,
        toll_charges: tollCharges,
        amount: numericAmount,
        tone: tone
      });

      // Reset feedback
      setRating(0);
      setComment('');
      setFeedbackSuccess('');
    } catch (err) {
      setError(err.message || 'An error occurred during generation.');
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.narration);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!result) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Trip cost breakdown for ${result.customer}`,
          text: result.narration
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
    if (!result) return;
    const element = document.createElement('a');
    const file = new Blob([result.narration], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Trip_Cost_Breakdown_${result.customer.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    
    const doc = new jsPDF();

    // Styled PDF Header
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text('MANIVTHA TOURS & TRAVELS', 20, 25);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text('Custom & Luxury Vacation Curators', 20, 31);
    doc.text('Email: contact@manivthatravels.com | Phone: +91 98765 43210', 20, 36);

    doc.setLineWidth(0.5);
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.line(20, 42, 190, 42);

    // Summary Content
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59); // slate-800
    doc.setFont('Helvetica', 'bold');
    doc.text('TRAVEL TRANSIT SUMMARY', 20, 52);

    doc.setFontSize(10);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(71, 85, 105); // slate-600

    doc.text(`Customer Name: ${result.customer}`, 20, 60);
    doc.text(`Route: ${result.from_city || ''} to ${result.to_city || ''}`, 20, 66);
    doc.text(`Style/Tone: ${result.tone.toUpperCase()}`, 20, 72);
    doc.text(`Date Generated: ${new Date().toLocaleDateString('en-IN')}`, 20, 78);

    // Expense Table Allocation
    doc.setFont('Helvetica', 'bold');
    doc.text('Expense Category', 20, 90);
    doc.text('Allocation', 110, 90);
    doc.text('Estimated Cost (INR)', 140, 90);
    doc.line(20, 93, 190, 93);

    doc.setFont('Helvetica', 'normal');
    let y = 100;
    const rows = [
      ['Fuel Charges', 'Fuel-driven cost', `Rs. ${fuel.toLocaleString('en-IN')}`],
      ['Driver Charge & Allowance', 'Allowance & daily fee', `Rs. ${driverCharge.toLocaleString('en-IN')}`],
      ['Toll Charges', 'Highway tolls & transit fees', `Rs. ${toll.toLocaleString('en-IN')}`],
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
    doc.text(`Rs. ${result.amount.toLocaleString('en-IN')}`, 140, y + 3);

    doc.setFont('Helvetica', 'normal');
    y += 7;
    doc.text(`Estimated Distance: ${distanceKm} km`, 20, y + 3);

    doc.line(20, y + 8, 190, y + 8);

    // AI Narration Box
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('AI Generated Travel Narration', 20, y + 18);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    // Sanitize narration: strip markdown, replace ₹ with Rs. and clean up unicode characters to prevent jsPDF encoding corruption
    const pdfSafeNarration = result.narration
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

    doc.save(`Trip_Cost_Breakdown_${result.customer.replace(/\s+/g, '_')}.pdf`);
  };

  const startSpeechWithVoices = (systemVoices) => {
    if (!result) return;

    const cleanText = result.narration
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

    const isFemale = tone === 'female';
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

    // Cancel any ongoing or queued/stuck speech synthesis first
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

    if (!result) return;

    // Use cached voices from the ref (pre-loaded on mount)
    let systemVoices = voicesRef.current;

    // If voices haven't loaded yet (Chrome loads them async), try once more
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
        // Fallback: if voiceschanged never fires (Firefox), start with empty voices after a short delay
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

  const handleDismissFeedback = useCallback(() => {
    setShowFeedback(false);
    setRating(0);
    setComment('');
    setFeedbackSuccess('');
  }, []);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) return alert('Please select a star rating.');
    if (!result?.generation_id) return alert('No valid generation ID found for feedback.');

    setFeedbackLoading(true);
    setFeedbackSuccess('');

    try {
      await api.submitFeedback(result.generation_id, rating, comment.trim());
      setFeedbackSuccess('Thank you! Your feedback has been saved.');
      setTimeout(() => {
        handleDismissFeedback();
      }, 2000);
    } catch (err) {
      alert(err.message || 'Error saving feedback.');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleSaveAsTemplate = async (e) => {
    if (e) e.preventDefault();
    if (!templateName.trim()) return alert('Please enter a template name.');
    const finalFrom = isCustomFrom ? customFrom : fromCity;
    const finalTo = isCustomTo ? customTo : toCity;
    if (!customer || !finalFrom || !finalTo || !amount) {
      return alert('Please fill out the form before saving as a template.');
    }

    setSavingTemplate(true);
    setTemplateSuccess('');

    try {
      await api.createTemplate(
        templateName.trim(),
        customer.trim(),
        finalFrom.trim(),
        finalTo.trim(),
        distanceKm,
        numericAmount,
        tollsCount,
        tollCharges
      );

      setTemplateSuccess(`Template "${templateName}" saved!`);
      setTemplateName('');
      fetchTemplates();
      setTimeout(() => setTemplateSuccess(''), 3000);
    } catch (err) {
      alert(err.message || 'Error saving template.');
    } finally {
      setSavingTemplate(false);
    }
  };

  const loadTemplate = (tpl) => {
    setCustomer(tpl.customer);
    setAmount(tpl.amount);
    setDistance((tpl.distance || Math.round(Number(tpl.amount) * 0.08) || 1).toString());
    setTollsCount(tpl.tolls_count || 0);
    setTollCharges(tpl.toll_charges || 0);
    
    let fCity = tpl.from_city || '';
    let tCity = tpl.to_city || '';
    
    if (!fCity && !tCity && tpl.destination) {
      const parts = tpl.destination.split(' to ');
      fCity = parts[0] || 'Hyderabad';
      tCity = parts[1] || tpl.destination;
    }
    
    if (fCity) {
      const isPopularFrom = departureCities.some(d => d.value === fCity);
      if (isPopularFrom) {
        setFromCity(fCity);
        setIsCustomFrom(false);
      } else {
        setFromCity('custom');
        setIsCustomFrom(true);
        setCustomFrom(fCity);
      }
    }
    
    if (tCity) {
      const isPopularTo = destinations.some(d => d.value === tCity);
      if (isPopularTo) {
        setToCity(tCity);
        setIsCustomTo(false);
      } else {
        setToCity('custom');
        setIsCustomTo(true);
        setCustomTo(tCity);
      }
    }
  };

  return (
    <div className="narrator-view animated-fade-in">
      <div className="view-header">
        <h1 className="title-large">AI Cost Breakdown Narrator</h1>
        <p className="subtitle-large">Generate persuasive travel package pricing explanations instantly using AI.</p>
      </div>

      <div className="view-body-grid">
        {/* Form Column with 3D styling applied */}
        <div className="form-section glass-panel glass-panel-3d glow-effect-3d">
          <h2 className="section-title">Trip Package Details</h2>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="form-label" htmlFor="customer">Customer Name</label>
              <input
                id="customer"
                type="text"
                className="form-input"
                placeholder="e.g. John Doe"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            {/* From City Dropdown Selector */}
            <CustomDropdown
              label="From City"
              id="fromCity"
              value={fromCity}
              options={departureCities}
              onChange={handleFromChange}
              placeholder="Select Departure City..."
              disabled={loading}
              required={true}
              icon={Compass}
            />

            {isCustomFrom && (
              <div className="form-group animated-fade-in">
                <label className="form-label" htmlFor="custom-from">Custom Departure City</label>
                <input
                  id="custom-from"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Visakhapatnam"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            )}

            {/* To City Dropdown Selector */}
            <CustomDropdown
              label="To City"
              id="toCity"
              value={toCity}
              options={destinations}
              onChange={handleToChange}
              placeholder="Select Destination City..."
              disabled={loading}
              required={true}
              icon={Compass}
            />

            {isCustomTo && (
              <div className="form-group animated-fade-in">
                <label className="form-label" htmlFor="custom-to">Custom Destination City</label>
                <input
                  id="custom-to"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Tirupati"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            )}

            {/* Real-time Route Info Status Badge */}
            {(fromCity || customFrom || toCity || customTo) && (
              <div className="form-group animated-fade-in">
                <label className="form-label">Route Parameters</label>
                <div 
                  className="glass-panel" 
                  style={{ 
                    padding: '12px', 
                    borderRadius: '8px', 
                    border: '1px solid var(--border-color)', 
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    fontSize: '0.85rem',
                    textAlign: 'left'
                  }}
                >
                  {routeLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                      <RefreshCw className="animate-spin" size={16} />
                      <span>Calculating route and researching tolls in real-time...</span>
                    </div>
                  ) : distanceKm > 0 ? (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Calculated Distance:</span>
                        <strong style={{ color: 'var(--accent-primary)' }}>{distanceKm} km</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Researched Tolls:</span>
                        <strong style={{ color: 'var(--accent-success)' }}>{tollsCount} plazas (₹{tollCharges})</strong>
                      </div>
                      {scenicSpot && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Scenic Spot:</span>
                          <strong style={{ color: 'var(--accent-warning)' }}>{scenicSpot}</strong>
                        </div>
                      )}
                      {selectedVehicle ? (
                        <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px dashed var(--border-color)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Fuel Cost ({distanceKm} km × ₹{FUEL_RATE_PER_KM}/km):</span>
                            <strong style={{ color: 'var(--accent-primary)' }}>₹{rawFuel.toLocaleString('en-IN')}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Driver Allowance:</span>
                            <strong style={{ color: 'var(--text-primary)' }}>₹{rawDriver.toLocaleString('en-IN')}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', marginTop: '4px', paddingTop: '4px' }}>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Min Expense Total:</span>
                            <strong style={{ color: 'var(--accent-success)', fontWeight: 700 }}>₹{minCost.toLocaleString('en-IN')}</strong>
                          </div>
                        </div>
                      ) : (
                        <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px dashed var(--border-color)', color: 'var(--accent-error)', fontSize: '0.8rem' }}>
                          * Select a vehicle type to calculate fuel cost & min expense breakdown.
                        </div>
                      )}
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>Enter cities to compute route parameters.</span>
                  )}
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="amount">Package Total Cost (₹)</label>
              <input
                id="amount"
                type="number"
                min="1"
                className="form-input"
                placeholder="e.g. 75000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={loading}
                required
                style={{
                  borderColor: isInsufficient ? 'var(--accent-error)' : undefined,
                  boxShadow: isInsufficient ? '0 0 10px rgba(239, 68, 68, 0.2)' : undefined
                }}
              />
              {isInsufficient && (
                <div style={{ color: 'var(--accent-error)', fontSize: '0.8rem', marginTop: '6px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <AlertCircle size={14} />
                  <span>Cost must be at least ₹{minCost.toLocaleString('en-IN')} to cover base expenses.</span>
                </div>
              )}
            </div>

            {/* Travel Wording Style Selection Grid with 3D buttons */}
            <div className="form-group">
              <label className="form-label">Wording Style & Tone</label>
              <div className="tone-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px', marginTop: '8px' }}>
                {tones.map((t) => {
                  const Icon = t.icon;
                  const isSelected = tone === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      disabled={loading}
                      className={`tone-btn glass-panel glass-panel-3d ${isSelected ? 'active' : ''}`}
                      style={{
                        padding: '10px 8px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        backgroundColor: isSelected ? 'rgba(99,102,241,0.1)' : 'transparent',
                        color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      <Icon size={18} />
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* New Custom Dropdown Section (Vehicle Selection) */}
            <ModernDropdownSection
              label="Vehicle Type Selection"
              id="selectedVehicle"
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value)}
              placeholder="Select Vehicle Type"
            />

            {error && <ErrorBanner message={error} onRetry={handleGenerate} />}

            <div className="form-actions" style={{ marginTop: '24px' }}>
              <button 
                type="submit" 
                className="btn btn-primary btn-3d" 
                disabled={loading || !customer.trim() || !(isCustomFrom ? customFrom.trim() : fromCity) || !(isCustomTo ? customTo.trim() : toCity) || !distance || Number(distance) <= 0 || numericAmount <= 0 || isInsufficient}
                style={{ width: '100%' }}
              >
                {loading ? (
                  <>
                    <RefreshCw className="btn-spinner animate-spin" />
                    <span>Generating Narration...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="btn-icon" />
                    <span>Narrate Price Breakdown</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick presets layout with template buttons */}
          {templates && templates.length > 0 && (
            <div className="quick-templates-box">
              <h3 className="sub-section-title">Quick Templates</h3>
              <div className="quick-templates-flex">
                {templates.slice(0, 3).map((tpl) => (
                  <button
                    key={tpl.id}
                    className="quick-template-pill btn-3d"
                    onClick={() => loadTemplate(tpl)}
                    title={`Load preset ${tpl.name}`}
                    disabled={loading}
                  >
                    {tpl.name} (₹{Number(tpl.amount).toLocaleString('en-IN')})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Save Configuration Presets form */}
          {customer && (isCustomFrom ? customFrom : fromCity) && (isCustomTo ? customTo : toCity) && amount > 0 && (
            <div className="save-template-box glass-panel glass-panel-3d glow-effect-3d animated-fade-in" style={{ marginTop: '20px' }}>
              <h3 className="sub-section-title">Save Configuration as Template</h3>
              <div className="save-template-flex">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Template Name..."
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  disabled={loading}
                  style={{ flex: 1 }}
                />
                <button
                  className="btn btn-secondary btn-3d"
                  onClick={handleSaveAsTemplate}
                  disabled={savingTemplate || !templateName.trim() || loading}
                >
                  <Save size={16} />
                  <span>Save</span>
                </button>
              </div>
              {templateSuccess && (
                <p className="text-success mt-2 text-sm">{templateSuccess}</p>
              )}
            </div>
          )}
        </div>

        {/* Live Breakdown Visualizer & Output displays */}
        <div className="visualizer-output-section">
          {/* Dynamic 3D breakdown display card */}
          <div 
            className="glass-panel glass-panel-3d glow-effect-3d breakdown-card-wrapper" 
            style={{ 
              position: 'relative',
              borderColor: isInsufficient ? 'var(--accent-error)' : undefined,
              boxShadow: isInsufficient ? '0 8px 32px 0 rgba(239, 68, 68, 0.15)' : undefined
            }}
          >
            <h2 className="section-title">Live Dynamic Breakdown</h2>
            <p className="section-desc">Instantly calculated real-life division of costs based on transit distance.</p>
            
            {amount > 0 ? (
              isInsufficient ? (
                <div className="breakdown-error-layout animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', border: '1px solid var(--accent-error)', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.04)' }}>
                    <AlertCircle style={{ color: 'var(--accent-error)', flexShrink: 0 }} size={24} />
                    <div style={{ flex: 1 }}>
                      <strong style={{ color: 'var(--accent-error)', fontSize: '0.95rem', fontWeight: 600 }}>Insufficient Package Cost</strong>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.4' }}>
                        The entered cost (₹{numericAmount.toLocaleString('en-IN')}) is lower than the minimum required trip expenses of <strong>₹{minCost.toLocaleString('en-IN')}</strong>.
                      </p>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-error)', textAlign: 'left', backgroundColor: 'rgba(239, 68, 68, 0.02)' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Required Fuel Charges</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--accent-error)' }}>₹{rawFuel.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-error)', textAlign: 'left', backgroundColor: 'rgba(239, 68, 68, 0.02)' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Required Driver Charge & Allowance</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--accent-error)' }}>₹{rawDriver.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-error)', textAlign: 'left', backgroundColor: 'rgba(239, 68, 68, 0.02)' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Researched Toll Charges ({tollsCount} plazas)</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--accent-error)' }}>₹{rawToll.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--text-muted)', textAlign: 'left', opacity: 0.6 }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Distance Base Fare & Vehicle Rent</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--text-muted)' }}>₹0</strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-primary)', textAlign: 'left' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Trip Distance</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>{distanceKm} km</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="breakdown-active-layout">
                  <CostDonutChart 
                    amount={numericAmount} 
                    fuel={fuel} 
                    driverCharge={driverCharge} 
                    toll={toll} 
                    distanceCharge={distanceCharge} 
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-primary)', textAlign: 'left' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Fuel Charges</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={fuel} /></strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-secondary)', textAlign: 'left' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Driver Charge & Allowance</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={driverCharge} /></strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-success)', textAlign: 'left' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Toll Charges ({tollsCount} plazas)</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={toll} /></strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-warning)', textAlign: 'left' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Distance Base Fare & Vehicle Rent</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={distanceCharge} /></strong>
                    </div>
                    <div className="depth-3d" style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-error)', textAlign: 'left' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Trip Distance</div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>{distanceKm} km</strong>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className="breakdown-grid">
                <div className="breakdown-card accommodation animated-scale-up">
                   <div className="breakdown-card-title">Fuel Charges</div>
                   <div className="breakdown-card-amount">₹0</div>
                </div>
                <div className="breakdown-card transportation animated-scale-up" style={{ animationDelay: '0.1s' }}>
                   <div className="breakdown-card-title">Driver Charge & Allowance</div>
                   <div className="breakdown-card-amount">₹0</div>
                </div>
                <div className="breakdown-card meals animated-scale-up" style={{ animationDelay: '0.2s' }}>
                   <div className="breakdown-card-title">Toll Charges</div>
                   <div className="breakdown-card-amount">₹0</div>
                </div>
                <div className="breakdown-card sightseeing animated-scale-up" style={{ animationDelay: '0.3s' }}>
                   <div className="breakdown-card-title">Base Fare & Vehicle</div>
                   <div className="breakdown-card-amount">₹0</div>
                </div>
                <div className="breakdown-card taxes animated-scale-up" style={{ animationDelay: '0.4s' }}>
                   <div className="breakdown-card-title">Trip Distance</div>
                   <div className="breakdown-card-amount">0 km</div>
                </div>
              </div>
            )}
          </div>

          {/* Generator Loader Panel */}
          {loading && (
            <div className="glass-panel glass-panel-3d glow-effect-3d loader-panel animated-scale-up">
              <div className="spinner-glow">
                <Compass className="animate-spin spin-large text-accent" />
              </div>
              <h3 className="loader-title">Crafting Narration</h3>
              <p className="loader-step text-accent">{steps[loadingStep]}</p>
              <div className="loader-progress-bar">
                <div 
                  className="loader-progress-fill" 
                  style={{ width: `${((loadingStep + 1) / steps.length) * 100}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Generated Narration Output display panel */}
          {result && !loading && (
            <div className="glass-panel glass-panel-3d glow-effect-3d output-panel animated-scale-up">
              <div className="output-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="section-title">Personalized Cost Narration</h3>
                <div className="output-actions" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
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
                    title={isSpeaking ? "Pause Narration (Indian Accent)" : "Listen to Narration (Indian Accent)"}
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

              {/* Regenerate Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '8px 0' }}>
                <button 
                  onClick={() => handleGenerate()} 
                  className="btn btn-secondary btn-3d" 
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '0.85rem' }}
                >
                  <RefreshCw size={14} />
                  <span>Regenerate Narration</span>
                </button>
              </div>

              <div className="narration-text-content" style={{ whiteSpace: 'pre-wrap', textAlign: 'left', lineHeight: 1.6, padding: '12px 0' }}>
                {result.narration.split('\n').map((paragraph, index) => (
                  <p key={index} className="narration-paragraph" style={{ marginBottom: '16px' }}>
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="output-footer" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                <span>Response Time: {(result.response_time_ms / 1000).toFixed(2)}s</span>
              </div>

              {/* RatingWidget Star rating wrapper */}
              {showFeedback && (
                <div className="feedback-section glass-panel glass-panel-3d glow-effect-3d" style={{ marginTop: '24px', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '12px', position: 'relative' }}>
                  <button 
                    type="button"
                    onClick={handleDismissFeedback}
                    className="btn-close-feedback"
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'color 0.2s',
                      zIndex: 2
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                    title="Dismiss feedback"
                  >
                    <X size={18} />
                  </button>
                  <h3 className="sub-section-title" style={{ marginTop: 0 }}>Rate this AI Narration</h3>
                  <form onSubmit={handleFeedbackSubmit}>
                    <div className="feedback-stars-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '12px 0' }}>
                      <span className="form-label">Rating:</span>
                      <div className="star-rating" style={{ display: 'flex', gap: '4px' }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={24}
                            className={`star-rating-star ${
                              (hoverRating || rating) >= star ? 'active' : ''
                            }`}
                            style={{
                              cursor: 'pointer',
                              color: (hoverRating || rating) >= star ? 'var(--accent-warning)' : 'var(--text-muted)',
                              fill: (hoverRating || rating) >= star ? 'var(--accent-warning)' : 'transparent',
                              transition: 'color 0.2s, fill 0.2s'
                            }}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <textarea
                        className="form-input"
                        style={{ width: '100%', boxSizing: 'border-box' }}
                        rows="2"
                        placeholder="Add an optional comment..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-secondary btn-3d"
                      style={{ width: '100%', marginTop: '8px' }}
                      disabled={feedbackLoading || rating === 0}
                    >
                      {feedbackLoading ? 'Saving Feedback...' : 'Submit Feedback'}
                    </button>

                    {feedbackSuccess && (
                      <p className="text-success animated-fade-in" style={{ color: 'var(--accent-success)', marginTop: '8px', fontWeight: 500 }}>
                        {feedbackSuccess}
                      </p>
                    )}
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Generator;
