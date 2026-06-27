import { useState, useEffect, useRef, useCallback } from 'react';
import {
    Copy, Check, Volume2, VolumeX, RefreshCw, Star, Save, Sparkles,
    AlertCircle, Compass, Printer, User, Share2, Download, X
} from 'lucide-react';
import CustomDropdown from './CustomDropdown';
import ModernDropdownSection from './ModernDropdownSection';

// Reusable Error Banner
const ErrorBanner = ({ message, onRetry }) => {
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
    { value: 'Hyderabad', label: 'Hyderabad' },
    { value: 'Goa', label: 'Goa' },
    { value: 'Mumbai', label: 'Mumbai' },
    { value: 'Bengaluru', label: 'Bengaluru' },
    { value: 'Jaipur', label: 'Jaipur' },
    { value: 'Delhi', label: 'Delhi' },
    { value: 'Agra', label: 'Agra' },
    { value: 'Chennai', label: 'Chennai' },
    { value: 'Kolkata', label: 'Kolkata' },
    { value: 'Pune', label: 'Pune' },
    { value: 'Ahmedabad', label: 'Ahmedabad' },
    { value: 'Kochi', label: 'Kochi' },
    { value: 'Visakhapatnam', label: 'Visakhapatnam' },
    { value: 'Tirupati', label: 'Tirupati' },
    { value: 'Amritsar', label: 'Amritsar' },
    { value: 'Lucknow', label: 'Lucknow' },
    { value: 'Patna', label: 'Patna' },
    { value: 'Mysore', label: 'Mysore' },
    { value: 'Udaipur', label: 'Udaipur' },
    { value: 'Srinagar', label: 'Srinagar' },
    { value: 'Shimla', label: 'Shimla' },
    { value: 'Manali', label: 'Manali' },
    { value: 'Ooty', label: 'Ooty' },
    { value: 'Munnar', label: 'Munnar' },
    { value: 'Pondicherry', label: 'Pondicherry' },
    { value: 'Alleppey', label: 'Alleppey' },
    { value: 'Varanasi', label: 'Varanasi' },
    { value: 'Darjeeling', label: 'Darjeeling' },
    { value: 'Gangtok', label: 'Gangtok' },
    { value: 'Shillong', label: 'Shillong' },
    { value: 'Leh', label: 'Leh' },
    { value: 'Hampi', label: 'Hampi' },
    { value: 'Rishikesh', label: 'Rishikesh' },
    { value: 'Madurai', label: 'Madurai' },
    { value: 'Guwahati', label: 'Guwahati' }
];

const destinations = [
    { value: 'Hyderabad', label: 'Hyderabad (City of Pearls)' },
    { value: 'Goa', label: 'Goa (Beaches & Sunsets)' },
    { value: 'Mumbai', label: 'Mumbai (City of Dreams)' },
    { value: 'Bengaluru', label: 'Bengaluru (Garden City)' },
    { value: 'Jaipur', label: 'Jaipur (The Pink City)' },
    { value: 'Delhi', label: 'Delhi (Capital Heritage)' },
    { value: 'Agra', label: 'Agra (Home of the Taj Mahal)' },
    { value: 'Chennai', label: 'Chennai (Cultural Gateway)' },
    { value: 'Kolkata', label: 'Kolkata (City of Joy)' },
    { value: 'Pune', label: 'Pune (Oxford of the East)' },
    { value: 'Ahmedabad', label: 'Ahmedabad (Heritage & Textiles)' },
    { value: 'Kochi', label: 'Kochi (Queen of the Arabian Sea)' },
    { value: 'Visakhapatnam', label: 'Visakhapatnam (The Jewel of the East Coast)' },
    { value: 'Tirupati', label: 'Tirupati (Spiritual Abode)' },
    { value: 'Amritsar', label: 'Amritsar (Golden Temple City)' },
    { value: 'Lucknow', label: 'Lucknow (City of Nawabs)' },
    { value: 'Patna', label: 'Patna (Ancient Pataliputra)' },
    { value: 'Mysore', label: 'Mysore (City of Palaces)' },
    { value: 'Udaipur', label: 'Udaipur (City of Lakes)' },
    { value: 'Srinagar', label: 'Srinagar (Paradise on Earth)' },
    { value: 'Shimla', label: 'Shimla (Queen of Hill Stations)' },
    { value: 'Manali', label: 'Manali (Snowy Peaks & Adventure)' },
    { value: 'Ooty', label: 'Ooty (Nilgiri Hills Charm)' },
    { value: 'Munnar', label: 'Munnar (Tea Gardens & Hills)' },
    { value: 'Pondicherry', label: 'Pondicherry (French Riviera of the East)' },
    { value: 'Alleppey', label: 'Alleppey (Venice of the East)' },
    { value: 'Varanasi', label: 'Varanasi (Spiritual Capital)' },
    { value: 'Darjeeling', label: 'Darjeeling (Himalayan Tea Hub)' },
    { value: 'Gangtok', label: 'Gangtok (Buddhist Monasteries)' },
    { value: 'Shillong', label: 'Shillong (Scotland of the East)' },
    { value: 'Leh', label: 'Leh (Land of High Passes)' },
    { value: 'Hampi', label: 'Hampi (Ruins of Vijayanagara)' },
    { value: 'Rishikesh', label: 'Rishikesh (Yoga Capital of the World)' },
    { value: 'Madurai', label: 'Madurai (Temple City)' },
    { value: 'Guwahati', label: 'Guwahati (Gateway to Northeast)' }
];

const tones = [
    { id: 'male', label: 'Male Tone', icon: User, desc: 'Confident and clear male voice' },
    { id: 'female', label: 'Female Tone', icon: User, desc: 'Warm and detailed female voice' }
];

const steps = [
    'Validating customer inputs...',
    'Structuring cost components...',
    'Consulting travel intelligence AI...',
    'Formatting professional narration...',
    'Finalizing travel package breakdown...'
];

const Narrator = ({ templates, refreshTemplates, API_BASE_URL, pendingTemplate, clearPendingTemplate }) => {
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
    const [templateName, setTemplateName] = useState('');
    const [savingTemplate, setSavingTemplate] = useState(false);
    const [templateSuccess, setTemplateSuccess] = useState('');

    const speechUtteranceRef = useRef(null);
    const voicesRef = useRef([]);

    // Configurable fuel rate per km (e.g. ₹100/L fuel price ÷ 5.5 km/L average mileage = ~₹18/km)
    const FUEL_RATE_PER_KM = 18;

    // Dynamic cost allocation calculations
    const numericAmount = Number(amount) || 0;
    const distanceKm = Number(distance) || 0;

    const rawFuel = Math.round(distanceKm * FUEL_RATE_PER_KM);
    const rawToll = Number(tollCharges) || Math.round(distanceKm * 1.5);
    const rawDriver = Math.max(1000, Math.round(distanceKm * 2));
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

    useEffect(() => {
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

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

    // Load pending template from Templates tab
    useEffect(() => {
        if (pendingTemplate) {
            setTimeout(() => {
                setCustomer(pendingTemplate.customer || '');
                setAmount(pendingTemplate.amount || '');
                setDistance((pendingTemplate.distance || Math.round(Number(pendingTemplate.amount) * 0.08) || 1).toString());
                setTollsCount(pendingTemplate.tolls_count || 0);
                setTollCharges(pendingTemplate.toll_charges || 0);

                let fCity = pendingTemplate.from_city || '';
                let tCity = pendingTemplate.to_city || '';

                if (!fCity && !tCity && pendingTemplate.destination) {
                    const parts = pendingTemplate.destination.split(' to ');
                    fCity = parts[0] || 'Hyderabad';
                    tCity = parts[1] || pendingTemplate.destination;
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

                if (clearPendingTemplate) {
                    clearPendingTemplate();
                }
            }, 0);
        }
    }, [pendingTemplate, clearPendingTemplate]);

    // Handle loading animations step timer
    useEffect(() => {
        let interval;
        if (loading) {
            setTimeout(() => {
                setLoadingStep(0);
            }, 0);
            interval = setInterval(() => {
                setLoadingStep((prev) => {
                    if (prev < steps.length - 1) return prev + 1;
                    return prev;
                });
            }, 1500);
        } else {
            setTimeout(() => {
                setLoadingStep(0);
            }, 0);
        }
        return () => clearInterval(interval);
    }, [loading]);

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
                const response = await fetch(`${API_BASE_URL}/api/route-info?from=${encodeURIComponent(finalFrom)}&to=${encodeURIComponent(finalTo)}`);
                const res = await response.json();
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
    }, [fromCity, customFrom, toCity, customTo, isCustomFrom, isCustomTo, API_BASE_URL]);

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
        setError('');
        setResult(null);
        setCopied(false);
        setShowFeedback(true);

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customer: customer.trim(),
                    from: finalFrom.trim(),
                    to: finalTo.trim(),
                    distance: distanceKm,
                    destination: `${finalFrom.trim()} to ${finalTo.trim()}`,
                    certain: `${finalFrom.trim()} to ${finalTo.trim()}`,
                    amount: numericAmount,
                    tone: tone,
                    vehicle: selectedVehicle || 'sedan',
                    tolls_count: Number(tollsCount),
                    toll_charges: Number(tollCharges)
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Server returned an error generating the narration.');
            }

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

    const handleExportPDF = () => {
        window.print();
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
            const response = await fetch(`${API_BASE_URL}/api/feedback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    generation_id: result.generation_id,
                    rating: rating,
                    comment: comment.trim()
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to submit feedback.');
            }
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
            const response = await fetch(`${API_BASE_URL}/api/templates`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: templateName.trim(),
                    customer: customer.trim(),
                    from: finalFrom.trim(),
                    to: finalTo.trim(),
                    distance: distanceKm,
                    destination: `${finalFrom.trim()} to ${finalTo.trim()}`,
                    certain: `${finalFrom.trim()} to ${finalTo.trim()}`,
                    amount: numericAmount,
                    tolls_count: Number(tollsCount),
                    toll_charges: Number(tollCharges)
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to save template.');
            }

            setTemplateSuccess(`Template "${templateName}" saved!`);
            setTemplateName('');
            if (refreshTemplates) refreshTemplates();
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
            {/* Printable Travel Letterhead */}
            {result && (
                <div className="print-letterhead">
                    <div className="print-header">
                        <div className="print-brand">
                            <h2>MANIVTHA TOURS & TRAVELS</h2>
                            <p>Custom & Luxury Vacation Curators</p>
                        </div>
                        <div className="print-contact">
                            <p>Email: contact@manivthatravels.com</p>
                            <p>Phone: +91 98765 43210</p>
                            <p>Web: www.manivthatravels.com</p>
                        </div>
                    </div>
                    <hr style={{ border: 'none', borderTop: '2px solid #0f172a', margin: '20px 0' }} />

                    <div className="print-invoice-meta">
                        <h3>TRAVEL TRANSIT PRICING SUMMARY</h3>
                        <p><strong>Customer Name:</strong> {result.customer}</p>
                        <p><strong>Route:</strong> {result.from_city || ''} to {result.to_city || ''}</p>
                        <p><strong>Package Wording Style:</strong> {result.tone.toUpperCase()}</p>
                        <p><strong>Date Generated:</strong> {new Date().toLocaleDateString('en-IN')}</p>
                    </div>

                    <table className="print-table">
                        <thead>
                            <tr>
                                <th>Expense Category</th>
                                <th>Cost Allocation</th>
                                <th>Estimated Cost (INR)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Fuel Charges</td>
                                <td>Fuel-driven cost</td>
                                <td>₹{fuel.toLocaleString('en-IN')}</td>
                            </tr>
                            <tr>
                                <td>Driver Charge & Allowance</td>
                                <td>Allowance & daily fee</td>
                                <td>₹{driverCharge.toLocaleString('en-IN')}</td>
                            </tr>
                            <tr>
                                <td>Toll Charges</td>
                                <td>Highway tolls & transit fees ({tollsCount} tolls)</td>
                                <td>₹{toll.toLocaleString('en-IN')}</td>
                            </tr>
                            <tr>
                                <td>Distance Base Fare & Vehicle Charges</td>
                                <td>Base rental & wear charges</td>
                                <td>₹{distanceCharge.toLocaleString('en-IN')}</td>
                            </tr>
                            <tr className="print-total-row">
                                <td><strong>Grand Total package price</strong></td>
                                <td><strong>100%</strong></td>
                                <td><strong>₹{result.amount.toLocaleString('en-IN')}</strong></td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="print-narration-box">
                        <h4>AI Generated Travel Narration</h4>
                        <div className="print-narration-body">{result.narration}</div>
                    </div>

                    <div className="print-footer">
                        <p>Thank you for booking your dream holiday with Manivtha Tours & Travels.</p>
                        <p style={{ marginTop: '4px', fontStyle: 'italic' }}>Creating Memories That Last A Lifetime</p>
                    </div>
                </div>
            )}

            {/* Main Screen Layout (Hides on print) */}
            <div className="view-header">
                <h1 className="title-large">AI Cost Breakdown Narrator</h1>
                <p className="subtitle-large">Generate persuasive travel package pricing explanations instantly using AI.</p>
            </div>

            <div className="view-body-grid">
                {/* Form Column */}
                <div className="form-section glass-panel">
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

                        {/* Travel Wording Style Selection Grid */}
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
                                            className={`tone-btn glass-panel ${isSelected ? 'active' : ''}`}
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
                                className="btn btn-primary"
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
                                        className="quick-template-pill"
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
                        <div className="save-template-box glass-panel animated-fade-in" style={{ marginTop: '20px' }}>
                            <h3 className="sub-section-title">Save Configuration as Template</h3>
                            <div className="save-template-flex">
                                <input
                                    type="text"
                                    className="form-input flex-1"
                                    placeholder="Template Name..."
                                    value={templateName}
                                    onChange={(e) => setTemplateName(e.target.value)}
                                    disabled={loading}
                                />
                                <button
                                    className="btn btn-secondary"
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

                {/* Live Breakdown Visualizer & Output Column */}
                <div className="visualizer-output-section">
                    {/* Live Breakdown Cards */}
                    <div
                        className="glass-panel breakdown-card-wrapper"
                        style={{
                            position: 'relative',
                            borderColor: isInsufficient ? 'var(--accent-error)' : undefined,
                            boxShadow: isInsufficient ? '0 8px 32px 0 rgba(239, 68, 68, 0.15)' : undefined
                        }}
                    >
                        <h2 className="section-title">Live Dynamic Breakdown</h2>
                        <p className="section-desc">Instantly calculated division of costs based on transit parameters.</p>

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
                                        <div style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-primary)', textAlign: 'left' }}>
                                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Fuel Charges</div>
                                            <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={fuel} /></strong>
                                        </div>
                                        <div style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-secondary)', textAlign: 'left' }}>
                                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Driver Charge & Allowance</div>
                                            <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={driverCharge} /></strong>
                                        </div>
                                        <div style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-success)', textAlign: 'left' }}>
                                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Toll Charges ({tollsCount} plazas)</div>
                                            <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={toll} /></strong>
                                        </div>
                                        <div style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-warning)', textAlign: 'left' }}>
                                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Distance Base Fare & Vehicle Rent</div>
                                            <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}><AnimatedNumber value={distanceCharge} /></strong>
                                        </div>
                                        <div style={{ padding: '8px 12px', borderLeft: '4px solid var(--accent-error)', textAlign: 'left' }}>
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

                    {/* AI Loader */}
                    {loading && (
                        <div className="glass-panel loader-panel animated-scale-up">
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

                    {/* Result Output Card */}
                    {result && !loading && (
                        <div className="glass-panel output-panel animated-scale-up">
                            <div className="output-header">
                                <h3 className="section-title">Personalized Cost Narration</h3>
                                <div className="output-actions">
                                    {isSpeaking && (
                                        <div className="audio-visualizer-bars mr-4" style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '18px' }}>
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
                                        onClick={handleExportPDF}
                                        className="btn-icon-circle"
                                        title="Export PDF Letterhead"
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

                            {/* Typed Narration Text */}
                            <div className="narration-text-content">
                                {result.narration.split('\n').map((paragraph, index) => (
                                    <p key={index} className="narration-paragraph">
                                        {paragraph}
                                    </p>
                                ))}
                            </div>

                            <div className="output-footer mt-4">
                                <span className="api-response-time">Generated in {(result.response_time_ms / 1000).toFixed(2)}s</span>
                            </div>

                            {/* Feedback Collection Form */}
                            {showFeedback && (
                                <div className="feedback-section mt-6 pt-6 border-t glass-panel" style={{ position: 'relative' }}>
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
                                    <h3 className="sub-section-title">Rate this AI Narration</h3>
                                    <form onSubmit={handleFeedbackSubmit}>
                                        <div className="feedback-stars-row">
                                            <span className="form-label mr-4 mt-1">Rating:</span>
                                            <div className="star-rating">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        size={24}
                                                        className={`star-rating-star ${(hoverRating || rating) >= star ? 'active' : ''
                                                            }`}
                                                        onMouseEnter={() => setHoverRating(star)}
                                                        onMouseLeave={() => setHoverRating(0)}
                                                        onClick={() => setRating(star)}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        <div className="form-group mt-3">
                                            <textarea
                                                className="form-input w-100"
                                                rows="2"
                                                placeholder="Help us improve. Add a comment (optional)..."
                                                value={comment}
                                                onChange={(e) => setComment(e.target.value)}
                                            ></textarea>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn btn-secondary mt-2 w-100"
                                            disabled={feedbackLoading || rating === 0}
                                        >
                                            {feedbackLoading ? 'Saving Feedback...' : 'Submit Feedback'}
                                        </button>

                                        {feedbackSuccess && (
                                            <p className="text-success mt-2 font-medium animated-fade-in">{feedbackSuccess}</p>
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

export default Narrator;
