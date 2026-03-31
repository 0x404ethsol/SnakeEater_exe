import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, AlertTriangle, Shield, Brain, MessageSquare, TrendingUp, User, X, ZoomIn } from 'lucide-react';

type SoundType = 'click' | 'hover' | 'scan_start' | 'scan_pulse' | 'scan_complete' | 'danger' | 'safe' | 'caution' | 'typing' | 'mystery' | 'alert' | 'silencer';

export interface AnalysisData {
  targetHandle: string;
  targetImage: string;
  scanResult: 'safe' | 'caution' | 'danger';
  dormancyScore: number;
  activitySpikeScore: number;
  fakeEngagementScore: number;
  fakeEngagementVerdict: string;
  aiAuthorshipScore: number;
  aiAuthorshipVerdict: string;
  profileIntel?: {
    displayName?: string;
    bio?: string;
    accountAge?: string;
    location?: string;
    followerCount?: string;
    followingCount?: string;
    lastActive?: string;
    confidence?: number;
  };
  fakeEngagement?: {
    score?: number;
    verdict?: string;
    signals?: string[];
    paidReplyIndicators?: string[];
    engagementPattern?: string;
  };
  aiAuthorship?: {
    score?: number;
    verdict?: string;
    signals?: string[];
    languageProfile?: string;
    postingCadence?: string;
  };
  grokAnalysis?: {
    riskLevel?: string;
    accountType?: string;
    recommendation?: string;
    finalVerdict?: string;
    behaviorSummary?: string;
    threatAssessment?: string;
    redFlags?: string[];
    greenFlags?: string[];
  };
  scanDate?: string;
}

interface ResultsCarouselProps {
  data: AnalysisData;
  onClear: () => void;
  onNewScan: () => void;
  playSound: (sound: SoundType) => void;
}

export function ResultsCarousel({ data, onClear, onNewScan, playSound }: ResultsCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: false,
    dragFree: false,
    containScroll: 'keepSnaps',
    skipSnaps: false,
    align: 'center',
    dragThreshold: 3,
    duration: 18,
    inViewThreshold: 0.7
  });
  
  const handleContainerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia('(max-width: 640px)').matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const handleCardTap = (index: number) => {
    if (isMobile) {
      playSound('click');
      setExpandedCard(index);
    }
  };
  
  const closeExpandedCard = () => {
    playSound('click');
    setExpandedCard(null);
  };

  const scrollPrev = useCallback(() => {
    if (emblaApi) {
      playSound('hover');
      emblaApi.scrollPrev();
    }
  }, [emblaApi, playSound]);

  const scrollNext = useCallback(() => {
    if (emblaApi) {
      playSound('hover');
      emblaApi.scrollNext();
    }
  }, [emblaApi, playSound]);

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) {
      playSound('click');
      emblaApi.scrollTo(index);
    }
  }, [emblaApi, playSound]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  const getStatusColor = () => {
    switch (data.scanResult) {
      case 'danger': return 'text-red-500 border-red-500';
      case 'caution': return 'text-yellow-500 border-yellow-500';
      default: return 'text-mgs-green border-mgs-green';
    }
  };

  const getStatusBg = () => {
    switch (data.scanResult) {
      case 'danger': return 'bg-red-500/10';
      case 'caution': return 'bg-yellow-500/10';
      default: return 'bg-mgs-green/10';
    }
  };

  const cardLabels = ['OVERVIEW', 'ACTIVITY', 'ENGAGEMENT', 'AI CHECK', 'VERDICT'];

  return (
    <div className="w-full relative z-20" onClick={handleContainerClick}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1">
          <button
            onClick={scrollPrev}
            className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center border border-mgs-dim text-mgs-dim hover:border-mgs-green hover:text-mgs-green transition-all active:scale-95"
            data-testid="button-carousel-prev"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-[10px] text-mgs-dim font-mono px-1">
            {selectedIndex + 1}/{scrollSnaps.length}
          </span>
          <button
            onClick={scrollNext}
            className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center border border-mgs-dim text-mgs-dim hover:border-mgs-green hover:text-mgs-green transition-all active:scale-95"
            data-testid="button-carousel-next"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <span className="text-[9px] sm:text-[10px] text-mgs-dim">SWIPE LEFT</span>
      </div>

      <div className="embla overflow-hidden relative z-10 bg-black/90 rounded-sm p-1" ref={emblaRef}>
        <div className="embla__container flex gap-2">
          <div onClick={() => handleCardTap(0)} className={`embla__slide ${isMobile ? 'cursor-pointer relative' : ''}`}>
            {isMobile && <div className="absolute top-1 right-1 z-10 bg-black/60 rounded-full p-0.5"><ZoomIn size={10} className="text-mgs-green" /></div>}
            <Card1Overview data={data} getStatusColor={getStatusColor} getStatusBg={getStatusBg} />
          </div>
          <div onClick={() => handleCardTap(1)} className={`embla__slide ${isMobile ? 'cursor-pointer relative' : ''}`}>
            {isMobile && <div className="absolute top-1 right-1 z-10 bg-black/60 rounded-full p-0.5"><ZoomIn size={10} className="text-mgs-green" /></div>}
            <Card2Activity data={data} />
          </div>
          <div onClick={() => handleCardTap(2)} className={`embla__slide ${isMobile ? 'cursor-pointer relative' : ''}`}>
            {isMobile && <div className="absolute top-1 right-1 z-10 bg-black/60 rounded-full p-0.5"><ZoomIn size={10} className="text-mgs-green" /></div>}
            <Card3Engagement data={data} />
          </div>
          <div onClick={() => handleCardTap(3)} className={`embla__slide ${isMobile ? 'cursor-pointer relative' : ''}`}>
            {isMobile && <div className="absolute top-1 right-1 z-10 bg-black/60 rounded-full p-0.5"><ZoomIn size={10} className="text-purple-500" /></div>}
            <Card4AICheck data={data} />
          </div>
          <div onClick={() => handleCardTap(4)} className={`embla__slide ${isMobile ? 'cursor-pointer relative' : ''}`}>
            {isMobile && <div className="absolute top-1 right-1 z-10 bg-black/60 rounded-full p-0.5"><ZoomIn size={10} className="text-mgs-green" /></div>}
            <Card5Verdict data={data} getStatusColor={getStatusColor} getStatusBg={getStatusBg} onClear={onClear} onNewScan={onNewScan} playSound={playSound} />
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {expandedCard !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={closeExpandedCard}
          >
            <motion.div
              initial={{ scale: 0.8, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 50, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative max-w-[95vw] max-h-[85vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeExpandedCard}
                className="absolute -top-2 -right-2 z-10 bg-mgs-green text-black rounded-full p-2 min-w-[40px] min-h-[40px] flex items-center justify-center shadow-lg hover:bg-white transition-colors"
              >
                <X size={20} />
              </button>
              
              {expandedCard === 0 && <ExpandedCard1 data={data} getStatusColor={getStatusColor} getStatusBg={getStatusBg} />}
              {expandedCard === 1 && <ExpandedCard2 data={data} />}
              {expandedCard === 2 && <ExpandedCard3 data={data} />}
              {expandedCard === 3 && <ExpandedCard4 data={data} />}
              {expandedCard === 4 && <ExpandedCard5 data={data} getStatusColor={getStatusColor} getStatusBg={getStatusBg} onClear={() => { closeExpandedCard(); onClear(); }} onNewScan={() => { closeExpandedCard(); onNewScan(); }} playSound={playSound} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-center gap-1 mt-2 flex-wrap">
        {scrollSnaps.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={`min-w-[40px] sm:min-w-[50px] min-h-[28px] sm:min-h-[32px] px-1.5 py-1 text-[8px] sm:text-[10px] font-mono border transition-all active:scale-95 ${
              index === selectedIndex
                ? 'border-mgs-green text-mgs-green bg-mgs-green/20 shadow-[0_0_8px_rgba(37,226,205,0.3)]'
                : 'border-mgs-dim text-mgs-dim hover:border-mgs-green hover:text-mgs-green'
            }`}
            data-testid={`button-carousel-dot-${index}`}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

function Card1Overview({ data, getStatusColor, getStatusBg }: { data: AnalysisData; getStatusColor: () => string; getStatusBg: () => string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex-none w-[200px] sm:w-[240px] p-2 sm:p-3 border-2 ${getStatusColor()} ${getStatusBg()} rounded-sm`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="relative">
          <img 
            src={data.targetImage} 
            alt={data.targetHandle}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-sm border-2 border-current object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://i.pinimg.com/736x/87/1c/88/871c881023c52a5c53147f1c1f516541.jpg';
            }}
          />
          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center ${
            data.scanResult === 'danger' ? 'bg-red-500' : data.scanResult === 'caution' ? 'bg-yellow-500' : 'bg-mgs-green'
          }`}>
            {data.scanResult === 'danger' ? <AlertTriangle size={10} className="text-black" /> : <Shield size={10} className="text-black" />}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-bold truncate">{data.targetHandle.toUpperCase()}</h3>
          <p className="text-[10px] text-mgs-dim truncate">{data.profileIntel?.displayName || 'Unknown'}</p>
        </div>
      </div>

      <div className={`inline-block px-2 py-1 border-2 font-bold text-[10px] sm:text-xs mb-2 ${getStatusColor()}`}>
        {data.scanResult === 'danger' ? 'ZOMBIE' : data.scanResult === 'caution' ? 'CAUTION' : 'SAFE'}
      </div>

      <div className="grid grid-cols-2 gap-1 text-[10px]">
        <div className="border border-mgs-dim p-1">
          <span className="text-mgs-dim block text-[8px]">JOINED</span>
          <span className="font-bold truncate block">{data.profileIntel?.accountAge || '?'}</span>
        </div>
        <div className="border border-mgs-dim p-1">
          <span className="text-mgs-dim block text-[8px]">LOCATION</span>
          <span className="font-bold truncate block">{data.profileIntel?.location || 'Hidden'}</span>
        </div>
        <div className="border border-mgs-dim p-1">
          <span className="text-mgs-dim block text-[8px]">FOLLOWERS</span>
          <span className="font-bold">{data.profileIntel?.followerCount || '?'}</span>
        </div>
        <div className="border border-mgs-dim p-1">
          <span className="text-mgs-dim block text-[8px]">FOLLOWING</span>
          <span className="font-bold">{data.profileIntel?.followingCount || '?'}</span>
        </div>
      </div>

      <div className="mt-2 text-[10px] border border-mgs-dim p-1">
        <span className="text-mgs-dim block text-[8px] mb-0.5">BIO</span>
        <p className="line-clamp-2">{data.profileIntel?.bio || 'No bio available'}</p>
      </div>
    </motion.div>
  );
}

function Card2Activity({ data }: { data: AnalysisData }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 }}
      className="flex-none w-[200px] sm:w-[240px] p-2 sm:p-3 border-2 border-mgs-green bg-black/80 rounded-sm"
    >
      <div className="flex items-center gap-1.5 mb-2">
        <TrendingUp size={14} className="text-mgs-green" />
        <h3 className="text-xs sm:text-sm font-bold">ACTIVITY</h3>
      </div>

      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-[10px] sm:text-xs mb-1">
            <span>DORMANCY</span>
            <span className={data.dormancyScore > 70 ? 'text-red-500 font-bold' : data.dormancyScore > 40 ? 'text-yellow-500' : 'text-mgs-green'}>
              {data.dormancyScore}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-black border border-mgs-dim rounded-sm overflow-hidden">
            <motion.div 
              className={`h-full ${data.dormancyScore > 70 ? 'bg-red-500' : data.dormancyScore > 40 ? 'bg-yellow-500' : 'bg-mgs-green'}`}
              initial={{ width: 0 }}
              animate={{ width: `${data.dormancyScore}%` }}
              transition={{ duration: 1 }}
            />
          </div>
          <p className="text-[8px] text-mgs-dim mt-0.5 line-clamp-1">
            {data.dormancyScore > 70 ? 'High - possible compromised' : 
             data.dormancyScore > 40 ? 'Moderate - irregular' : 'Normal activity'}
          </p>
        </div>

        <div>
          <div className="flex justify-between text-[10px] sm:text-xs mb-1">
            <span>SPIKE</span>
            <span className={data.activitySpikeScore > 60 ? 'text-red-500 font-bold' : data.activitySpikeScore > 35 ? 'text-yellow-500' : 'text-mgs-green'}>
              {data.activitySpikeScore}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-black border border-mgs-dim rounded-sm overflow-hidden">
            <motion.div 
              className={`h-full ${data.activitySpikeScore > 60 ? 'bg-red-500' : data.activitySpikeScore > 35 ? 'bg-yellow-500' : 'bg-mgs-green'}`}
              initial={{ width: 0 }}
              animate={{ width: `${data.activitySpikeScore}%` }}
              transition={{ duration: 1, delay: 0.2 }}
            />
          </div>
          <p className="text-[8px] text-mgs-dim mt-0.5 line-clamp-1">
            {data.activitySpikeScore > 60 ? 'Abnormal surge' : 
             data.activitySpikeScore > 35 ? 'Some irregular' : 'Consistent'}
          </p>
        </div>

        <div className="border border-mgs-dim p-1.5 mt-2">
          <span className="text-mgs-dim text-[8px] block">LAST ACTIVE</span>
          <span className="font-bold text-[10px]">{data.profileIntel?.lastActive || 'Unknown'}</span>
        </div>
      </div>
    </motion.div>
  );
}

function Card3Engagement({ data }: { data: AnalysisData }) {
  const fe = data.fakeEngagement || {};
  const signals = fe.signals || [];
  const paidIndicators = fe.paidReplyIndicators || [];
  
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="flex-none w-[200px] sm:w-[240px] p-2 sm:p-3 border-2 border-mgs-green bg-black/80 rounded-sm"
    >
      <div className="flex items-center gap-1.5 mb-2">
        <MessageSquare size={14} className="text-mgs-green" />
        <h3 className="text-xs sm:text-sm font-bold">ENGAGEMENT</h3>
      </div>

      <div className="mb-2">
        <div className="flex justify-between text-[10px] sm:text-xs mb-1">
          <span>FAKE SCORE</span>
          <span className={data.fakeEngagementScore > 70 ? 'text-red-500 font-bold' : data.fakeEngagementScore > 50 ? 'text-yellow-500' : 'text-mgs-green'}>
            {data.fakeEngagementScore}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-black border border-mgs-dim rounded-sm overflow-hidden">
          <motion.div 
            className={`h-full ${data.fakeEngagementScore > 70 ? 'bg-red-500' : data.fakeEngagementScore > 50 ? 'bg-yellow-500' : 'bg-mgs-green'}`}
            initial={{ width: 0 }}
            animate={{ width: `${data.fakeEngagementScore}%` }}
            transition={{ duration: 1 }}
          />
        </div>
      </div>

      <div className={`inline-block px-1.5 py-0.5 text-[9px] font-bold mb-2 ${
        data.fakeEngagementVerdict === 'FAKE' ? 'bg-red-500/20 text-red-500 border border-red-500' :
        data.fakeEngagementVerdict === 'SUSPICIOUS' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500' :
        'bg-mgs-green/20 text-mgs-green border border-mgs-green'
      }`}>
        {data.fakeEngagementVerdict}
      </div>

      <div className="space-y-1.5">
        <div className="border border-mgs-dim p-1">
          <span className="text-mgs-dim text-[8px] block">PATTERN</span>
          <span className="text-[9px] line-clamp-1">{fe.engagementPattern || 'Unable to determine'}</span>
        </div>

        {signals.length > 0 && (
          <div className="border border-mgs-dim p-1">
            <span className="text-mgs-dim text-[8px] block">SIGNALS</span>
            <ul className="text-[9px]">
              {signals.slice(0, 2).map((signal, i) => (
                <li key={i} className="flex items-start gap-0.5 line-clamp-1">
                  <span className="text-yellow-500">!</span>
                  <span className="truncate">{signal}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {paidIndicators.length > 0 && (
          <div className="border border-red-500/50 p-1 bg-red-500/5">
            <span className="text-red-500 text-[8px] block">PAID REPLY</span>
            <p className="text-[9px] text-red-400 line-clamp-1">{paidIndicators[0]}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Card4AICheck({ data }: { data: AnalysisData }) {
  const ai = data.aiAuthorship || {};
  const signals = ai.signals || [];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="flex-none w-[200px] sm:w-[240px] p-2 sm:p-3 border-2 border-purple-500 bg-black/80 rounded-sm"
    >
      <div className="flex items-center gap-1.5 mb-2">
        <Brain size={14} className="text-purple-500" />
        <h3 className="text-xs sm:text-sm font-bold text-purple-500">AI CHECK</h3>
      </div>

      <div className="mb-2">
        <div className="flex justify-between text-[10px] sm:text-xs mb-1">
          <span className="text-purple-400">AI PROB</span>
          <span className={data.aiAuthorshipScore > 70 ? 'text-purple-500 font-bold' : data.aiAuthorshipScore > 50 ? 'text-blue-400' : 'text-mgs-green'}>
            {data.aiAuthorshipScore}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-black border border-purple-500/50 rounded-sm overflow-hidden">
          <motion.div 
            className={`h-full ${data.aiAuthorshipScore > 70 ? 'bg-purple-500' : data.aiAuthorshipScore > 50 ? 'bg-blue-400' : 'bg-mgs-green'}`}
            initial={{ width: 0 }}
            animate={{ width: `${data.aiAuthorshipScore}%` }}
            transition={{ duration: 1 }}
          />
        </div>
      </div>

      <div className={`inline-block px-1.5 py-0.5 text-[9px] font-bold mb-2 ${
        data.aiAuthorshipVerdict === 'AI_GENERATED' ? 'bg-purple-500/20 text-purple-500 border border-purple-500' :
        data.aiAuthorshipVerdict === 'MIXED' ? 'bg-blue-400/20 text-blue-400 border border-blue-400' :
        'bg-mgs-green/20 text-mgs-green border border-mgs-green'
      }`}>
        {data.aiAuthorshipVerdict}
      </div>

      <div className="space-y-1.5">
        <div className="border border-purple-500/50 p-1">
          <span className="text-purple-400 text-[8px] block">LANGUAGE</span>
          <span className="text-[9px] line-clamp-1">{ai.languageProfile || 'Unable to analyze'}</span>
        </div>

        <div className="border border-purple-500/50 p-1">
          <span className="text-purple-400 text-[8px] block">CADENCE</span>
          <span className="text-[9px] line-clamp-1">{ai.postingCadence || 'Unable to analyze'}</span>
        </div>

        {signals.length > 0 && (
          <div className="border border-purple-500/50 p-1">
            <span className="text-purple-400 text-[8px] block">SIGNALS</span>
            <ul className="text-[9px]">
              {signals.slice(0, 2).map((signal, i) => (
                <li key={i} className="flex items-start gap-0.5 line-clamp-1">
                  <span className="text-purple-500">*</span>
                  <span className="text-purple-300 truncate">{signal}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Card5Verdict({ data, getStatusColor, getStatusBg, onClear, onNewScan, playSound }: { 
  data: AnalysisData; 
  getStatusColor: () => string; 
  getStatusBg: () => string;
  onClear: () => void;
  onNewScan: () => void;
  playSound: (sound: SoundType) => void;
}) {
  const grok = data.grokAnalysis || {};
  const redFlags = grok.redFlags || [];
  const greenFlags = grok.greenFlags || [];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4 }}
      className={`flex-none w-[200px] sm:w-[240px] p-2 sm:p-3 border-2 ${getStatusColor()} ${getStatusBg()} rounded-sm`}
    >
      <div className="flex items-center gap-1.5 mb-2">
        <User size={14} />
        <h3 className="text-xs sm:text-sm font-bold">VERDICT</h3>
      </div>

      <div className="space-y-1.5 mb-2">
        <div className="grid grid-cols-2 gap-1">
          <div className="border border-current p-1">
            <span className="text-mgs-dim text-[8px] block">RISK</span>
            <span className="font-bold text-[10px]">{grok.riskLevel || 'UNKNOWN'}</span>
          </div>
          <div className="border border-current p-1">
            <span className="text-mgs-dim text-[8px] block">TYPE</span>
            <span className="text-[9px] truncate block">{grok.accountType || 'Unknown'}</span>
          </div>
        </div>

        <div className="border border-current p-1">
          <span className="text-mgs-dim text-[8px] block">VERDICT</span>
          <p className="text-[9px] line-clamp-2">{grok.finalVerdict || 'Analysis incomplete.'}</p>
        </div>

        <div className="border border-current p-1">
          <span className="text-mgs-dim text-[8px] block">ACTION</span>
          <p className="text-[9px] font-bold line-clamp-1">{grok.recommendation || 'PROCEED WITH CAUTION'}</p>
        </div>

        {redFlags.length > 0 && (
          <div className="border border-red-500 p-1 bg-red-500/10">
            <span className="text-red-500 text-[8px] block">RED FLAGS</span>
            <ul className="text-[9px]">
              {redFlags.slice(0, 2).map((flag, i) => (
                <li key={i} className="text-red-400 flex items-start gap-0.5 line-clamp-1">
                  <span>-</span>
                  <span className="truncate">{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {greenFlags.length > 0 && (
          <div className="border border-mgs-green p-1 bg-mgs-green/10">
            <span className="text-mgs-green text-[8px] block">GREEN FLAGS</span>
            <ul className="text-[9px]">
              {greenFlags.slice(0, 2).map((flag, i) => (
                <li key={i} className="text-mgs-green flex items-start gap-0.5 line-clamp-1">
                  <span>+</span>
                  <span className="truncate">{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex gap-1.5 mt-2">
        <button 
          onClick={(e) => { e.stopPropagation(); playSound('click'); onClear(); }}
          className="flex-1 bg-transparent border-2 border-mgs-dim text-mgs-dim px-2 py-2 text-[10px] sm:text-xs hover:border-mgs-green hover:text-mgs-green transition-all active:scale-95 min-h-[40px]"
          data-testid="button-clear-carousel"
        >
          CLEAR
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); playSound('click'); onNewScan(); }}
          className="flex-1 bg-mgs-green text-black px-2 py-2 text-[10px] sm:text-xs font-bold hover:bg-white transition-all active:scale-95 min-h-[40px]"
          data-testid="button-new-scan-carousel"
        >
          NEW SCAN
        </button>
      </div>
    </motion.div>
  );
}

function ExpandedCard1({ data, getStatusColor, getStatusBg }: { data: AnalysisData; getStatusColor: () => string; getStatusBg: () => string }) {
  return (
    <div className={`w-[320px] p-4 border-2 ${getStatusColor()} ${getStatusBg()} rounded-sm shadow-[0_0_30px_rgba(37,226,205,0.3)]`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <img 
            src={data.targetImage} 
            alt={data.targetHandle}
            className="w-16 h-16 rounded-sm border-2 border-current object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://i.pinimg.com/736x/87/1c/88/871c881023c52a5c53147f1c1f516541.jpg';
            }}
          />
          <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${
            data.scanResult === 'danger' ? 'bg-red-500' : data.scanResult === 'caution' ? 'bg-yellow-500' : 'bg-mgs-green'
          }`}>
            {data.scanResult === 'danger' ? <AlertTriangle size={12} className="text-black" /> : <Shield size={12} className="text-black" />}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold truncate">{data.targetHandle.toUpperCase()}</h3>
          <p className="text-xs text-mgs-dim truncate">{data.profileIntel?.displayName || 'Unknown'}</p>
        </div>
      </div>

      <div className={`inline-block px-3 py-1.5 border-2 font-bold text-sm mb-4 ${getStatusColor()}`}>
        {data.scanResult === 'danger' ? 'ZOMBIE DETECTED' : data.scanResult === 'caution' ? 'PROCEED WITH CAUTION' : 'ACCOUNT SAFE'}
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="border border-mgs-dim p-2">
          <span className="text-mgs-dim block text-xs">JOINED</span>
          <span className="font-bold">{data.profileIntel?.accountAge || '?'}</span>
        </div>
        <div className="border border-mgs-dim p-2">
          <span className="text-mgs-dim block text-xs">LOCATION</span>
          <span className="font-bold truncate block">{data.profileIntel?.location || 'Hidden'}</span>
        </div>
        <div className="border border-mgs-dim p-2">
          <span className="text-mgs-dim block text-xs">FOLLOWERS</span>
          <span className="font-bold">{data.profileIntel?.followerCount || '?'}</span>
        </div>
        <div className="border border-mgs-dim p-2">
          <span className="text-mgs-dim block text-xs">FOLLOWING</span>
          <span className="font-bold">{data.profileIntel?.followingCount || '?'}</span>
        </div>
      </div>

      <div className="mt-3 text-sm border border-mgs-dim p-2">
        <span className="text-mgs-dim block text-xs mb-1">BIO</span>
        <p>{data.profileIntel?.bio || 'No bio available'}</p>
      </div>
      
      <div className="mt-3 text-sm border border-mgs-dim p-2">
        <span className="text-mgs-dim block text-xs mb-1">LAST ACTIVE</span>
        <p className="font-bold">{data.profileIntel?.lastActive || 'Unknown'}</p>
      </div>
    </div>
  );
}

function ExpandedCard2({ data }: { data: AnalysisData }) {
  return (
    <div className="w-[320px] p-4 border-2 border-mgs-green bg-black/95 rounded-sm shadow-[0_0_30px_rgba(37,226,205,0.3)]">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={24} className="text-mgs-green" />
        <h3 className="text-xl font-bold">ACTIVITY ANALYSIS</h3>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>DORMANCY LEVEL</span>
            <span className={data.dormancyScore > 70 ? 'text-red-500 font-bold' : data.dormancyScore > 40 ? 'text-yellow-500' : 'text-mgs-green'}>
              {data.dormancyScore}%
            </span>
          </div>
          <div className="w-full h-4 bg-black border border-mgs-dim rounded-sm overflow-hidden">
            <div 
              className={`h-full ${data.dormancyScore > 70 ? 'bg-red-500' : data.dormancyScore > 40 ? 'bg-yellow-500' : 'bg-mgs-green'}`}
              style={{ width: `${data.dormancyScore}%` }}
            />
          </div>
          <p className="text-xs text-mgs-dim mt-1">
            {data.dormancyScore > 70 ? 'High dormancy indicates possible compromised account - long periods of inactivity followed by sudden bursts' : 
             data.dormancyScore > 40 ? 'Moderate dormancy - irregular posting patterns detected' : 'Normal activity levels - consistent posting behavior'}
          </p>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>ACTIVITY SPIKE</span>
            <span className={data.activitySpikeScore > 60 ? 'text-red-500 font-bold' : data.activitySpikeScore > 35 ? 'text-yellow-500' : 'text-mgs-green'}>
              {data.activitySpikeScore}%
            </span>
          </div>
          <div className="w-full h-4 bg-black border border-mgs-dim rounded-sm overflow-hidden">
            <div 
              className={`h-full ${data.activitySpikeScore > 60 ? 'bg-red-500' : data.activitySpikeScore > 35 ? 'bg-yellow-500' : 'bg-mgs-green'}`}
              style={{ width: `${data.activitySpikeScore}%` }}
            />
          </div>
          <p className="text-xs text-mgs-dim mt-1">
            {data.activitySpikeScore > 60 ? 'Abnormal activity surge detected - possible automated or coordinated behavior' : 
             data.activitySpikeScore > 35 ? 'Some irregular patterns noted' : 'Consistent, natural posting behavior'}
          </p>
        </div>

        <div className="border border-mgs-dim p-3">
          <span className="text-mgs-dim text-xs block mb-1">LAST ACTIVE</span>
          <span className="font-bold text-lg">{data.profileIntel?.lastActive || 'Unknown'}</span>
        </div>
      </div>
    </div>
  );
}

function ExpandedCard3({ data }: { data: AnalysisData }) {
  const fe = data.fakeEngagement || {};
  const signals = fe.signals || [];
  const paidIndicators = fe.paidReplyIndicators || [];

  return (
    <div className="w-[320px] p-4 border-2 border-mgs-green bg-black/95 rounded-sm shadow-[0_0_30px_rgba(37,226,205,0.3)]">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare size={24} className="text-mgs-green" />
        <h3 className="text-xl font-bold">FAKE ENGAGEMENT</h3>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span>AUTHENTICITY SCORE</span>
          <span className={data.fakeEngagementScore > 70 ? 'text-red-500 font-bold' : data.fakeEngagementScore > 50 ? 'text-yellow-500' : 'text-mgs-green'}>
            {data.fakeEngagementScore}%
          </span>
        </div>
        <div className="w-full h-4 bg-black border border-mgs-dim rounded-sm overflow-hidden">
          <div 
            className={`h-full ${data.fakeEngagementScore > 70 ? 'bg-red-500' : data.fakeEngagementScore > 50 ? 'bg-yellow-500' : 'bg-mgs-green'}`}
            style={{ width: `${data.fakeEngagementScore}%` }}
          />
        </div>
      </div>

      <div className={`inline-block px-3 py-1.5 text-sm font-bold mb-4 ${
        data.fakeEngagementVerdict === 'FAKE' ? 'bg-red-500/20 text-red-500 border border-red-500' :
        data.fakeEngagementVerdict === 'SUSPICIOUS' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500' :
        'bg-mgs-green/20 text-mgs-green border border-mgs-green'
      }`}>
        {data.fakeEngagementVerdict}
      </div>

      <div className="space-y-3">
        <div className="border border-mgs-dim p-2">
          <span className="text-mgs-dim text-xs block mb-1">ENGAGEMENT PATTERN</span>
          <span className="text-sm">{fe.engagementPattern || 'Unable to determine'}</span>
        </div>

        {signals.length > 0 && (
          <div className="border border-mgs-dim p-2">
            <span className="text-mgs-dim text-xs block mb-1">SIGNALS DETECTED</span>
            <ul className="text-sm space-y-1">
              {signals.map((signal, i) => (
                <li key={i} className="flex items-start gap-1">
                  <span className="text-yellow-500">!</span>
                  <span>{signal}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {paidIndicators.length > 0 && (
          <div className="border border-red-500/50 p-2 bg-red-500/5">
            <span className="text-red-500 text-xs block mb-1">PAID REPLY INDICATORS</span>
            <ul className="text-sm space-y-1">
              {paidIndicators.map((indicator, i) => (
                <li key={i} className="text-red-400">{indicator}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function ExpandedCard4({ data }: { data: AnalysisData }) {
  const ai = data.aiAuthorship || {};
  const signals = ai.signals || [];

  return (
    <div className="w-[320px] p-4 border-2 border-purple-500 bg-black/95 rounded-sm shadow-[0_0_30px_rgba(168,85,247,0.3)]">
      <div className="flex items-center gap-2 mb-4">
        <Brain size={24} className="text-purple-500" />
        <h3 className="text-xl font-bold text-purple-500">AI AUTHORSHIP</h3>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-purple-400">AI PROBABILITY</span>
          <span className={data.aiAuthorshipScore > 70 ? 'text-purple-500 font-bold' : data.aiAuthorshipScore > 50 ? 'text-blue-400' : 'text-mgs-green'}>
            {data.aiAuthorshipScore}%
          </span>
        </div>
        <div className="w-full h-4 bg-black border border-purple-500/50 rounded-sm overflow-hidden">
          <div 
            className={`h-full ${data.aiAuthorshipScore > 70 ? 'bg-purple-500' : data.aiAuthorshipScore > 50 ? 'bg-blue-400' : 'bg-mgs-green'}`}
            style={{ width: `${data.aiAuthorshipScore}%` }}
          />
        </div>
      </div>

      <div className={`inline-block px-3 py-1.5 text-sm font-bold mb-4 ${
        data.aiAuthorshipVerdict === 'AI_GENERATED' ? 'bg-purple-500/20 text-purple-500 border border-purple-500' :
        data.aiAuthorshipVerdict === 'MIXED' ? 'bg-blue-400/20 text-blue-400 border border-blue-400' :
        'bg-mgs-green/20 text-mgs-green border border-mgs-green'
      }`}>
        {data.aiAuthorshipVerdict}
      </div>

      <div className="space-y-3">
        <div className="border border-purple-500/50 p-2">
          <span className="text-purple-400 text-xs block mb-1">LANGUAGE PROFILE</span>
          <span className="text-sm">{ai.languageProfile || 'Unable to analyze'}</span>
        </div>

        <div className="border border-purple-500/50 p-2">
          <span className="text-purple-400 text-xs block mb-1">POSTING CADENCE</span>
          <span className="text-sm">{ai.postingCadence || 'Unable to analyze'}</span>
        </div>

        {signals.length > 0 && (
          <div className="border border-purple-500/50 p-2">
            <span className="text-purple-400 text-xs block mb-1">AI SIGNALS DETECTED</span>
            <ul className="text-sm space-y-1">
              {signals.map((signal, i) => (
                <li key={i} className="flex items-start gap-1">
                  <span className="text-purple-500">*</span>
                  <span className="text-purple-300">{signal}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function ExpandedCard5({ data, getStatusColor, getStatusBg, onClear, onNewScan, playSound }: { 
  data: AnalysisData; 
  getStatusColor: () => string; 
  getStatusBg: () => string;
  onClear: () => void;
  onNewScan: () => void;
  playSound: (sound: SoundType) => void;
}) {
  const grok = data.grokAnalysis || {};
  const redFlags = grok.redFlags || [];
  const greenFlags = grok.greenFlags || [];

  return (
    <div className={`w-[320px] p-4 border-2 ${getStatusColor()} ${getStatusBg()} rounded-sm shadow-[0_0_30px_rgba(37,226,205,0.3)]`}>
      <div className="flex items-center gap-2 mb-4">
        <User size={24} />
        <h3 className="text-xl font-bold">GROK VERDICT</h3>
      </div>

      <div className="space-y-3 mb-4">
        <div className="grid grid-cols-2 gap-2">
          <div className="border border-current p-2">
            <span className="text-mgs-dim text-xs block mb-1">RISK LEVEL</span>
            <span className="font-bold text-lg">{grok.riskLevel || 'UNKNOWN'}</span>
          </div>
          <div className="border border-current p-2">
            <span className="text-mgs-dim text-xs block mb-1">ACCOUNT TYPE</span>
            <span className="text-sm">{grok.accountType || 'Unknown'}</span>
          </div>
        </div>

        <div className="border border-current p-2">
          <span className="text-mgs-dim text-xs block mb-1">FINAL VERDICT</span>
          <p className="text-sm leading-relaxed">{grok.finalVerdict || 'Analysis incomplete.'}</p>
        </div>

        <div className="border border-current p-2">
          <span className="text-mgs-dim text-xs block mb-1">RECOMMENDATION</span>
          <p className="text-sm font-bold">{grok.recommendation || 'PROCEED WITH CAUTION'}</p>
        </div>
        
        <div className="border border-current p-2">
          <span className="text-mgs-dim text-xs block mb-1">BEHAVIOR SUMMARY</span>
          <p className="text-sm">{grok.behaviorSummary || 'No behavior data available.'}</p>
        </div>

        {redFlags.length > 0 && (
          <div className="border border-red-500 p-2 bg-red-500/10">
            <span className="text-red-500 text-xs block mb-1">RED FLAGS</span>
            <ul className="text-sm space-y-1">
              {redFlags.map((flag, i) => (
                <li key={i} className="text-red-400 flex items-start gap-1">
                  <span>-</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {greenFlags.length > 0 && (
          <div className="border border-mgs-green p-2 bg-mgs-green/10">
            <span className="text-mgs-green text-xs block mb-1">GREEN FLAGS</span>
            <ul className="text-sm space-y-1">
              {greenFlags.map((flag, i) => (
                <li key={i} className="text-mgs-green flex items-start gap-1">
                  <span>+</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-4">
        <button 
          onClick={() => { playSound('click'); onClear(); }}
          className="flex-1 bg-transparent border-2 border-mgs-dim text-mgs-dim px-4 py-3 text-sm hover:border-mgs-green hover:text-mgs-green transition-all active:scale-95 min-h-[48px]"
        >
          CLEAR
        </button>
        <button 
          onClick={() => { playSound('click'); onNewScan(); }}
          className="flex-1 bg-mgs-green text-black px-4 py-3 text-sm font-bold hover:bg-white transition-all active:scale-95 min-h-[48px]"
        >
          NEW SCAN
        </button>
      </div>
    </div>
  );
}
