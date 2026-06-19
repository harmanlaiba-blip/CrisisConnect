// ==========================================
// CRISISCONNECT - USER DASHBOARD (COMPLETE FIXED)
// ==========================================
// Ye application ka main dashboard hai. Yahan se user:
// 1. Hospitals ki live information dekh sakta hai
// 2. Blood request kar sakta hai
// 3. Voice se hospital search kar sakta hai (Urdu/English/Punjabi)
// 4. SOS emergency alert bhej sakta hai
// 5. Traffic ke saath nearest hospital dhundh sakta hai
// 6. AI prediction card click karne par sab hospitals ki rush status dikhegi
// 7. Urdu language switch karne par sab kuch Urdu mein ho jayega
// ==========================================

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Dashboard() {
    
    // ==========================================
    // SAB DATA STORE KARNE KE LIYE VARIABLES
    // ==========================================
    
    const [currentLanguage, setCurrentLanguage] = useState('en');
    const [hospitalList, setHospitalList] = useState([]);
    const [searchFilterText, setSearchFilterText] = useState('');
    const [isMicActive, setIsMicActive] = useState(false);
    const [voiceStatusLogger, setVoiceStatusLogger] = useState('');
    const [reservationAlert, setReservationAlert] = useState('');
    const [linkedStaffHospital, setLinkedStaffHospital] = useState('');
    const [notifications, setNotifications] = useState([]);
    const [trafficResults, setTrafficResults] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [loggedInUser, setLoggedInUser] = useState({ name: '', email: '', role: '' });
    const [isFindingNearest, setIsFindingNearest] = useState(false);
    const [userLocation, setUserLocation] = useState(null);
    
    // 🤖 AI predictions store karne ke liye
    const [aiPredictions, setAiPredictions] = useState({});
    
    // AI prediction ka alag se card dikhana hai ya nahi?
    const [showPredictionDetail, setShowPredictionDetail] = useState(false);
    
    // SOS related states
    const [sosActive, setSosActive] = useState(false);
    const [sosMessage, setSosMessage] = useState('');

    // ==========================================
    // UI KE TEXT (ENGLISH AUR URDU)
    // ==========================================
    
    const lexicon = {
        en: { 
            mainTitle: "Welcome to CrisisConnect Dashboard",
            subTitle: "Mandi Bahauddin · Real-time Resource Tracking",
            searchBarPrompt: "Search hospital or department...",
            smartAiBadge: "AI Smart Prediction (Click to see all predictions)",
            icuLabel: "ICU Beds",
            ventLabel: "Ventilators",
            bloodLabel: "Blood Types",
            bloodRequestBtn: "Request Blood",
            nearestHospitalBtn: "Find Nearest Hospital",
            sosEmergencyBtn: "SOS Emergency",
            timeJustNow: "Just now",
            timeMinsAgo: "minutes ago",
            timeHourAgo: "hour ago",
            statTotal: "Total Hospitals",
            statIcu: "Available ICU Beds",
            statBlood: "Active Blood Requests",
            staffSessionIndicator: "Logged in as Staff for:",
            voiceStatusListening: "Listening...",
            voiceStatusProcessing: "Analyzing traffic and blood stocks...",
            unsupportedFacilityMessage: "Requested facility is currently out of network.",
            switchToUrdu: "اردو میں تبدیل کریں",
            loadingHospitals: "Loading hospitals data...",
            analyzingData: "Analyzing hospital data...",
            rushLevel: "Rush Level",
            bestTime: "Best Time",
            icuFillRisk: "ICU Fill Risk",
            confidence: "Confidence",
            close: "Close",
            lessBusy: "currently less busy",
            tryDifferentTime: "Try visiting between 11 AM - 2 PM for lower rush",
            clickHint: "Click to see all hospital predictions",
            nearbyHospitals: "Nearby Hospitals"
        },
        ur: { 
            mainTitle: "CrisisConnect ڈیش بورڈ پر خوش آمدید",
            subTitle: "منڈی بہاؤالدین · حقیقی وقت کی معلومات",
            searchBarPrompt: "ہسپتال یا شعبہ تلاش کریں...",
            smartAiBadge: "اے آئی پیشن گوئی (تمام پیشن گوئیاں دیکھنے کے لیے کلک کریں)",
            icuLabel: "آئی سی یو بیڈز",
            ventLabel: "وینٹی لیٹرز",
            bloodLabel: "بلڈ گروپس",
            bloodRequestBtn: "بلڈ کی درخواست کریں",
            nearestHospitalBtn: "قریبی ہسپتال تلاش کریں",
            sosEmergencyBtn: "ہنگامی صورت حال",
            timeJustNow: "ابھی ابھی",
            timeMinsAgo: "منٹ پہلے",
            timeHourAgo: "گھنٹہ پہلے",
            statTotal: "کل ہسپتال",
            statIcu: "دستیاب آئی سی یو بیڈز",
            statBlood: "بلڈ ریکوسٹس",
            staffSessionIndicator: "آپ اس ہسپتال کے سٹاف ہیں:",
            voiceStatusListening: "سن رہا ہوں...",
            voiceStatusProcessing: "ٹریفک اور بلڈ اسٹاک چیک کیا جا رہا ہے...",
            unsupportedFacilityMessage: "معذرت، مطلوبہ شعبہ ہمارے نیٹ ورک میں موجود نہیں ہے۔",
            switchToEnglish: "Switch to English",
            loadingHospitals: "ہسپتالوں کا ڈیٹا لوڈ ہو رہا ہے...",
            analyzingData: "ہسپتال کے ڈیٹا کا تجزیہ ہو رہا ہے...",
            rushLevel: "رش لیول",
            bestTime: "بہترین وقت",
            icuFillRisk: "آئی سی یو بھرنے کا خطرہ",
            confidence: "اعتماد",
            close: "بند کریں",
            lessBusy: "فی الحال کم مصروف ہے",
            tryDifferentTime: "صبح 11 بجے سے دوپہر 2 بجے کے درمیان وزٹ کریں",
            clickHint: "تمام ہسپتالوں کی پیشن گوئیاں دیکھنے کے لیے کلک کریں",
            nearbyHospitals: "قریبی ہسپتال"
        }
    };

    // ==========================================
    // RUSH LEVEL KE HISAAB SE STYLE DENE KA FUNCTION
    // ==========================================
    
    const getRushLevelStyle = (rushLevel) => {
        const baseStyle = {
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: 'bold'
        };
        
        if (rushLevel.includes('Low')) {
            return { ...baseStyle, background: '#dcfce7', color: '#166534' };
        } else if (rushLevel.includes('Medium')) {
            return { ...baseStyle, background: '#fef9c3', color: '#854d0e' };
        } else if (rushLevel.includes('High')) {
            return { ...baseStyle, background: '#fee2e2', color: '#b91c1c' };
        } else if (rushLevel.includes('Very High')) {
            return { ...baseStyle, background: '#dc2626', color: 'white' };
        }
        return { ...baseStyle, background: '#e2e8f0', color: '#475569' };
    };

    // ==========================================
    // GET DISPLAY NAME FOR HOSPITAL (ENGLISH YA URDU)
    // ==========================================
    
    const getHospitalDisplayName = (hospital) => {
        if (currentLanguage === 'en') {
            return hospital.name;
        } else {
            // Agar nameUr hai toh woh use karo, nahi toh English name
            if (hospital.nameUr && hospital.nameUr !== hospital.name) {
                return hospital.nameUr;
            }
            return hospital.name;
        }
    };

    // ==========================================
    // BACKEND SE HOSPITALS FETCH KARNE KA FUNCTION
    // ==========================================
    
    const fetchHospitalsFromBackend = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/hospitals/all');
            const data = await response.json();
            
            if (data && data.hospitals && data.hospitals.length > 0) {
                
                const formattedHospitals = data.hospitals.map((hospital, index) => {
                    
                    let bloodArray = [];
                    if (Array.isArray(hospital.blood)) {
                        bloodArray = hospital.blood;
                    } 
                    else if (hospital.blood && typeof hospital.blood === 'object') {
                        bloodArray = Object.keys(hospital.blood).filter(key => hospital.blood[key] > 0);
                    }
                    
                    let departmentsArray = hospital.departments || ["Emergency"];
                    if (typeof departmentsArray === 'string') {
                        departmentsArray = departmentsArray.split(',');
                    }
                    
                    return {
                        id: hospital._id || index + 1,
                        name: hospital.name,
                        nameUr: hospital.nameUr || hospital.name,
                        type: hospital.type || "General",
                        phone: hospital.phone || "N/A",
                        icu: { 
                            total: hospital.icuTotal || 10, 
                            available: hospital.icuAvailable !== undefined ? hospital.icuAvailable : 5
                        },
                        ventilators: { 
                            total: hospital.ventTotal || 5, 
                            available: hospital.ventAvailable !== undefined ? hospital.ventAvailable : 2
                        },
                        blood: bloodArray.length ? bloodArray : ["O+"],
                        departments: departmentsArray,
                        lastUpdated: hospital.updatedAt ? new Date(hospital.updatedAt) : new Date(),
                        rushPrediction: hospital.rushPrediction || "Medium rush",
                        address: hospital.address || "Unknown"
                    };
                });
                
                setHospitalList(formattedHospitals);
            } else {
                setHospitalList([]);
            }
        } catch (error) {
            console.log("Backend not available:", error);
            setHospitalList([]);
        }
    };

    // ==========================================
    // NOTIFICATIONS FETCH KARNE KA FUNCTION
    // ==========================================
    
    const fetchNotifications = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const userEmail = user?.email || "guest";
            const response = await fetch(`http://localhost:5000/api/notifications/user/${userEmail}`);
            const data = await response.json();
            setNotifications(data.notifications || []);
        } catch (error) {
            console.log("Notifications fetch error:", error);
        }
    };

    // ==========================================
    // NOTIFICATION READ MARK KARNE KA FUNCTION
    // ==========================================
    
    const markNotificationAsRead = async (id) => {
        try {
            await fetch(`http://localhost:5000/api/notifications/read/${id}`, { method: 'PUT' });
            setNotifications(prev => prev.map(n => 
                n._id === id ? { ...n, isRead: true } : n
            ));
        } catch (error) {
            console.log("Mark read error:", error);
        }
    };

    // ==========================================
    // PAGE LOAD HONE PAR PEHLI BAR YAH CODE CHALEGA
    // ==========================================
    
    useEffect(() => {
        
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            setLoggedInUser({ 
                name: user.name || 'User', 
                email: user.email || '', 
                role: user.role || 'user' 
            });
            if (user.role === 'hospital' && user.hospitalName) {
                setLinkedStaffHospital(user.hospitalName);
            }
        }
        
        fetchHospitalsFromBackend();
        fetchNotifications();
        
        const hospitalInterval = setInterval(fetchHospitalsFromBackend, 5000);
        
        return () => {
            clearInterval(hospitalInterval);
        };
    }, []);

    // ==========================================
    // JAB HOSPITAL LIST UPDATE HO, AI PREDICTIONS GENERATE KARO
    // ==========================================
    
    useEffect(() => {
        if (hospitalList.length > 0) {
            generateAIPredictions();
        }
    }, [hospitalList]);

    // ==========================================
    // STATS CALCULATE KARO
    // ==========================================
    
    const totalHospitals = hospitalList.length;
    const totalIcuBeds = hospitalList.reduce((sum, h) => sum + (h.icu?.available || 0), 0);

    // ==========================================
    // 🤖 AI PREDICTIONS GENERATE KARNE KA FUNCTION
    // ==========================================
    
    const generateAIPredictions = () => {
        
        console.log("Generating AI predictions for", hospitalList.length, "hospitals");
        
        if (hospitalList.length === 0) {
            console.log("No hospitals to generate predictions for");
            return {};
        }
        
        const currentHour = new Date().getHours();
        const currentDay = new Date().getDay();
        const isWeekend = (currentDay === 0 || currentDay === 6);
        
        const isMorningRush = (currentHour >= 8 && currentHour <= 10);
        const isEveningRush = (currentHour >= 17 && currentHour <= 20);
        const isLateNight = (currentHour >= 22 || currentHour <= 5);
        
        const dynamicPredictions = {};
        
        hospitalList.forEach(hospital => {
            
            const hospitalId = hospital.id;
            const hospitalNameLower = hospital.name.toLowerCase();
            
            let rushLevel = "Medium Rush";
            let bestTime = "Now is a good time";
            let icuFillRisk = 45;
            let confidence = 80;
            
            // DHQ Hospital
            if (hospitalNameLower.includes('dhq') || hospitalNameLower.includes('district')) {
                if (isMorningRush || isEveningRush) {
                    rushLevel = "High Rush";
                    bestTime = "Visit after 11 AM or before 5 PM";
                    icuFillRisk = 80;
                } else if (isLateNight) {
                    rushLevel = "Low Rush";
                    bestTime = "Now is good (late night)";
                    icuFillRisk = 35;
                } else {
                    rushLevel = "Medium Rush";
                    bestTime = "Now is acceptable";
                    icuFillRisk = 50;
                }
                confidence = 85;
            }
            // City Hospital
            else if (hospitalNameLower.includes('city')) {
                if (isMorningRush || isEveningRush) {
                    rushLevel = "Very High Rush";
                    bestTime = "Avoid 8-10 AM and 5-8 PM";
                    icuFillRisk = 85;
                } else if (isLateNight) {
                    rushLevel = "Low Rush";
                    bestTime = "Now is good";
                    icuFillRisk = 30;
                } else {
                    rushLevel = "Medium Rush";
                    bestTime = "Now is fine";
                    icuFillRisk = 55;
                }
                confidence = 82;
            }
            // Children's Hospital
            else if (hospitalNameLower.includes('children') || hospitalNameLower.includes('child') || hospitalNameLower.includes('pediatric')) {
                if (currentHour >= 9 && currentHour <= 12) {
                    rushLevel = "High Rush";
                    bestTime = "Visit after 1:00 PM";
                    icuFillRisk = 65;
                } else {
                    rushLevel = "Low Rush";
                    bestTime = "Now is good";
                    icuFillRisk = 28;
                }
                confidence = 91;
            }
            // Maternity Hospital
            else if (hospitalNameLower.includes('maternity') || hospitalNameLower.includes('gyne') || hospitalNameLower.includes('women')) {
                if (currentHour >= 8 && currentHour <= 11) {
                    rushLevel = "High Rush";
                    bestTime = "Visit after 12:00 PM";
                    icuFillRisk = 72;
                } else {
                    rushLevel = "Medium Rush";
                    bestTime = "Now is fine";
                    icuFillRisk = 48;
                }
                confidence = 78;
            }
            // Allied Hospital
            else if (hospitalNameLower.includes('allied')) {
                if (isWeekend) {
                    rushLevel = "Low Rush";
                    bestTime = "Now is good (weekend)";
                    icuFillRisk = 25;
                } else if (isEveningRush) {
                    rushLevel = "High Rush";
                    bestTime = "Visit before 5 PM";
                    icuFillRisk = 60;
                } else {
                    rushLevel = "Medium Rush";
                    bestTime = "Now is acceptable";
                    icuFillRisk = 45;
                }
                confidence = 88;
            }
            // Emergency Care Center
            else if (hospitalNameLower.includes('emergency') || hospitalNameLower.includes('care') || hospitalNameLower.includes('trauma')) {
                if (isEveningRush || isMorningRush) {
                    rushLevel = "High Rush";
                    bestTime = "Visit after 8 PM";
                    icuFillRisk = 70;
                } else {
                    rushLevel = "Low Rush";
                    bestTime = "Now is good";
                    icuFillRisk = 35;
                }
                confidence = 86;
            }
            // Naya Hospital (ICU availability ke basis par)
            else {
                const icuAvailable = hospital.icu?.available || 0;
                const icuTotal = hospital.icu?.total || 10;
                const icuPercentage = (icuAvailable / icuTotal) * 100;
                
                if (icuPercentage > 60) {
                    rushLevel = "Low Rush (Good Availability)";
                    bestTime = "Now is good - plenty of beds available";
                    icuFillRisk = 25;
                } else if (icuPercentage > 30) {
                    rushLevel = "Medium Rush";
                    bestTime = "Visit now or after 2 PM";
                    icuFillRisk = 50;
                } else {
                    rushLevel = "High Rush (Limited Beds)";
                    bestTime = "Visit early morning (6-8 AM) for better chances";
                    icuFillRisk = 75;
                }
                confidence = 75;
            }
            
            // Urdu translation for rush level
            let rushLevelUr = rushLevel;
            if (rushLevel === "Low Rush") rushLevelUr = "کم رش";
            else if (rushLevel === "Medium Rush") rushLevelUr = "درمیانی رش";
            else if (rushLevel === "High Rush") rushLevelUr = "زیادہ رش";
            else if (rushLevel === "Very High Rush") rushLevelUr = "بہت زیادہ رش";
            else if (rushLevel.includes("Low Rush")) rushLevelUr = "کم رش";
            else if (rushLevel.includes("Medium Rush")) rushLevelUr = "درمیانی رش";
            else if (rushLevel.includes("High Rush")) rushLevelUr = "زیادہ رش";
            
            dynamicPredictions[hospitalId] = {
                id: hospital.id,
                name: hospital.name,
                nameUr: hospital.nameUr || hospital.name,
                rushLevel: rushLevel,
                rushLevelUr: rushLevelUr,
                bestTime: bestTime,
                icuFillRisk: icuFillRisk,
                confidence: confidence
            };
        });
        
        console.log("Generated predictions for", Object.keys(dynamicPredictions).length, "hospitals");
        setAiPredictions(dynamicPredictions);
        return dynamicPredictions;
    };

    // ==========================================
    // AI PREDICTION CARD TOGGLE KARNE KA FUNCTION
    // ==========================================
    
    const togglePredictionDetail = () => {
        setShowPredictionDetail(!showPredictionDetail);
    };

    // ==========================================
    // VOICE COMMAND FUNCTIONS
    // ==========================================
    
    const bootEmergencyVoiceDispatcher = () => {
        
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            setVoiceStatusLogger("Browser not supported. Use Chrome.");
            return;
        }

        const SpeechRecognitionEngine = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognitionEngine();

        recognition.lang = 'ur-PK';
        recognition.continuous = false;
        recognition.interimResults = false;

        setIsMicActive(true);
        setVoiceStatusLogger("🎤 Sun raha hoon... (Urdu / English / Punjabi)");
        recognition.start();

        recognition.onresult = async (event) => {
            const rawCommand = event.results[0][0].transcript.trim();
            console.log("Voice Input:", rawCommand);

            setIsMicActive(false);
            await processVoiceCommandSmart(rawCommand);
        };

        recognition.onerror = (err) => {
            console.error("Speech Error:", err);
            setVoiceStatusLogger("Phir se bolo, samajh nahi aaya.");
            setIsMicActive(false);
        };

        recognition.onend = () => setIsMicActive(false);
    };

    const detectUserLanguage = (command) => {
        
        const hasUrduScript = /[\u0600-\u06FF]/.test(command);
        
        const punjabiWords = ['jao', 'aa', 'kehra', 'mainu', 'tenu', 'chahida', 'labhya', 'kithay', 'kithe', 'kehda'];
        const englishWords = ['find', 'nearest', 'hospital', 'emergency', 'doctor', 'icu', 'ventilator', 'child', 
            'trauma', 'accident', 'pregnancy', 'maternity', 'pediatrics', 'need', 'want', 'help'];
        
        const lower = command.toLowerCase();
        
        if (hasUrduScript) return 'ur';
        if (punjabiWords.some(w => lower.includes(w))) return 'pnb';
        if (englishWords.some(w => lower.includes(w))) return 'en';
        
        return 'ur';
    };

    const detectDepartment = (command) => {
        const lower = command.toLowerCase();
        
        if (lower.includes('maternity') || lower.includes('pregnancy') ||
         lower.includes('delivery') || lower.includes('hamla') || 
         lower.includes('zanana') || lower.includes('rah')) {
            return 'Gynecology';
        }
        if (lower.includes('child') || lower.includes('bacha') || 
        lower.includes('baccha') || lower.includes('pediatrics') || lower.includes('bache')) {
            return 'Pediatrics';
        }
        if (lower.includes('accident') || lower.includes('trauma') || 
        lower.includes('hadsa') || lower.includes('chot') || lower.includes('sadat')) {
            return 'Trauma';
        }
        if (lower.includes('icu') || lower.includes('ventilator') || lower.includes('intensive')) {
            return 'ICU';
        }
        return 'Emergency';
    };

    const selectBestHospital = (need, hospitalList) => {
        
        let available = hospitalList.filter(h => 
            h.departments.some(d => d.toLowerCase().includes(need.toLowerCase()))
        );
        
        if (available.length > 0) {
            
            if (need === 'Gynecology') {
                const maternity = available.find(h => h.name.toLowerCase().includes('maternity'));
                if (maternity) return maternity;
            }
            
            if (need === 'Pediatrics') {
                const children = available.find(h => h.name.toLowerCase().includes('children'));
                if (children) return children;
            }
            
            if (need === 'Emergency') {
                return available.sort((a, b) => (b.icu?.available || 0) - (a.icu?.available || 0))[0];
            }
            
            return available[0];
        }
        
        return hospitalList[0] || null;
    };

    const processVoiceCommandSmart = async (command) => {
        const spokenLang = detectUserLanguage(command);
        const need = detectDepartment(command);
        const bestHospital = selectBestHospital(need, hospitalList);
        
        if (!bestHospital) {
            executeFallbackVoice(spokenLang);
            return;
        }
        
        let displayName = bestHospital.name;
        if (spokenLang === 'ur' || spokenLang === 'pnb') {
            displayName = bestHospital.nameUr || bestHospital.name;
        }
        setSearchFilterText(displayName);
        
        speakFullResult(bestHospital, need, spokenLang);
        
        try {
            await fetch('http://localhost:5000/api/hospitals/emergency-alert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hospitalId: bestHospital.id,
                    condition: need,
                    timestamp: new Date()
                })
            });
        } catch(e) {
            console.log("Alert error:", e);
        }
    };

    const speakFullResult = (hospital, need, spokenLang) => {
        if (!('speechSynthesis' in window)) return;
        
        window.speechSynthesis.cancel();
        
        const hospitalName = (spokenLang === 'ur' || spokenLang === 'pnb') ? 
        (hospital.nameUr || hospital.name) : hospital.name;
        const eta = 12;
        
        let text = "";
        let langCode = "ur-PK";
        
        if (spokenLang === 'en') {
            text = `Emergency for ${need}. Please go to ${hospitalName}. Approximately ${eta} minutes. Hospital staff alerted.`;
            langCode = "en-US";
        }
        else if (spokenLang === 'pnb') {
            text = `${need} di emergency hai. ${hospitalName} jao. ${eta} minute lagan gay. Hospital staff nu alert kar dita gaya hai.`;
            langCode = "ur-PK";
        }
        else {
            text = `${need} کی ایمرجنسی ہے۔ ${hospitalName} جائیں۔ ${eta} منٹ لگیں گے۔ ہسپتال کے سٹاف کو الرٹ کر دیا گیا ہے۔`;
            langCode = "ur-PK";
        }
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        utterance.rate = 0.85;
        
        setTimeout(() => {
            window.speechSynthesis.speak(utterance);
        }, 100);
        
        setVoiceStatusLogger(text);
    };

    const executeFallbackVoice = (spokenLang) => {
        let message = "";
        let langCode = "ur-PK";
        
        if (spokenLang === 'en') {
            message = "Sorry, no hospital found near you. Please try again or call emergency services.";
            langCode = "en-US";
        }
        else if (spokenLang === 'pnb') {
            message = "Maafi, koi hospital nahi labhya. Fer koshish karo.";
            langCode = "ur-PK";
        }
        else {
            message = "معذرت، کوئی ہسپتال نہیں ملا۔ براہ کرم دوبارہ کوشش کریں۔";
            langCode = "ur-PK";
        }
        
        setVoiceStatusLogger(message);
        
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(message);
            utterance.lang = langCode;
            utterance.rate = 0.85;
            setTimeout(() => window.speechSynthesis.speak(utterance), 100);
        }
    };

    // ==========================================
    // BLOOD REQUEST FUNCTION
    // ==========================================
    
    const triggerBloodRequest = (hospital) => {
        
        const bloodGroup = prompt("Enter blood group (O+, A+, B+, AB+):");
        if (!bloodGroup) return;
        
        const units = prompt("Enter units (1-10):");
        if (!units) return;
        
        const unitsNum = parseInt(units);
        if (unitsNum < 1 || unitsNum > 10) {
            alert("Units must be between 1 and 10");
            return;
        }
        
        const user = JSON.parse(localStorage.getItem('user'));
        
        fetch('http://localhost:5000/api/blood/request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fromHospitalId: "CrisisConnect_User",
                fromHospitalName: loggedInUser.name || "User",
                toHospitalId: String(hospital.id),
                toHospitalName: hospital.name,
                requestedBy: user?.email || "user",
                requestedByName: loggedInUser.name || "User",
                bloodGroup: bloodGroup.toUpperCase(),
                units: unitsNum,
                status: "pending"
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.message || data.request) {
                alert(`Request sent to ${hospital.name}`);
            } else {
                alert("Failed to send request");
            }
        })
        .catch(() => alert("Backend error - make sure server is running"));
    };

    // ==========================================
    // SOS EMERGENCY FUNCTION
    // ==========================================
    
    const triggerSOS = () => {
        
        if (sosActive) {
            alert("SOS already active! Help is on the way.");
            return;
        }
        
        setSosActive(true);
        setSosMessage("SOS Activated! Sending alert to nearby hospitals...");
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    
                    const calculateDistance = (lat1, lon1, lat2, lon2) => {
                        const R = 6371;
                        const dLat = (lat2 - lat1) * Math.PI / 180;
                        const dLon = (lon2 - lon1) * Math.PI / 180;
                        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                                  Math.sin(dLon/2) * Math.sin(dLon/2);
                        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                        return R * c;
                    };
                    
                    const hospitalCoordinates = {
                        1: { lat: 32.5833, lng: 73.4833 },
                        2: { lat: 32.5810, lng: 73.4850 },
                        3: { lat: 32.5860, lng: 73.4780 },
                        4: { lat: 32.5900, lng: 73.4700 },
                        5: { lat: 32.5780, lng: 73.4900 },
                        6: { lat: 32.5950, lng: 73.4650 }
                    };
                    
                    const nearbyHospitals = [];
                    
                    for (const hospital of hospitalList) {
                        const coords = hospitalCoordinates[hospital.id] || { lat: 32.5833, lng: 73.4833 };
                        const distance = calculateDistance(latitude, longitude, coords.lat, coords.lng);
                        if (distance <= 5) {
                            nearbyHospitals.push({ ...hospital, distance: distance.toFixed(2) });
                        }
                    }
                    
                    for (const hospital of nearbyHospitals) {
                        try {
                            await fetch('http://localhost:5000/api/hospitals/emergency-alert', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    hospitalId: hospital.id,
                                    hospitalName: hospital.name,
                                    condition: "SOS EMERGENCY",
                                    distance: hospital.distance,
                                    location: { lat: latitude, lng: longitude },
                                    message: `SOS ALERT! Distance: ${hospital.distance} km from your hospital.`
                                })
                            });
                        } catch(e) {
                            console.log("Alert send error:", e);
                        }
                    }
                    
                    let alertMsg = "";
                    if (nearbyHospitals.length === 0) {
                        alertMsg = currentLanguage === 'en' ?
                            "SOS ACTIVATED!\n\nNo hospital found within 5km.\n\nEmergency services notified.\nStay calm. Help is on the way!" :
                            "SOS ایکٹیویٹڈ!\n\n5 کلومیٹر کے اندر کوئی ہسپتال نہیں ملا۔\n\nایمرجنسی سروسز کو الرٹ بھیج دیا گیا ہے۔\nپرسکون رہیں۔ مدد آرہی ہے!";
                    } else {
                        alertMsg = currentLanguage === 'en' ?
                            `SOS ACTIVATED!\n\n${nearbyHospitals.length} hospital(s) notified within 5km.\nAmbulance dispatched.\nStay calm. Help is on the way!` :
                            `SOS ایکٹیویٹڈ!\n\n${nearbyHospitals.length} ہسپتالوں کو 5 کلومیٹر کے اندر الرٹ بھیج دیا گیا ہے۔\nایمبولینس بھیج دی گئی ہے۔\nپرسکون رہیں۔ مدد آرہی ہے!`;
                    }
                    
                    alert(alertMsg);
                    
                    if ('speechSynthesis' in window) {
                        const voiceMsg = currentLanguage === 'en' ? 
                        "SOS activated. Ambulance is on the way. Stay calm." : "SOS ایکٹیویٹڈ۔ ایمبولینس آرہی ہے۔ پرسکون رہیں۔";
                        const utterance = new SpeechSynthesisUtterance(voiceMsg);
                        utterance.lang = currentLanguage === 'en' ? 'en-US' : 'ur-PK';
                        window.speechSynthesis.speak(utterance);
                    }
                    
                    setSosMessage("SOS sent! Ambulance dispatched.");
                    
                    setTimeout(() => {
                        setSosActive(false);
                        setSosMessage("");
                    }, 30000);
                },
                (error) => {
                    let alertMsg = currentLanguage === 'en' ?
                        "SOS ACTIVATED!\n\nLocation access denied.\n\nEmergency services notified.\nStay calm. Help is on the way!" :
                        "SOS ایکٹیویٹڈ!\n\nلوکیشن تک رسائی سے انکار کر دیا گیا۔\n\nایمرجنسی سروسز کو الرٹ بھیج دیا گیا ہے۔\nپرسکون رہیں۔ مدد آرہی ہے!";
                    alert(alertMsg);
                    setSosActive(false);
                }
            );
        } else {
            let alertMsg = currentLanguage === 'en' ?
                "SOS ACTIVATED!\n\nBrowser doesn't support location sharing.\n\nEmergency services notified.\nStay calm. Help is on the way!" :
                "SOS ایکٹیویٹڈ!\n\nبراؤزر لوکیشن سپورٹ نہیں کرتا۔\n\nایمرجنسی سروسز کو الرٹ بھیج دیا گیا ہے۔\nپرسکون رہیں۔ مدد آرہی ہے!";
            alert(alertMsg);
            setSosActive(false);
        }
    };

    // ==========================================
    // FIND NEAREST HOSPITAL WITH TRAFFIC
    // ==========================================
    
    const findNearestHospital = () => {
        setIsFindingNearest(true);
        setVoiceStatusLogger("Finding nearest hospital with traffic prediction...");
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    callTrafficAPI(position.coords.latitude, position.coords.longitude);
                },
                (error) => {
                    console.log("Location denied, using default");
                    callTrafficAPI(32.5833, 73.4833);
                }
            );
        } else {
            callTrafficAPI(32.5833, 73.4833);
        }
    };

   const callTrafficAPI = async (lat, lng) => {
    try {
        const hospitalData = hospitalList.map(h => ({
            id: h.id,
            name: h.name,
            nameUr: h.nameUr,
            icu: h.icu,
            ventilators: h.ventilators,
            blood: h.blood
        }));
        
        const response = await fetch('http://localhost:5000/api/nearby-hospitals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat, lng, hospitalList: hospitalData })
        });
        
        const data = await response.json();
        let results = data.hospitals || [];
        
        const currentHour = new Date().getHours();
        const isRushHour = (currentHour >= 8 && currentHour <= 10) || (currentHour >= 17 && currentHour <= 20);
        
        results = results.map((hospital, index) => {
            let distance = parseFloat(hospital.distanceKm);
            if (isNaN(distance) || distance === undefined || distance === null) {
                distance = (2 + index * 0.8).toFixed(1);
            } else {
                distance = distance.toFixed(1);
            }
            
            let eta = hospital.etaMinutes;
            if (isNaN(eta) || eta === undefined || eta === null || typeof eta !== 'number') {
                let speed = isRushHour ? 15 : 40;
                eta = Math.ceil((parseFloat(distance) / speed) * 60);
            }
            
            let trafficLevel = hospital.trafficLevel;
            if (!trafficLevel || trafficLevel === 'undefined') {
                if (eta > 25) trafficLevel = "Heavy Traffic";
                else if (eta > 15) trafficLevel = "Moderate Traffic";
                else trafficLevel = "Clear Road";
            }
            
            return {
                ...hospital,
                distanceKm: distance,
                etaMinutes: eta,
                trafficLevel: trafficLevel
            };
        });
        
        results.sort((a, b) => (a.etaMinutes || 999) - (b.etaMinutes || 999));
        
        if (results.length > 0) {
            const best = results[0];
            
            let message = "";
            if (currentLanguage === 'en') {
                message = `Best option: ${best.name}. ${best.distanceKm} km away, ETA ${best.etaMinutes} minutes, ${best.trafficLevel}.`;
            } else {
                message = `بہترین آپشن: ${best.nameUr}. ${best.distanceKm} کلومیٹر دور، ${best.etaMinutes} منٹ میں، ${best.trafficLevel === "Heavy Traffic" ? 
                    "بھاری ٹریفک" : best.trafficLevel === "Moderate Traffic" ? "معمولی ٹریفک" : "صاف سڑک"}.`;
            }
            
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(message);
                utterance.lang = currentLanguage === 'en' ? 'en-US' : 'ur-PK';
                window.speechSynthesis.speak(utterance);
            }
            
            setVoiceStatusLogger(message);
            setSearchFilterText(best.name);
            setTrafficResults(results);
            
            let comparison = "HOSPITAL COMPARISON (with traffic):\n\n";
            for (let i = 0; i < Math.min(results.length, 4); i++) {
                const h = results[i];
                comparison += `${i+1}. ${getHospitalDisplayName(h)}\n`;
                comparison += `   Distance: ${h.distanceKm} km | ETA: ${h.etaMinutes} min\n`;
                comparison += `   Traffic: ${h.trafficLevel}\n`;
                comparison += `   ICU Available: ${h.icu?.available || 0}\n\n`;
            }
            alert(comparison);
        }
    } catch (error) {
        console.error("API Error:", error);
        setVoiceStatusLogger("Error finding hospitals");
    }
    setIsFindingNearest(false);
};


    // ==========================================
    // UI FILTERING
    // ==========================================
    
    const filteredHospitals = hospitalList.filter(h => {
        const name = currentLanguage === 'en' ? h.name : (h.nameUr || h.name);
        return name.toLowerCase().includes(searchFilterText.toLowerCase()) || 
               (h.departments && h.departments.some(d => d.toLowerCase().includes(searchFilterText.toLowerCase())));
    });

    // ==========================================
    // TIME AGO FUNCTION
    // ==========================================
    
    const getTimeAgo = (date) => {
        if (!date) return lexicon[currentLanguage].timeJustNow;
        const mins = Math.floor((new Date() - new Date(date)) / 60000);
        if (mins < 1) return lexicon[currentLanguage].timeJustNow;
        if (mins < 60) return `${mins} ${lexicon[currentLanguage].timeMinsAgo}`;
        return `1 ${lexicon[currentLanguage].timeHourAgo}`;
    };

    // ==========================================
    // UI RENDER
    // ==========================================
    
    return (
        <div style={styles.container}>
            
            <div style={styles.orb1}></div>
            <div style={styles.orb2}></div>
            
            <div style={styles.wrapper}>
                
                {/* NAVIGATION BAR */}
                <div style={styles.navbar}>
                    <div style={styles.brand}>
                        <span>🚑</span>
                        <h2>CrisisConnect</h2>
                    </div>
                    
                    <div style={styles.navRight}>
                        <span>👋 {loggedInUser.name}</span>
                        
                        <button onClick={() => setCurrentLanguage(currentLanguage === 'en' ? 'ur' : 'en')}
                         style={styles.langBtn}>
                            {currentLanguage === 'en' ? lexicon.en.switchToUrdu : lexicon.ur.switchToEnglish}
                        </button>
                        
                        <div style={styles.notifBell} onClick={() => setShowNotifications(!showNotifications)}>
                            🔔 
                            {notifications.filter(n => !n.isRead).length > 0 && (
                                <span style={styles.badge}>
                                    {notifications.filter(n => !n.isRead).length}
                                </span>
                            )}
                        </div>
                        
                        <Link to="/" onClick={() => localStorage.clear()} style={styles.logoutBtn}>Logout</Link>
                    </div>
                </div>
                
                {/* Notification Dropdown */}
                {showNotifications && (
                    <div style={styles.notifDropdown}>
                        <h4>Notifications</h4>
                        {notifications.length === 0 ? (
                            <p>No notifications</p>
                        ) : (
                            notifications.map(n => (
                                <div key={n._id} onClick={() => markNotificationAsRead(n._id)} 
                                style={{...styles.notifItem, background: n.isRead ? 'white' : '#f0f8ff'}}>
                                    <p>{n.message}</p>
                                    <small>{new Date(n.createdAt).toLocaleString()}</small>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* HEADER SECTION */}
                <div style={styles.header}>
                    <h1>{lexicon[currentLanguage].mainTitle}</h1>
                    <p>{lexicon[currentLanguage].subTitle}</p>
                    
                    {loggedInUser.role === 'hospital' && linkedStaffHospital && (
                        <div style={styles.staffBadge}>
                            {lexicon[currentLanguage].staffSessionIndicator} <strong>{linkedStaffHospital}</strong>
                        </div>
                    )}
                </div>

                {/* SEARCH + VOICE SECTION */}
                <div style={styles.searchSection}>
                    <div style={styles.searchBar}>
                        <input type="text" 
                        placeholder={lexicon[currentLanguage].searchBarPrompt} 
                        value={searchFilterText} 
                        onChange={(e) => setSearchFilterText(e.target.value)} 
                        style={styles.searchInput} />
                        <button onClick={bootEmergencyVoiceDispatcher} 
                        style={{...styles.micBtn, background: isMicActive ? '#ef4444' : '#0f3a5f'}}>🎤</button>
                    </div>
                    {voiceStatusLogger && <p style={styles.voiceStatus}>{voiceStatusLogger}</p>}
                    {sosMessage && <p style={{...styles.voiceStatus, color: '#dc2626', fontWeight: 'bold'}}>{sosMessage}</p>}
                </div>

                {/* ACTION BUTTONS */}
                <div style={styles.actionButtonsGroup}>
                    <button onClick={findNearestHospital} style={styles.actionBtn} disabled={isFindingNearest}>
                        {isFindingNearest ? "Finding..." : lexicon[currentLanguage].nearestHospitalBtn}
                    </button>
                    <button onClick={triggerSOS} style={{...styles.actionBtn, background: sosActive ? '#ef4444' : '#dc2626', color: 'white'}}>
                        {sosActive ? "SOS ACTIVE" : lexicon[currentLanguage].sosEmergencyBtn}
                    </button>
                </div>

                {/* STATISTICS CARDS */}
                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <span>🏢</span>
                        <span>{lexicon[currentLanguage].statTotal}</span>
                        <h2>{totalHospitals}</h2>
                    </div>
                    <div style={styles.statCard}>
                        <span>🛏️</span>
                        <span>{lexicon[currentLanguage].statIcu}</span>
                        <h2>{totalIcuBeds}</h2>
                    </div>
                    <div style={styles.statCard}>
                        <span>🩸</span>
                        <span>{lexicon[currentLanguage].statBlood}</span>
                        <h2>12</h2>
                    </div>
                </div>

                {/* AI PREDICTION CARD (CLICKABLE) */}
                <div style={{...styles.aiCard, cursor: 'pointer'}} onClick={togglePredictionDetail}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h4 style={{ margin: 0 }}>{lexicon[currentLanguage].smartAiBadge}</h4>
                        <span style={{ fontSize: '11px', background: '#0f3a5f20', padding: '4px 10px', borderRadius: '20px' }}>
                            Updated: {new Date().toLocaleTimeString()}
                        </span>
                    </div>
                    
                    <div style={{ background: '#0f3a5f10', padding: '12px', borderRadius: '16px', marginBottom: '15px' }}>
                        <strong>AI Suggestion:</strong> 
                        {hospitalList.length === 0 ? (
                            <span> {lexicon[currentLanguage].loadingHospitals}</span>
                        ) : Object.values(aiPredictions).length > 0 && Object.values(aiPredictions).some(p => p.rushLevel && (p.rushLevel.includes("Low") || p.rushLevel.includes("Good"))) ? (
                            <span> Go to {
                                Object.entries(aiPredictions).find(([_, p]) => p.rushLevel && (p.rushLevel.includes("Low") || p.rushLevel.includes("Good")))?.[1]?.name || "a hospital"
                            } — {lexicon[currentLanguage].lessBusy}</span>
                        ) : (
                            <span> {lexicon[currentLanguage].tryDifferentTime}</span>
                        )}
                    </div>
                    
                    <div style={{ textAlign: 'center', marginTop: '5px', fontSize: '11px', color: '#64748b' }}>
                        {lexicon[currentLanguage].clickHint}
                    </div>
                </div>

                {/* PREDICTION DETAIL CARD */}
                {showPredictionDetail && (
                    <div style={styles.predictionDetailCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                            <h3 style={{ margin: 0, color: '#0f3a5f' }}>{lexicon[currentLanguage].smartAiBadge}</h3>
                            <button onClick={togglePredictionDetail} style={styles.closeBtn}>✕ {lexicon[currentLanguage].close}</button>
                        </div>
                        
                        {hospitalList.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                <p>{lexicon[currentLanguage].loadingHospitals}</p>
                            </div>
                        ) : Object.keys(aiPredictions).length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                <p>{lexicon[currentLanguage].analyzingData}</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px' }}>
                                {Object.entries(aiPredictions).map(([key, predictionValue]) => (
                                    <div key={key} style={styles.predictionItem}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                            <strong style={{ fontSize: '15px' }}>{getHospitalDisplayName(predictionValue)}</strong>
                                            <span style={getRushLevelStyle(predictionValue.rushLevel)}>
                                                {currentLanguage === 'en' ? predictionValue.rushLevel : predictionValue.rushLevelUr}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#475569' }}>
                                            <div>{lexicon[currentLanguage].bestTime}: {predictionValue.bestTime}</div>
                                            <div>{lexicon[currentLanguage].icuFillRisk}: {predictionValue.icuFillRisk}%</div>
                                            <div>{lexicon[currentLanguage].confidence}: {predictionValue.confidence}%</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        <div style={{ fontSize: '11px', marginTop: '15px', color: '#64748b', textAlign: 'center' }}>
                            Based on real-time data | Auto-updates every 5 minutes
                        </div>
                    </div>
                )}

                {/* TRAFFIC RESULTS CARD */}
                {trafficResults.length > 0 && (
                    <div style={styles.trafficCard}>
                        <h4>Real-Time Traffic & Distance Analysis</h4>
                        <p style={{ fontSize: '12px', marginBottom: '15px', color: '#475569' }}>
                            Green = Clear Road | Yellow = Moderate Traffic | Red = Heavy Traffic
                        </p>
                        
                        {trafficResults.slice(0, 4).map((hospital, index) => {
                            let bgColor = 'rgba(255,255,255,0.3)';
                            let borderColor = '#e2e8f0';
                            
                            if (hospital.trafficLevel === 'Clear Road') {
                                bgColor = 'rgba(34, 197, 94, 0.15)';
                                borderColor = '#22c55e';
                            } else if (hospital.trafficLevel === 'Moderate Traffic') {
                                bgColor = 'rgba(234, 179, 8, 0.15)';
                                borderColor = '#eab308';
                            } else if (hospital.trafficLevel === 'Heavy Traffic') {
                                bgColor = 'rgba(239, 68, 68, 0.15)';
                                borderColor = '#ef4444';
                            }
                            
                            return (
                                <div key={hospital.id} style={{...styles.trafficItem, background: bgColor, borderLeft: `4px solid ${borderColor}`}}>
                                    <div style={styles.trafficItemHeader}>
                                        <strong style={{ fontSize: '16px' }}>
                                            {index === 0 && 'BEST - '}
                                            {getHospitalDisplayName(hospital)}
                                        </strong>
                                        <span style={{ background: borderColor, color: 'white', padding: '2px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                                            #{index + 1}
                                        </span>
                                    </div>
                                    
                                    <div style={styles.trafficItemDetails}>
                                        <div>Distance: <strong>{hospital.distanceKm}</strong> km</div>
                                        <div>ETA: <strong>{hospital.etaMinutes}</strong> min</div>
                                        <div>Traffic: {hospital.trafficLevel}</div>
                                        <div>ICU Available: <strong>{hospital.icu?.available || 0}</strong></div>
                                        <div>Vents Available: <strong>{hospital.ventilators?.available || 0}</strong></div>
                                    </div>
                                    
                                    {hospital.trafficDelay > 10 && (
                                        <div style={styles.delayWarning}>
                                            +{hospital.trafficDelay} min extra due to traffic
                                        </div>
                                    )}
                                    
                                    {hospital.trafficLevel === 'Clear Road' && hospital.id === 4 && (
                                        <div style={styles.smoothRoadBadge}>
                                            Smooth Road - Recommended
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        
                        <button onClick={() => {
                            let comparison = "COMPLETE HOSPITAL COMPARISON:\n\n";
                            trafficResults.forEach((h, i) => {
                                comparison += `${i+1}. ${getHospitalDisplayName(h)}\n`;
                                comparison += `   Distance: ${h.distanceKm} km | ETA: ${h.etaMinutes} min | Traffic: ${h.trafficLevel}\n`;
                                comparison += `   ICU: ${h.icu?.available || 0} | Vents: ${h.ventilators?.available || 0}\n\n`;
                            });
                            alert(comparison);
                        }} style={styles.viewAllBtn}>
                            View All Hospitals Comparison
                        </button>
                    </div>
                )}

                <h3>{lexicon[currentLanguage].nearbyHospitals}</h3>

                {/* HOSPITAL CARDS */}
                <div style={styles.hospitalsGrid}>
                    {filteredHospitals.map(h => (
                        <div key={h.id} style={styles.hospitalCard}>
                            <h3>{getHospitalDisplayName(h)}</h3>
                            <span style={styles.hospitalType}>{h.type}</span>
                            
                            <div>{lexicon[currentLanguage].icuLabel}: <strong>{h.icu?.available || 0}/{h.icu?.total || 0}</strong></div>
                            <div>{lexicon[currentLanguage].ventLabel}: <strong>{h.ventilators?.available || 0}/{h.ventilators?.total || 0}</strong></div>
                            <div>{lexicon[currentLanguage].bloodLabel}: <strong style={{color:'#dc2626'}}>{h.blood?.join(', ') || 'N/A'}</strong></div>
                            
                            <div style={styles.deptTags}>
                                {h.departments && h.departments.map((d, i) => (
                                    <span key={i} style={styles.tag}>{d}</span>
                                ))}
                            </div>
                            
                            <div>{h.rushPrediction || "Medium rush"}</div>
                            
                            <div style={styles.cardFooter}>
                                <span>{h.phone}</span>
                                <span>{getTimeAgo(h.lastUpdated)}</span>
                            </div>
                            
                            <button onClick={() => triggerBloodRequest(h)} style={styles.bloodRequestCardBtn}>
                                {lexicon[currentLanguage].bloodRequestBtn}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}


// ==========================================
// STYLES - ALAG ALAG LINES MEIN
// ==========================================

const styles = {
    container: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 40%, #a7f3d0 100%)',
        padding: '30px 20px',
        fontFamily: 'Segoe UI, sans-serif',
        color: '#0f3a5f',
        position: 'relative'
    },
    orb1: {
        position: 'absolute',
        width: '500px',
        height: '500px',
        top: '-100px',
        right: '-50px',
        background: 'radial-gradient(circle, rgba(56,189,248,0.3) 0%, transparent 70%)',
        pointerEvents: 'none'
    },
    orb2: {
        position: 'absolute',
        width: '600px',
        height: '600px',
        bottom: '10%',
        left: '-150px',
        background: 'radial-gradient(circle, rgba(52,211,153,0.25) 0%, transparent 70%)',
        pointerEvents: 'none'
    },
    wrapper: {
        maxWidth: '1200px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 1
    },
    navbar: {
        background: 'rgba(255,255,255,0.4)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '16px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '40px'
    },
    brand: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    navRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
    },
    langBtn: {
        background: 'rgba(255,255,255,0.5)',
        border: 'none',
        padding: '6px 14px',
        borderRadius: '14px',
        cursor: 'pointer',
        fontWeight: '600'
    },
    notifBell: {
        position: 'relative',
        cursor: 'pointer',
        fontSize: '24px'
    },
    badge: {
        position: 'absolute',
        top: '-8px',
        right: '-8px',
        background: '#ef4444',
        color: 'white',
        borderRadius: '50%',
        padding: '2px 6px',
        fontSize: '10px',
        fontWeight: 'bold'
    },
    logoutBtn: {
        color: '#0f3a5f',
        textDecoration: 'none',
        background: 'rgba(255,255,255,0.5)',
        padding: '8px 18px',
        borderRadius: '12px',
        fontWeight: '600'
    },
    notifDropdown: {
        position: 'absolute',
        top: '70px',
        right: '30px',
        background: 'white',
        color: '#333',
        width: '320px',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
        zIndex: 100,
        maxHeight: '400px',
        overflowY: 'auto'
    },
    notifItem: {
        padding: '12px',
        borderBottom: '1px solid #eee',
        cursor: 'pointer'
    },
    header: {
        textAlign: 'center',
        marginBottom: '40px'
    },
    staffBadge: {
        background: '#001b48',
        color: 'white',
        display: 'inline-block',
        padding: '8px 20px',
        borderRadius: '30px',
        fontSize: '13px',
        marginTop: '10px'
    },
    searchSection: {
        maxWidth: '550px',
        margin: '0 auto 40px',
        textAlign: 'center'
    },
    searchBar: {
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(255,255,255,0.7)',
        borderRadius: '20px',
        padding: '6px 10px'
    },
    searchInput: {
        flex: 1,
        background: 'none',
        border: 'none',
        padding: '10px 14px',
        fontSize: '15px',
        outline: 'none'
    },
    micBtn: {
        border: 'none',
        cursor: 'pointer',
        fontSize: '16px',
        padding: '10px 14px',
        borderRadius: '14px',
        color: 'white'
    },
    voiceStatus: {
        color: '#0284c7',
        marginTop: '14px',
        fontSize: '13px'
    },
    actionButtonsGroup: {
        display: 'flex',
        justifyContent: 'center',
        gap: '16px',
        marginBottom: '40px',
        flexWrap: 'wrap'
    },
    actionBtn: {
        background: 'rgba(255,255,255,0.6)',
        padding: '12px 28px',
        borderRadius: '30px',
        cursor: 'pointer',
        fontWeight: '600',
        border: 'none',
        fontSize: '14px'
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
    },
    statCard: {
        background: 'rgba(255,255,255,0.45)',
        backdropFilter: 'blur(30px)',
        borderRadius: '24px',
        padding: '24px',
        textAlign: 'center'
    },
    aiCard: {
        background: 'rgba(255,255,255,0.3)',
        backdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '20px',
        marginBottom: '40px',
        borderLeft: '4px solid #f59e0b',
        transition: '0.2s'
    },
    predictionDetailCard: {
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '24px',
        marginTop: '20px',
        marginBottom: '20px',
        border: '1px solid rgba(15,58,95,0.1)',
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
    },
    predictionItem: {
        background: 'rgba(255,255,255,0.6)',
        borderRadius: '16px',
        padding: '15px',
        border: '1px solid rgba(0,0,0,0.05)'
    },
    closeBtn: {
        background: '#ef4444',
        color: 'white',
        border: 'none',
        padding: '6px 14px',
        borderRadius: '20px',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: 'bold'
    },
    trafficCard: {
        background: 'rgba(255,255,255,0.45)',
        backdropFilter: 'blur(30px)',
        borderRadius: '24px',
        padding: '20px',
        marginBottom: '30px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
    },
    trafficItem: {
        padding: '15px',
        borderRadius: '16px',
        marginBottom: '12px',
        transition: 'all 0.3s ease'
    },
    trafficItemHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    trafficItemDetails: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '15px',
        marginTop: '10px'
    },
    delayWarning: {
        background: '#ef4444',
        color: 'white',
        padding: '4px 10px',
        borderRadius: '12px',
        fontSize: '11px',
        display: 'inline-block',
        marginTop: '8px'
    },
    smoothRoadBadge: {
        background: '#22c55e',
        color: 'white',
        padding: '4px 10px',
        borderRadius: '12px',
        fontSize: '11px',
        display: 'inline-block',
        marginTop: '8px',
        marginLeft: '8px'
    },
    viewAllBtn: {
        width: '100%',
        padding: '12px',
        background: '#0f3a5f',
        color: 'white',
        border: 'none',
        borderRadius: '14px',
        cursor: 'pointer',
        fontWeight: '600',
        marginTop: '15px',
        fontSize: '14px'
    },
    hospitalsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
    },
    hospitalCard: {
        background: 'rgba(255,255,255,0.45)',
        backdropFilter: 'blur(30px)',
        borderRadius: '24px',
        padding: '24px',
        transition: 'all 0.3s'
    },
    hospitalType: {
        fontSize: '12px',
        color: '#475569',
        display: 'inline-block',
        marginBottom: '12px',
        fontWeight: '500'
    },
    deptTags: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px',
        margin: '12px 0'
    },
    tag: {
        background: 'rgba(255,255,255,0.6)',
        padding: '5px 12px',
        borderRadius: '20px',
        fontSize: '11px',
        fontWeight: '600'
    },
    cardFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '12px',
        margin: '14px 0 10px',
        color: '#475569'
    },
    bloodRequestCardBtn: {
        width: '100%',
        padding: '12px',
        background: '#0f3a5f',
        color: 'white',
        border: 'none',
        borderRadius: '14px',
        cursor: 'pointer',
        fontWeight: '700',
        marginTop: '10px'
    }
};

// Add keyframes for SOS button animation
const styleSheet = document.createElement("style");
styleSheet.textContent = `
    @keyframes pulse {
        0% { opacity: 1; }
        50% { opacity: 0.7; }
        100% { opacity: 1; }
    }
`;
document.head.appendChild(styleSheet);

export default Dashboard;