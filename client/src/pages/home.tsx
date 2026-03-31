import { useState, useEffect, useRef, useCallback } from 'react';
import { FrequencyVisualizer } from '@/components/frequency-visualizer';
import { DialogueBox } from '@/components/dialogue-box';
import { Scanlines } from '@/components/scanlines';
import { AudioPlayer } from '@/components/audio-player';
import { ConnectPortrait } from '@/components/connect-portrait';
import { ResultsCarousel, AnalysisData } from '@/components/results-carousel';
import { motion, AnimatePresence } from 'framer-motion';
import { useSoundEffects } from '@/hooks/useSoundEffects';
// @ts-ignore
import silencedPistolSound from '@assets/Silenced_Pistol_Sound_Effect_1765146563034.mp3';

interface BulletHole {
  id: number;
  x: number;
  y: number;
}

export default function Home() {
  const [dialogue, setDialogue] = useState("SScammers are buying inactive accounts and fake engagement to bypass filters. Enter an X handle to scan for 'Zombie' activity.");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<'idle' | 'scanning' | 'safe' | 'caution' | 'danger'>('idle');
  const [targetHandle, setTargetHandle] = useState('');
  const [targetImage, setTargetImage] = useState('https://i.pinimg.com/736x/87/1c/88/871c881023c52a5c53147f1c1f516541.jpg');
  const [targetName, setTargetName] = useState('UNKNOWN');
  
  // User (Left Side) State
  const [userImage, setUserImage] = useState('https://upload.wikimedia.org/wikipedia/en/8/83/Solid_Snake_MGS2_artwork.png');
  const [userName, setUserName] = useState('YOU');
  const [isConnected, setIsConnected] = useState(false);
  
  const [inputValue, setInputValue] = useState('');
  const [snakeOpacity, setSnakeOpacity] = useState(0.3);
  
  // Analysis scores
  const [dormancyScore, setDormancyScore] = useState(0);
  const [activitySpikeScore, setActivitySpikeScore] = useState(0);
  const [fakeEngagementScore, setFakeEngagementScore] = useState(0);
  const [fakeEngagementVerdict, setFakeEngagementVerdict] = useState('UNKNOWN');
  const [aiAuthorshipScore, setAiAuthorshipScore] = useState(0);
  const [aiAuthorshipVerdict, setAiAuthorshipVerdict] = useState('UNKNOWN');
  const [frequency, setFrequency] = useState('140.85');
  
  // Full analysis data for carousel
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const frequencyIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [bulletHoles, setBulletHoles] = useState<BulletHole[]>([]);
  const bulletIdRef = useRef(0);
  
  const { play: playSound } = useSoundEffects();
  const audioPoolRef = useRef<HTMLAudioElement[]>([]);
  const audioIndexRef = useRef(0);
  const [gunSoundEnabled, setGunSoundEnabled] = useState(true);
  const audioLoadedRef = useRef(false);

  // Pre-load audio pool immediately on mount for zero-latency playback
  useEffect(() => {
    if (audioLoadedRef.current) return;
    audioLoadedRef.current = true;
    
    const poolSize = 10;
    const pool: HTMLAudioElement[] = [];
    
    for (let i = 0; i < poolSize; i++) {
      const audio = new Audio();
      audio.src = silencedPistolSound;
      audio.volume = 0.8;
      audio.preload = 'auto';
      audio.load();
      pool.push(audio);
    }
    
    audioPoolRef.current = pool;
  }, []);

  const playGunSound = useCallback(() => {
    if (!gunSoundEnabled) return;
    
    const pool = audioPoolRef.current;
    if (pool.length === 0) return;
    
    const audio = pool[audioIndexRef.current];
    audio.currentTime = 0;
    audio.play().catch(() => {});
    audioIndexRef.current = (audioIndexRef.current + 1) % pool.length;
  }, [gunSoundEnabled]);

  const handleGlobalClick = useCallback((e: React.MouseEvent) => {
    playGunSound();
    
    const newHole: BulletHole = {
      id: bulletIdRef.current++,
      x: e.clientX,
      y: e.clientY,
    };
    
    setBulletHoles(prev => [...prev, newHole]);
    
    setTimeout(() => {
      setBulletHoles(prev => prev.filter(h => h.id !== newHole.id));
    }, 3000);
  }, [playGunSound]);
  
  // Animate frequency when scanning
  useEffect(() => {
    if (isScanning) {
      frequencyIntervalRef.current = setInterval(() => {
        const randomFreq = (100 + Math.random() * 50).toFixed(2);
        setFrequency(randomFreq);
        playSound('scan_pulse');
      }, 150);
    } else {
      if (frequencyIntervalRef.current) {
        clearInterval(frequencyIntervalRef.current);
        frequencyIntervalRef.current = null;
      }
      // Set final frequency based on result
      if (scanResult === 'safe' || scanResult === 'caution' || scanResult === 'danger') {
        setFrequency((140 + Math.random() * 5).toFixed(2));
      } else {
        setFrequency('140.85');
      }
    }
    
    return () => {
      if (frequencyIntervalRef.current) {
        clearInterval(frequencyIntervalRef.current);
      }
    };
  }, [isScanning, scanResult]);

  const handleConnect = () => {
    playSound('click');
    playSound('mystery');
    setDialogue("CConnecting... [SUCCESS]. \nAuthenticated as @SNAKE_EATER.");
    setSnakeOpacity(1);
    setIsConnected(true);
    setUserName('@SNAKE_EATER');
  };

  const handleClear = () => {
    playSound('click');
    setScanResult('idle');
    setInputValue('');
    setTargetHandle('');
    setTargetName('UNKNOWN');
    setTargetImage('https://i.pinimg.com/736x/87/1c/88/871c881023c52a5c53147f1c1f516541.jpg');
    setDormancyScore(0);
    setActivitySpikeScore(0);
    setFakeEngagementScore(0);
    setFakeEngagementVerdict('UNKNOWN');
    setAiAuthorshipScore(0);
    setAiAuthorshipVerdict('UNKNOWN');
    setAnalysisData(null);
    setDialogue("SScammers are buying inactive accounts and fake engagement to bypass filters. Enter an X handle to scan for 'Zombie' activity.");
  };

  const handleScan = async () => {
    if (!inputValue) return;
    
    playSound('scan_start');
    
    const cleanHandle = inputValue.replace('@', '');
    setTargetHandle(inputValue);
    setTargetName(inputValue.toUpperCase());
    setTargetImage(`https://unavatar.io/twitter/${cleanHandle}`);
    
    setScanResult('scanning');
    setIsScanning(true);
    setDialogue(`IInterfacing with Mr.X... Analyzing ${inputValue} for dormant patterns...`);

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: inputValue }),
      });

      const result = await response.json();

      if (result.success && result.data) {
        const { isZombie, dormancyScore: dScore, activitySpikeScore: aScore, profileIntel, fakeEngagement, accuracyVerification, scanDate, grokAnalysis } = result.data;
        
        // Update scores
        setDormancyScore(dScore);
        setActivitySpikeScore(aScore);
        
        // Update fake engagement scores
        const feData = fakeEngagement || {};
        setFakeEngagementScore(feData.score || 0);
        setFakeEngagementVerdict(feData.verdict || 'UNKNOWN');
        
        // Update AI authorship scores
        const aiData = result.data.aiAuthorship || {};
        setAiAuthorshipScore(aiData.score || 0);
        setAiAuthorshipVerdict(aiData.verdict || 'UNKNOWN');
        
        // Determine result based on scores - danger if zombie, caution if moderate scores, safe if clean
        const avgScore = (dScore + aScore + (feData.score || 0)) / 3;
        let resultType: 'safe' | 'caution' | 'danger';
        
        if (isZombie || avgScore > 60) {
          resultType = 'danger';
        } else if (avgScore > 35 || dScore > 50 || aScore > 50 || (feData.score || 0) > 50) {
          resultType = 'caution';
        } else {
          resultType = 'safe';
        }
        
        setScanResult(resultType);
        setIsScanning(false);
        
        // Store full analysis data for carousel
        setAnalysisData({
          targetHandle: inputValue,
          targetImage: `https://unavatar.io/twitter/${inputValue.replace('@', '')}`,
          scanResult: resultType,
          dormancyScore: dScore,
          activitySpikeScore: aScore,
          fakeEngagementScore: feData.score || 0,
          fakeEngagementVerdict: feData.verdict || 'UNKNOWN',
          aiAuthorshipScore: aiData.score || 0,
          aiAuthorshipVerdict: aiData.verdict || 'UNKNOWN',
          profileIntel: profileIntel || {},
          fakeEngagement: fakeEngagement || {},
          aiAuthorship: aiData,
          grokAnalysis: grokAnalysis || {},
          scanDate: scanDate || new Date().toLocaleString(),
        });
        
        // Play result sound based on type
        if (resultType === 'danger') {
          playSound('danger');
        } else if (resultType === 'caution') {
          playSound('caution');
        } else {
          playSound('safe');
        }
        playSound('scan_complete');
        
        // Build clean, readable profile intel display
        const intel = profileIntel || {};
        const conf = intel.confidence || 0;
        
        const statusLine = resultType === 'danger'
          ? `[!] ZOMBIE ALERT: ${inputValue}` 
          : resultType === 'caution'
          ? `[?] CAUTION: ${inputValue} - MODERATE RISK`
          : `[[OK] ${inputValue} - CLEAN`;

        // Build previous handles list
        const prevHandles = intel.previousHandles || [];
        const prevNames = intel.previousNames || [];
        const handleCount = intel.handleChangeCount || 0;
        const nameCount = intel.nameChangeCount || 0;
        
        const handleHistory = `Coming Soon for Premium Users`;
        const nameHistory = ``;

        // Build fake engagement section
        const fe = fakeEngagement || {};
        const feScore = fe.score || 0;
        const feVerdict = fe.verdict || 'UNKNOWN';
        const feSignals = fe.signals || [];
        const fePaidIndicators = fe.paidReplyIndicators || [];
        const fePattern = fe.engagementPattern || 'Unable to determine';
        
        const fakeEngagementSection = [
          `--- FAKE ENGAGEMENT ---`,
          `SCORE: ${feScore}/100 [${feVerdict}]`,
          `PATTERN: ${fePattern}`,
          feSignals.length > 0 ? `SIGNALS: ${feSignals.slice(0, 3).join('; ')}` : `SIGNALS: None detected`,
          fePaidIndicators.length > 0 ? `PAID REPLY: ${fePaidIndicators.slice(0, 2).join('; ')}` : `PAID REPLY: No indicators`,
        ].join('\n');

        // Build AI authorship section
        const ai = aiData;
        const aiScore = ai.score || 0;
        const aiVerdict = ai.verdict || 'UNKNOWN';
        const aiSignals = ai.signals || [];
        const aiProfile = ai.languageProfile || 'Unable to analyze';
        const aiCadence = ai.postingCadence || 'Unable to analyze';
        
        const aiAuthorshipSection = [
          `--- AI AUTHORSHIP ---`,
          `SCORE: ${aiScore}/100 [${aiVerdict}]`,
          `LANGUAGE: ${aiProfile}`,
          `CADENCE: ${aiCadence}`,
          aiSignals.length > 0 ? `AI SIGNS: ${aiSignals.slice(0, 3).join('; ')}` : `AI SIGNS: None detected`,
        ].join('\n');

        const profileData = [
          ``,
          `SCAN DATE: ${scanDate || new Date().toLocaleString()}`,
          ``,
          `NAME: ${intel.displayName || 'Unknown'}`,
          `JOINED: ${intel.accountAge || 'Unknown'}`,
          `LOCATION: ${intel.location || 'Not listed'}`,
          ``,
          `FOLLOWERS: ${intel.followerCount || '?'}`,
          `FOLLOWING: ${intel.followingCount || '?'}`,
          `LAST ACTIVE: ${intel.lastActive || 'Unknown'}`,
          ``,
          `BIO: ${intel.bio || 'None'}`,
          ``,
          `--- USERNAME HISTORY ---`,
          handleHistory,
          nameHistory,
          ``,
          fakeEngagementSection,
          ``,
          aiAuthorshipSection,
          ``,
          `--- GROK AI ASSESSMENT ---`,
          `RISK LEVEL: ${grokAnalysis?.riskLevel || 'UNKNOWN'}`,
          `ACCOUNT TYPE: ${grokAnalysis?.accountType || 'Unknown'}`,
          `RECOMMENDATION: ${grokAnalysis?.recommendation || 'PROCEED WITH CAUTION'}`,
          ``,
          `VERDICT: ${grokAnalysis?.finalVerdict || 'Analysis incomplete.'}`,
          ``,
          `BEHAVIOR: ${grokAnalysis?.behaviorSummary || 'Unable to determine.'}`,
          ``,
          `THREAT: ${grokAnalysis?.threatAssessment || 'None detected'}`,
          ``,
          grokAnalysis?.redFlags?.length > 0 ? `RED FLAGS:\n${grokAnalysis.redFlags.map((f: string) => `  - ${f}`).join('\n')}` : `RED FLAGS: None detected`,
          ``,
          grokAnalysis?.greenFlags?.length > 0 ? `GREEN FLAGS:\n${grokAnalysis.greenFlags.map((f: string) => `  + ${f}`).join('\n')}` : `GREEN FLAGS: None detected`,
          ``,
          `CONFIDENCE: ${conf}%`,
          `SOURCE: ${intel.sources || 'AI Analysis'}`,
        ].join('\n');
        
        setDialogue(`${statusLine}${profileData}`);
      } else {
        throw new Error(result.error || 'Analysis failed');
      }
    } catch (error) {
      console.error('Scan error:', error);
      setScanResult('idle');
      setIsScanning(false);
      setDialogue(`ERROR: Unable to complete scan. Network connection or analysis service may be unavailable. Please try again.`);
    }
  };

  return (
    <div 
      className="relative w-full min-h-screen bg-black text-mgs-green font-mono overflow-x-hidden overflow-y-auto flex items-center justify-center p-1 sm:p-4"
      onClick={handleGlobalClick}
    >
      <Scanlines />
      <AudioPlayer />
      
      {/* Gun Sound Toggle */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setGunSoundEnabled(!gunSoundEnabled);
        }}
        className={`fixed bottom-2 sm:bottom-4 left-2 sm:left-4 z-50 flex items-center gap-1 sm:gap-2 bg-black/90 border px-1.5 sm:px-3 py-1 sm:py-2 text-[8px] sm:text-[10px] backdrop-blur-sm transition-all ${
          gunSoundEnabled 
            ? 'border-mgs-green text-mgs-green shadow-[0_0_15px_rgba(37,226,205,0.2)]' 
            : 'border-mgs-dim text-mgs-dim'
        }`}
        data-testid="button-gun-sound-toggle"
      >
        <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${gunSoundEnabled ? 'bg-mgs-green animate-pulse' : 'bg-mgs-dim'}`} />
        <span>SFX {gunSoundEnabled ? 'ON' : 'OFF'}</span>
      </button>
      
      {bulletHoles.map(hole => (
        <div
          key={hole.id}
          className="fixed pointer-events-none z-[9999]"
          style={{ left: hole.x - 18, top: hole.y - 18 }}
        >
          <svg width="36" height="36" viewBox="0 0 48 48" className="animate-pulse drop-shadow-[0_0_6px_rgba(37,226,205,0.5)]">
            {/* Main bullet hole - dark center */}
            <circle cx="24" cy="24" r="7" fill="#020502" stroke="#25e2cd" strokeWidth="2" />
            {/* Inner ring glow */}
            <circle cx="24" cy="24" r="11" fill="none" stroke="#25e2cd" strokeWidth="1" opacity="0.8" />
            {/* Outer damage ring */}
            <circle cx="24" cy="24" r="16" fill="none" stroke="#25e2cd" strokeWidth="0.6" opacity="0.5" strokeDasharray="4 2" />
            
            {/* Cracks radiating outward */}
            <path d="M24 8 L24 2 L27 6 L24 8" stroke="#25e2cd" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M24 40 L24 46 L21 42 L24 40" stroke="#25e2cd" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M8 24 L2 24 L6 21 L8 24" stroke="#25e2cd" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M40 24 L46 24 L42 27 L40 24" stroke="#25e2cd" strokeWidth="1" fill="none" opacity="0.8" />
            
            {/* Diagonal cracks */}
            <path d="M34 14 L40 8 L38 12 L42 10" stroke="#25e2cd" strokeWidth="0.8" fill="none" opacity="0.7" />
            <path d="M14 34 L8 40 L12 38 L10 42" stroke="#25e2cd" strokeWidth="0.8" fill="none" opacity="0.7" />
            <path d="M34 34 L40 40 L38 36" stroke="#25e2cd" strokeWidth="0.8" fill="none" opacity="0.7" />
            <path d="M14 14 L8 8 L12 10" stroke="#25e2cd" strokeWidth="0.8" fill="none" opacity="0.7" />
            
            {/* Small fracture lines */}
            <line x1="18" y1="10" x2="14" y2="4" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            <line x1="30" y1="10" x2="36" y2="5" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            <line x1="10" y1="18" x2="4" y2="15" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            <line x1="38" y1="18" x2="44" y2="14" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            <line x1="10" y1="30" x2="3" y2="34" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            <line x1="38" y1="30" x2="45" y2="33" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            <line x1="18" y1="38" x2="15" y2="45" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            <line x1="30" y1="38" x2="35" y2="44" stroke="#25e2cd" strokeWidth="0.7" opacity="0.6" />
            
            {/* Impact debris dots */}
            <circle cx="6" cy="20" r="1.5" fill="#25e2cd" opacity="0.5" />
            <circle cx="42" cy="28" r="1.5" fill="#25e2cd" opacity="0.5" />
            <circle cx="20" cy="6" r="1.2" fill="#25e2cd" opacity="0.4" />
            <circle cx="28" cy="42" r="1.2" fill="#25e2cd" opacity="0.4" />
          </svg>
          <div 
            className="absolute inset-0 rounded-full animate-ping"
            style={{ 
              background: 'radial-gradient(circle, rgba(37,226,205,0.4) 0%, transparent 60%)',
              animationDuration: '0.4s',
              animationIterationCount: '2'
            }}
          />
        </div>
      ))}
      
      {/* Main Codec Container */}
      <div className="w-[98%] sm:w-full max-w-[900px] border-2 border-mgs-dim bg-mgs-bg shadow-[0_0_30px_rgba(19,88,80,0.5)] flex flex-col relative z-10 cyber-container mt-12 mb-16 sm:my-4">
        
        {/* Top Badges */}
        <div className="absolute -top-8 sm:-top-9 left-0 right-0 flex justify-between items-center px-1">
          {/* Security Badge */}
          <div className="bg-black border border-mgs-green text-mgs-green px-2 sm:px-3 py-1.5 sm:py-2 text-[9px] sm:text-[10px] flex items-center gap-1.5 sm:gap-2 cyber-hover min-h-[28px]">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-mgs-green rounded-full" />
            <span>SECURE</span>
          </div>

          {/* Connect/Disconnect Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {!isConnected ? (
              <button 
                onClick={handleConnect}
                onMouseEnter={() => playSound('hover')}
                data-testid="button-connect"
                className="bg-black border border-mgs-green text-mgs-green px-2.5 sm:px-4 py-1.5 sm:py-2 text-[9px] sm:text-xs flex items-center gap-1.5 sm:gap-2 hover:bg-mgs-green hover:text-black transition-all duration-150 active:scale-95 hover:shadow-[0_0_15px_rgba(37,226,205,0.5)] min-h-[32px] sm:min-h-0"
              >
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-mgs-green rounded-full animate-pulse" />
                CONNECT
              </button>
            ) : (
              <>
                <div className="bg-black border border-mgs-green text-mgs-green px-2.5 sm:px-4 py-1.5 sm:py-2 text-[9px] sm:text-xs flex items-center gap-1.5 sm:gap-2 min-h-[32px] sm:min-h-0">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-mgs-green rounded-full animate-pulse" />
                  LINKED
                </div>
                <button 
                  onClick={() => {
                    playSound('click');
                    setIsConnected(false);
                    setSnakeOpacity(0.3);
                    setUserName('YOU');
                    setDialogue("Disconnected from secure channel.\nConnection terminated.");
                    setScanResult('idle');
                  }}
                  onMouseEnter={() => playSound('hover')}
                  data-testid="button-disconnect"
                  className="bg-black border border-red-500 text-red-500 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[9px] sm:text-xs flex items-center gap-1.5 sm:gap-2 hover:bg-red-500 hover:text-black transition-all duration-150 active:scale-95 hover:shadow-[0_0_15px_rgba(239,68,68,0.5)] min-h-[32px] sm:min-h-0"
                >
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full" />
                  DISCONNECT
                </button>
              </>
            )}
          </div>
        </div>

        {/* Top Header: Frequency */}
        <div className="h-[40px] sm:h-[60px] border-b-2 border-mgs-dim flex items-center justify-center gap-2 sm:gap-5 text-base sm:text-2xl tracking-widest bg-[#051105]">
          <span className="cyber-hover text-xs sm:text-base">PTT</span>
          <FrequencyVisualizer />
          <span className={`cyber-hover text-sm sm:text-2xl ${
            isScanning ? 'text-yellow-400 animate-pulse' : 
            scanResult === 'danger' ? 'text-red-500 animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.8)]' :
            scanResult === 'caution' ? 'text-yellow-400 animate-pulse shadow-[0_0_20px_rgba(234,179,8,0.8)]' :
            scanResult === 'safe' ? 'text-mgs-green shadow-[0_0_20px_rgba(37,226,205,0.8)]' :
            'glitch-intense'
          }`}>{frequency}</span>
        </div>

        {/* Mobile Portraits Row - Only show on mobile */}
        <div className="flex sm:hidden h-[90px] border-b border-mgs-dim">
          {/* Left Portrait (User) */}
          <div className="w-[30%] bg-[#051105] border-r border-mgs-dim relative overflow-hidden">
            {isConnected ? (
              <ConnectPortrait 
                isScanning={isScanning} 
                isConnected={isConnected}
                scanResult={scanResult}
              />
            ) : (
              <img 
                src={userImage}
                alt="User" 
                className="w-full h-full object-cover mix-blend-screen sepia hue-rotate-90 saturate-[3] contrast-125"
                style={{ opacity: snakeOpacity }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://upload.wikimedia.org/wikipedia/en/8/83/Solid_Snake_MGS2_artwork.png";
                }}
              />
            )}
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[8px] bg-black/90 border border-mgs-dim px-1.5 py-0.5 truncate max-w-[95%] z-10">
              {userName}
            </span>
          </div>
          
          {/* Center Status */}
          <div className="w-[40%] bg-[#0a140a] flex flex-col items-center justify-center gap-1">
            <div className={`text-[10px] font-bold px-3 py-1.5 border-2 ${
              scanResult === 'danger' ? 'border-mgs-alert text-mgs-alert shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 
              scanResult === 'caution' ? 'border-yellow-500 text-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' :
              scanResult === 'safe' ? 'border-mgs-green text-mgs-green shadow-[0_0_10px_rgba(37,226,205,0.5)]' : 'border-mgs-dim text-mgs-dim'
            }`}>
              {scanResult === 'danger' ? 'ZOMBIE' : scanResult === 'caution' ? 'CAUTION' : scanResult === 'safe' ? 'SAFE' : 'READY'}
            </div>
            <span className="text-[7px] text-mgs-dim">STATUS</span>
          </div>
          
          {/* Right Portrait (Target) */}
          <div className="w-[30%] bg-[#051105] border-l border-mgs-dim relative overflow-hidden">
            <img 
              src={targetImage}
              alt={targetName}
              className="w-full h-full object-cover mix-blend-screen sepia hue-rotate-90 saturate-[3] opacity-80"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://i.pinimg.com/736x/87/1c/88/871c881023c52a5c53147f1c1f516541.jpg";
              }}
            />
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[8px] bg-black/90 border border-mgs-dim px-1.5 py-0.5 truncate max-w-[95%] z-10">
              {targetName}
            </span>
          </div>
        </div>

        {/* Middle Grid: Portraits & Data */}
        <div className="grid grid-cols-1 sm:grid-cols-[100px_1fr_100px] md:grid-cols-[200px_1fr_200px] min-h-[200px] sm:min-h-[300px] border-b-2 border-mgs-dim">
          
          {/* Left Portrait (User/Snake) - Desktop only */}
          <div className="hidden sm:block bg-[#051105] border-r border-mgs-dim border-l border-mgs-dim relative overflow-hidden group">
            {isConnected ? (
              <ConnectPortrait 
                isScanning={isScanning} 
                isConnected={isConnected}
                scanResult={scanResult}
              />
            ) : (
              <img 
                src={userImage}
                alt="User" 
                className="w-full h-full object-cover mix-blend-screen sepia hue-rotate-90 saturate-[3] contrast-125 transition-opacity duration-1000"
                style={{ opacity: snakeOpacity }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://upload.wikimedia.org/wikipedia/en/8/83/Solid_Snake_MGS2_artwork.png";
                }}
              />
            )}
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] md:text-xs bg-black border border-mgs-dim px-1.5 md:px-2 py-0.5 truncate max-w-[90%] cyber-hover z-10">
              {userName}
            </span>
          </div>

          {/* Center Data Screen */}
          <div className="p-2 sm:p-5 text-center overflow-y-auto overflow-x-hidden sm:border-x border-mgs-dim bg-[#0a140a] relative z-10 isolation-isolate">
            <h3 className="border-b border-mgs-dim pb-1 sm:pb-2 mb-2 sm:mb-4 text-sm sm:text-lg tracking-wider glitch-intense cyber-hover">TARGET ANALYSIS</h3>

            <AnimatePresence mode='wait'>
              {scanResult === 'idle' && (
                <motion.div 
                  key="idle"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-24 sm:h-40 text-mgs-dim text-xs sm:text-base"
                >
                  <p className="animate-pulse">SYSTEM ONLINE.</p>
                  <p>AWAITING USER INPUT.</p>
                </motion.div>
              )}

              {scanResult === 'scanning' && (
                <motion.div 
                  key="scanning"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-24 sm:h-40 gap-1 sm:gap-2 text-xs sm:text-base"
                >
                  <p>ACCESSING X NODE...</p>
                  <p>DECRYPTING HISTORY...</p>
                  <div className="w-full max-w-[150px] sm:max-w-[200px] h-1.5 sm:h-2 border border-mgs-green p-[1px]">
                    <motion.div 
                      className="h-full bg-mgs-green"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 2.5, ease: "easeInOut" }}
                    />
                  </div>
                </motion.div>
              )}

              {(scanResult === 'safe' || scanResult === 'caution' || scanResult === 'danger') && analysisData && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="text-left w-full relative z-10 isolation-isolate"
                >
                  <ResultsCarousel 
                    data={analysisData}
                    onClear={handleClear}
                    onNewScan={() => {
                      playSound('click');
                      setInputValue('');
                      setScanResult('idle');
                      setAnalysisData(null);
                      setDialogue("Enter a new X handle to scan for 'Zombie' activity.");
                    }}
                    playSound={playSound}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Portrait (Target/Otacon) - Desktop only */}
          <div className="hidden sm:block bg-[#051105] border-r border-mgs-dim border-l border-mgs-dim relative overflow-hidden">
            <img 
              src={targetImage}
              alt={targetName}
              className="w-full h-full object-cover mix-blend-screen sepia hue-rotate-90 saturate-[3] opacity-80"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://i.pinimg.com/736x/87/1c/88/871c881023c52a5c53147f1c1f516541.jpg";
              }}
            />
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] md:text-xs bg-black border border-mgs-dim px-1.5 md:px-2 py-0.5 truncate max-w-[90%] cyber-hover z-10">
              {targetName}
            </span>
          </div>
        </div>

        {/* Bottom Section: Dialogue & Input */}
        <div className="p-3 sm:p-5 bg-[#001400] min-h-[160px] sm:min-h-[180px] flex flex-col justify-between relative z-30 border-t-2 border-mgs-dim">
          <div className="mb-2 sm:mb-2">
            <span className="text-[10px] sm:text-xs tracking-[0.15em] sm:tracking-[0.3em] text-mgs-dim glitch-intense cyber-hover cursor-default inline-block">
              TRANSMISSIONS
            </span>
          </div>
          <div className="text-[13px] sm:text-base flex-1 overflow-y-auto max-h-[80px] sm:max-h-[120px] pr-1 scrollbar-thin scrollbar-thumb-mgs-green scrollbar-track-transparent">
            <DialogueBox text={dialogue} key={dialogue} />
          </div>

          <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-4">
            <input 
              type="text" 
              placeholder="@username"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              data-testid="input-username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              className="flex-grow bg-transparent border-2 border-mgs-green text-mgs-green px-4 py-3 sm:p-3 text-base font-mono placeholder:text-mgs-dim focus:outline-none focus:bg-mgs-green/10 transition-colors rounded-none h-[52px] sm:h-auto sm:min-h-[48px]"
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
            />
            <button 
              onClick={handleScan}
              onMouseEnter={() => playSound('hover')}
              disabled={isScanning}
              data-testid="button-scan"
              className="bg-mgs-green text-black font-bold px-6 sm:px-6 py-3 text-base hover:bg-white transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 hover:shadow-[0_0_20px_rgba(37,226,205,0.7)] min-w-[100px] sm:min-w-[100px] h-[52px] sm:h-auto sm:min-h-[48px]"
            >
              {isScanning ? 'SCANNING...' : 'SCAN'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
