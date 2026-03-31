import { useCallback, useRef } from 'react';

type SoundType = 
  | 'click' 
  | 'hover' 
  | 'scan_start' 
  | 'scan_pulse' 
  | 'scan_complete' 
  | 'danger' 
  | 'safe' 
  | 'caution'
  | 'typing'
  | 'mystery'
  | 'alert'
  | 'silencer';

export function useSoundEffects() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(true);
  
  const getContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  const playTone = useCallback((
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.15,
    delay: number = 0
  ) => {
    if (!enabledRef.current) return;
    
    const ctx = getContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
    gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    
    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + duration);
  }, [getContext]);

  const playClick = useCallback(() => {
    const ctx = getContext();
    
    const bang = ctx.createOscillator();
    const bangGain = ctx.createGain();
    bang.connect(bangGain);
    bangGain.connect(ctx.destination);
    bang.type = 'sawtooth';
    bang.frequency.setValueAtTime(150, ctx.currentTime);
    bang.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.1);
    bangGain.gain.setValueAtTime(0.25, ctx.currentTime);
    bangGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    bang.start(ctx.currentTime);
    bang.stop(ctx.currentTime + 0.15);
    
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.type = 'square';
    click.frequency.setValueAtTime(1200, ctx.currentTime);
    click.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.03);
    clickGain.gain.setValueAtTime(0.12, ctx.currentTime);
    clickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    click.start(ctx.currentTime);
    click.stop(ctx.currentTime + 0.05);
    
    const bufferSize = ctx.sampleRate * 0.08;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseGain = ctx.createGain();
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 1000;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseGain.gain.setValueAtTime(0.15, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    noise.start(ctx.currentTime);
  }, [getContext]);

  const playHover = useCallback(() => {
    playTone(660, 0.04, 'sine', 0.04);
  }, [playTone]);

  const playScanStart = useCallback(() => {
    const ctx = getContext();
    
    [220, 330, 440, 550, 660].forEach((freq, i) => {
      playTone(freq, 0.15, 'sine', 0.1, i * 0.08);
    });
    
    const noise = ctx.createBufferSource();
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.02;
    }
    
    noise.buffer = buffer;
    const noiseGain = ctx.createGain();
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseGain.gain.setValueAtTime(0.03, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    noise.start();
  }, [getContext, playTone]);

  const playScanPulse = useCallback(() => {
    playTone(440, 0.1, 'sine', 0.08);
    playTone(550, 0.08, 'triangle', 0.05, 0.05);
  }, [playTone]);

  const playScanComplete = useCallback(() => {
    [880, 1100, 1320, 1760].forEach((freq, i) => {
      playTone(freq, 0.2, 'sine', 0.12, i * 0.1);
    });
  }, [playTone]);

  const playDanger = useCallback(() => {
    [220, 165, 220, 165].forEach((freq, i) => {
      playTone(freq, 0.15, 'sawtooth', 0.12, i * 0.15);
    });
    playTone(110, 0.4, 'sine', 0.15, 0.1);
  }, [playTone]);

  const playSafe = useCallback(() => {
    [523, 659, 784, 1047].forEach((freq, i) => {
      playTone(freq, 0.25, 'sine', 0.1, i * 0.12);
    });
  }, [playTone]);

  const playCaution = useCallback(() => {
    const ctx = getContext();
    
    // Warning tone sequence - alternating notes
    [440, 349, 440, 349].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
      
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.15 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.14);
      
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.15);
    });
    
    // Subtle wobble effect
    const wobble = ctx.createOscillator();
    const wobbleGain = ctx.createGain();
    wobble.connect(wobbleGain);
    wobbleGain.connect(ctx.destination);
    wobble.type = 'sine';
    wobble.frequency.setValueAtTime(220, ctx.currentTime);
    wobbleGain.gain.setValueAtTime(0.05, ctx.currentTime);
    wobbleGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    wobble.start(ctx.currentTime);
    wobble.stop(ctx.currentTime + 0.6);
  }, [getContext]);

  const playTyping = useCallback(() => {
    const freq = 1200 + Math.random() * 400;
    playTone(freq, 0.02, 'square', 0.02);
  }, [playTone]);

  const playMystery = useCallback(() => {
    const ctx = getContext();
    
    [196, 233, 262, 294].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, ctx.currentTime + i * 0.15 + 0.3);
      
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + i * 0.15 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.4);
      
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.5);
    });
    
    const reverb = ctx.createConvolver();
    const impulseLength = ctx.sampleRate * 0.5;
    const impulse = ctx.createBuffer(2, impulseLength, ctx.sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < impulseLength; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / impulseLength, 2) * 0.5;
      }
    }
    reverb.buffer = impulse;
  }, [getContext]);

  const playAlert = useCallback(() => {
    [440, 554, 659].forEach((freq, i) => {
      playTone(freq, 0.08, 'square', 0.06, i * 0.05);
    });
    playTone(880, 0.1, 'sine', 0.08, 0.15);
  }, [playTone]);

  const playSilencer = useCallback(() => {
    const ctx = getContext();
    
    // Splinter Cell Five-seveN style - tight "thwip" sound
    // Layer 1: The signature "thwip" - sharp, focused air burst
    const thwipBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
    const thwipData = thwipBuffer.getChannelData(0);
    for (let i = 0; i < thwipData.length; i++) {
      const t = i / thwipData.length;
      // Very fast attack and decay - the "th" part
      thwipData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3) * (t < 0.08 ? t * 12.5 : 1);
    }
    const thwip = ctx.createBufferSource();
    thwip.buffer = thwipBuffer;
    
    // Tight bandpass for focused "thwip" character
    const thwipBand = ctx.createBiquadFilter();
    thwipBand.type = 'bandpass';
    thwipBand.frequency.value = 600;
    thwipBand.Q.value = 1.5;
    
    const thwipGain = ctx.createGain();
    thwipGain.gain.setValueAtTime(0.5, ctx.currentTime);
    thwipGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    
    thwip.connect(thwipBand);
    thwipBand.connect(thwipGain);
    thwipGain.connect(ctx.destination);
    thwip.start(ctx.currentTime);
    
    // Layer 2: Muffled thud - like book on wood floor
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(120, ctx.currentTime);
    thud.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.06);
    thudGain.gain.setValueAtTime(0.4, ctx.currentTime);
    thudGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(ctx.currentTime);
    thud.stop(ctx.currentTime + 0.08);
    
    // Layer 3: High "wip" tail - the breathy release
    const wipBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
    const wipData = wipBuffer.getChannelData(0);
    for (let i = 0; i < wipData.length; i++) {
      const t = i / wipData.length;
      wipData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2) * 0.5;
    }
    const wip = ctx.createBufferSource();
    wip.buffer = wipBuffer;
    
    const wipHighpass = ctx.createBiquadFilter();
    wipHighpass.type = 'highpass';
    wipHighpass.frequency.value = 1500;
    
    const wipGain = ctx.createGain();
    wipGain.gain.setValueAtTime(0.2, ctx.currentTime + 0.01);
    wipGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    
    wip.connect(wipHighpass);
    wipHighpass.connect(wipGain);
    wipGain.connect(ctx.destination);
    wip.start(ctx.currentTime + 0.01);
    
    // Layer 4: Subtle mechanical slide - quiet, precise
    const slideDelay = 0.04;
    const slideBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.035, ctx.sampleRate);
    const slideData = slideBuffer.getChannelData(0);
    for (let i = 0; i < slideData.length; i++) {
      const t = i / slideData.length;
      // Quick double-click for slide action
      const click1 = t < 0.25 ? Math.pow(1 - t / 0.25, 4) : 0;
      const click2 = t > 0.55 && t < 0.85 ? Math.pow(1 - (t - 0.55) / 0.3, 4) * 0.6 : 0;
      slideData[i] = (Math.random() * 2 - 1) * (click1 + click2);
    }
    const slide = ctx.createBufferSource();
    slide.buffer = slideBuffer;
    
    const slideFilter = ctx.createBiquadFilter();
    slideFilter.type = 'bandpass';
    slideFilter.frequency.value = 4000;
    slideFilter.Q.value = 2;
    
    const slideGain = ctx.createGain();
    slideGain.gain.setValueAtTime(0.15, ctx.currentTime + slideDelay);
    slideGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + slideDelay + 0.04);
    
    slide.connect(slideFilter);
    slideFilter.connect(slideGain);
    slideGain.connect(ctx.destination);
    slide.start(ctx.currentTime + slideDelay);
  }, [getContext]);

  const play = useCallback((sound: SoundType) => {
    if (!enabledRef.current) return;
    
    switch (sound) {
      case 'click':
        playClick();
        break;
      case 'hover':
        playHover();
        break;
      case 'scan_start':
        playScanStart();
        break;
      case 'scan_pulse':
        playScanPulse();
        break;
      case 'scan_complete':
        playScanComplete();
        break;
      case 'danger':
        playDanger();
        break;
      case 'safe':
        playSafe();
        break;
      case 'caution':
        playCaution();
        break;
      case 'typing':
        playTyping();
        break;
      case 'mystery':
        playMystery();
        break;
      case 'alert':
        playAlert();
        break;
      case 'silencer':
        playSilencer();
        break;
    }
  }, [playClick, playHover, playScanStart, playScanPulse, playScanComplete, playDanger, playSafe, playCaution, playTyping, playMystery, playAlert, playSilencer]);

  const setEnabled = useCallback((enabled: boolean) => {
    enabledRef.current = enabled;
  }, []);

  return { play, setEnabled };
}
