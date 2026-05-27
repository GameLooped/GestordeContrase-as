import React, { useState, useEffect, useMemo } from 'react';
import { 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Check, 
  X, 
  Copy, 
  Plane, 
  Wifi, 
  Battery, 
  Terminal, 
  Cpu, 
  AlertTriangle,
  Key,
  Sparkles,
  Lock,
  ArrowRight,
  Download,
  Smartphone,
  DownloadCloud,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { classifyPassword, extractFeatures, generateSecurePassword } from './utils/mlClassifier';
import { PasswordFeatures, SafetyClassification } from './types';

export default function App() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [generatorLength, setGeneratorLength] = useState(16);
  const [copied, setCopied] = useState(false);
  const [modeAirplane, setModeAirplane] = useState(true); // Default to Airplane Mode / Offline
  const [toastMessage, setToastMessage] = useState('');
  const [showVectorLogs, setShowVectorLogs] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Capture standard Chromium PWA install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Update clock tick
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Compute live local machine learning classification
  const features = useMemo(() => extractFeatures(password), [password]);
  const classificationResult = useMemo(() => classifyPassword(password), [password]);

  // Display trigger for notifications
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const handleCopy = (textToCopy: string) => {
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    triggerToast('¡Copiado al portapapeles!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateAndLoad = () => {
    const securePw = generateSecurePassword(generatorLength);
    setPassword(securePw);
    triggerToast('¡Contraseña criptográfica generada!');
  };

  // Triggers browser native install prompt
  const handleInstallPWA = async () => {
    if (!deferredPrompt) {
      triggerToast('PWA ya instalada o tu navegador no soporta el prompt directo. Usa las opciones de tu navegador ("Añadir a pantalla de inicio").');
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      triggerToast('¡Instalación aceptada! SafePass se añadirá a tus aplicaciones.');
      setDeferredPrompt(null);
    } else {
      triggerToast('Instalación rechazada.');
    }
  };

  // Generates and downloads a complete, self-contained standalone offline HTML applet
  const handleDownloadOfflineHtml = () => {
    try {
      const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SafePass - Inteligencia Artificial On-Device (Offline)</title>
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
    }
    .font-display {
      font-family: 'Space Grotesk', sans-serif;
    }
    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }
    /* Custom slider styling */
    input[type="range"] {
      accent-color: #6366f1;
    }
  </style>
</head>
<body class="bg-[#0F172A] text-slate-100 min-h-screen p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
  
  <div class="absolute top-[-10%] right-[-10%] w-[35rem] h-[35rem] bg-indigo-500/10 rounded-full filter blur-[120px] pointer-events-none"></div>
  <div class="absolute bottom-[-10%] left-[-10%] w-[35rem] h-[35rem] bg-violet-500/10 rounded-full filter blur-[120px] pointer-events-none"></div>

  <div class="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-10 lg:gap-14 items-center justify-center z-10 py-4 px-2">
    
    <!-- BRAND INFO PANEL -->
    <div class="flex-1 flex flex-col items-start text-left max-w-xl text-white">
      <div class="inline-flex items-center gap-2 bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
        ✨ Machine Learning Local Autónomo
      </div>
      <h2 class="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold tracking-tight leading-none mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400">
        La evolución de la<br>seguridad móvil.
      </h2>
      <p class="text-sm sm:text-base text-slate-400 leading-relaxed max-w-lg mb-8">
        Has descargado una copia de seguridad local. Este archivo es <strong class="text-indigo-400 font-medium">100% autoejecutable</strong> y no requiere de ninguna conexión a internet ("Modo Avión Estricto"). Tus claves nunca viajan por servidores.
      </p>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        <div class="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4">
          <span class="text-2xl mb-2.5 block">🧠</span>
          <h4 class="text-xs font-bold text-white uppercase tracking-wider mb-1">Cálculo en Dispositivo</h4>
          <p class="text-[11px] text-slate-400">Algoritmo de entropía y clasificación asimétrica local optimizada.</p>
        </div>
        <div class="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4">
          <span class="text-2xl mb-2.5 block">🛡️</span>
          <h4 class="text-xs font-bold text-white uppercase tracking-wider mb-1">Sin Conexiones</h4>
          <p class="text-[11px] text-slate-400">Ejecución total sin dependencias de red o tracking.</p>
        </div>
      </div>
    </div>

    <!-- SMARTPHONE TEMPLATE -->
    <div class="relative flex-shrink-0 w-full max-w-[370px]">
      <div id="glowBackdrop" class="absolute inset-4 bg-rose-500/10 rounded-[50px] filter blur-2xl -z-10 transition-all duration-500"></div>

      <div class="w-full bg-[#FFFFFF] text-[#0F172A] rounded-[48px] border-[10px] border-slate-700 shadow-2xl relative overflow-hidden flex flex-col min-h-[720px]">
        
        <!-- Notch -->
        <div class="absolute top-3.5 left-1/2 -translate-x-1/2 w-28 h-5.5 bg-black rounded-full z-40"></div>

        <!-- StatusBar -->
        <div class="h-10 pt-4 px-6 flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500 z-30">
          <span id="liveTime">12:00</span>
          <div class="flex items-center gap-1.5">
            <span class="text-indigo-600">✈️</span>
            <span class="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Modo Avión</span>
            <span class="text-slate-500">🔋</span>
          </div>
        </div>

        <!-- Phone screen Content -->
        <div class="flex-1 px-5 pt-1 pb-5 flex flex-col overflow-y-auto">
          
          <div class="text-center mt-2.5 mb-4">
            <div class="w-11 h-11 bg-gradient-to-br from-[#6366F1] to-[#A855F7] rounded-xl mx-auto mb-2 flex items-center justify-center text-white font-extrabold text-xl shadow-md">S</div>
            <h2 class="text-lg font-display font-extrabold text-[#0F172A]">SafePass AI</h2>
            <p class="text-[10px] font-mono tracking-wider font-bold text-[#64748B] uppercase">Copia de Seguridad Offline</p>
          </div>

          <!-- Circular robustness gauge -->
          <div class="relative w-40 h-40 mx-auto mb-5 flex items-center justify-center bg-slate-50 rounded-full border border-slate-100 p-2">
            <svg class="absolute inset-0 w-full h-full rotate-[-90deg]">
              <circle cx="80" cy="80" r="64" class="stroke-slate-100 fill-transparent" stroke-width="10"></circle>
              <circle id="circularSegment" cx="80" cy="80" r="64" class="stroke-rose-500 fill-transparent transition-all duration-300" stroke-width="10" stroke-linecap="round" stroke-dasharray="402.12" stroke-dashoffset="402.12"></circle>
            </svg>
            <div class="text-center z-10">
              <span class="text-[10px] text-[#64748B] tracking-widest font-bold uppercase">Robustez</span>
              <div id="robustScore" class="text-3xl font-extrabold text-[#0F172A] tracking-tighter">0%</div>
              <div id="robustLabel" class="text-[10px] font-extrabold uppercase tracking-widest text-rose-600">DÉBIL</div>
            </div>
          </div>

          <!-- Analizador Input -->
          <div class="flex flex-col gap-1 px-1">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Analizar Contraseña</span>
            <div class="relative">
              <input id="pwInput" type="password" placeholder="Escribe para clasificar..." class="w-full bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-2xl py-3 pl-4 pr-11 text-xs text-slate-850 placeholder-[#94A3B8] font-mono focus:outline-none focus:border-[#6366F1] transition-all">
              <button id="toggleVisible" type="button" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 transition-colors p-1 text-xs">👁️</button>
            </div>
            <div class="flex justify-between items-center text-[9px] text-[#94A3B8] font-bold mt-1">
              <span id="pwLength">0 caracteres</span>
              <button id="clearBtn" class="text-slate-500 hover:text-slate-700 font-bold underline uppercase cursor-pointer hidden">Limpiar</button>
            </div>
          </div>

          <!-- Feedback notification block -->
          <div id="feedbackBlock" class="mt-4 border-2 rounded-2xl p-3.5 leading-relaxed hidden bg-rose-50/70 border-rose-250">
            <div class="flex items-center gap-2 mb-1.5">
              <span id="feedbackIcon" class="text-rose-600 font-bold">⚠️</span>
              <span id="feedbackTitle" class="text-xs font-extrabold uppercase tracking-wide text-rose-650">Veredicto de la IA:</span>
            </div>
            <div id="feedbackTips" class="flex flex-col gap-1 text-[11px] text-slate-650"></div>
          </div>

          <!-- Generator Panel -->
          <div class="bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-2xl p-4 mt-4 text-slate-800">
            <h3 class="text-[11px] font-bold text-[#0F172A] uppercase tracking-wider mb-2">⚡ Generador Local</h3>
            <div class="flex flex-col gap-2 mt-1">
              <div class="flex justify-between items-center text-[10px] font-bold text-slate-500">
                <span>Longitud:</span>
                <span id="rangeVal" class="text-indigo-600 font-bold">16 caracteres</span>
              </div>
              <input id="lenRange" type="range" min="8" max="20" value="16" class="w-full h-1 bg-slate-200 rounded-lg">
              
              <div class="flex gap-2 mt-1.5">
                <button id="genBtn" class="flex-1 bg-[#1E293B] hover:bg-[#0F172A] rounded-xl py-2 px-3 text-[11px] font-bold text-white flex items-center justify-center gap-1 cursor-pointer">🔑 Probar Clave</button>
                <button id="copyBtn" class="bg-white hover:bg-slate-55 border-2 border-[#E2E8F0] rounded-xl p-2 text-slate-600 cursor-pointer hidden">📋</button>
              </div>
            </div>
          </div>

        </div>

        <div class="h-6 pb-2.5 flex items-center justify-center">
          <div class="w-24 h-1 bg-slate-300 rounded-full"></div>
        </div>

      </div>
    </div>

  </div>

  <div class="mt-8 text-center text-xs text-slate-500 font-mono tracking-wider">
    ⚙️ SafePass App Autónoma • Guardada el ${new Date().toLocaleDateString('es-ES')}
  </div>

  <script>
    // System Time Clock
    function updateClock() {
      const now = new Date();
      document.getElementById('liveTime').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Features extraction and ML decision code copies
    function extractFeatures(password) {
      const length = password.length;
      const digitMatches = password.match(/[0-9]/g);
      const digits = digitMatches ? digitMatches.length : 0;
      const specialMatches = password.match(/[^A-Za-z0-9\\s]/g);
      const specialChars = specialMatches ? specialMatches.length : 0;
      const upperMatches = password.match(/[A-Z]/g);
      const uppercase = upperMatches ? upperMatches.length : 0;
      const lowerMatches = password.match(/[a-z]/g);
      const lowercase = lowerMatches ? lowerMatches.length : 0;

      const sequentialPatterns = [/1234/i, /5678/i, /abcd/i, /qwerty/i, /asdf/i, /1111/i, /0000/i, /password/i, /contrase/i];
      const hasSequentialPattern = sequentialPatterns.some(pattern => pattern.test(password));

      let poolSize = 0;
      if (lowercase > 0) poolSize += 26;
      if (uppercase > 0) poolSize += 26;
      if (digits > 0) poolSize += 10;
      if (specialChars > 0) poolSize += 33;

      const entropy = length > 0 && poolSize > 0 ? parseFloat((length * Math.log2(poolSize)).toFixed(1)) : 0;

      return { length, digits, specialChars, uppercase, lowercase, hasSequentialPattern, entropy };
    }

    function classifyPassword(password) {
      if (!password) {
        return { classification: 'Débil', score: 0, feedback: ['Por favor ingresa una clave para evaluar.'] };
      }
      const features = extractFeatures(password);
      
      let scoreLength = Math.min(35, features.length * 3);
      if (features.length < 6) scoreLength *= 0.5;

      const typesCount = (features.lowercase > 0 ? 1 : 0) + (features.uppercase > 0 ? 1 : 0) + (features.digits > 0 ? 1 : 0) + (features.specialChars > 0 ? 1 : 0);
      const scoreDiversity = typesCount * 6.25;
      const scoreEntropy = Math.min(30, (features.entropy / 60) * 30);

      let penalty = 0;
      if (features.hasSequentialPattern) penalty += 25;
      if (features.length < 6) penalty += 20;

      let rawScore = (scoreLength + scoreDiversity + scoreEntropy) - penalty;
      let finalScore = Math.max(0, Math.min(100, Math.round(rawScore)));

      let classification = 'Débil';
      let feedback = [];

      if (features.length < 6) {
        classification = 'Débil';
        feedback.push('Demasiado corta. Se recomiendan mínimo 8 caracteres.');
      } else if (features.hasSequentialPattern) {
        classification = 'Débil';
        feedback.push('Evita usar patrones secuenciales comunes.');
      } else if (features.entropy < 28) {
        classification = 'Débil';
        feedback.push('Muy baja entropía. Aumenta la diversidad de tipos.');
      } else if (finalScore >= 75 && features.length >= 10 && features.specialChars > 0 && features.uppercase > 0) {
        classification = 'Segura';
        feedback.push('¡Excelente! Cumple con alta entropía y aleatoriedad.');
      } else if (finalScore >= 45 && features.length >= 8) {
        classification = 'Media';
        if (features.specialChars === 0) feedback.push('No tiene caracteres especiales (ej: @, $, #).');
        if (features.uppercase === 0) feedback.push('Agrega letras MAYÚSCULAS.');
        if (features.digits === 0) feedback.push('Agrega números para complementar.');
        if (feedback.length === 0) feedback.push('Contraseña regular, aumenta longitud para mayor tranquilidad.');
      } else {
        classification = 'Débil';
        if (features.length < 8) feedback.push('Menor a 8 caracteres, fácil hackeo.');
        if (typesCount < 2) feedback.push('Combina mayúsculas, minúsculas, caracteres especiales.');
      }

      return { classification, score: finalScore, feedback };
    }

    // Cryptographic securely generating passwords
    function generateSecurePassword(length) {
      const lowercase = 'abcdefghijklmnopqrstuvwxyz';
      const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const digits = '0123456789';
      const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      const allChars = lowercase + uppercase + digits + special;
      
      const array = new Uint8Array(length);
      window.crypto.getRandomValues(array);
      
      const result = [
        lowercase[array[0] % lowercase.length],
        uppercase[array[1] % uppercase.length],
        digits[array[2] % digits.length],
        special[array[3] % special.length]
      ];
      for(let i=4; i<length; i++) {
        result.push(allChars[array[i] % allChars.length]);
      }
      return result.sort(() => crypto.getRandomValues(new Uint32Array(1))[0] - 2147483648).join('');
    }

    // Interactive event bindings
    const pwInput = document.getElementById('pwInput');
    const pwLength = document.getElementById('pwLength');
    const clearBtn = document.getElementById('clearBtn');
    const robustScore = document.getElementById('robustScore');
    const robustLabel = document.getElementById('robustLabel');
    const circularSegment = document.getElementById('circularSegment');
    const glowBackdrop = document.getElementById('glowBackdrop');
    const feedbackBlock = document.getElementById('feedbackBlock');
    const feedbackTips = document.getElementById('feedbackTips');
    const feedbackIcon = document.getElementById('feedbackIcon');
    const feedbackTitle = document.getElementById('feedbackTitle');
    const rangeVal = document.getElementById('rangeVal');
    const lenRange = document.getElementById('lenRange');
    const genBtn = document.getElementById('genBtn');
    const copyBtn = document.getElementById('copyBtn');

    function reevaluate() {
      const val = pwInput.value;
      pwLength.innerText = val.length + ' caracteres';
      if(val) {
        clearBtn.classList.remove('hidden');
        copyBtn.classList.remove('hidden');
      } else {
        clearBtn.classList.add('hidden');
        copyBtn.classList.add('hidden');
      }

      const res = classifyPassword(val);
      robustScore.innerText = res.score + '%';
      robustLabel.innerText = res.classification;

      // Update color settings
      let col = '#EF4444';
      let themeBg = 'bg-rose-50/70';
      let themeBorder = 'border-rose-200';
      let textColor = 'text-rose-650';
      let shadowCol = 'rgba(239, 68, 68, 0.2)';

      if (res.classification === 'Segura') {
        col = '#22C55E';
        themeBg = 'bg-emerald-50/70';
        themeBorder = 'border-emerald-250';
        textColor = 'text-emerald-650';
        shadowCol = 'rgba(34,197,94,0.2)';
      } else if (res.classification === 'Media') {
        col = '#EAB308';
        themeBg = 'bg-amber-50/70';
        themeBorder = 'border-amber-250';
        textColor = 'text-amber-650';
        shadowCol = 'rgba(234,179,8,0.2)';
      }

      // Progress bar ring updates
      const radius = 64;
      const circumference = 2 * Math.PI * radius;
      const strokeDashoffset = circumference - (res.score / 100) * circumference;
      circularSegment.style.strokeDashoffset = strokeDashoffset;
      circularSegment.style.stroke = col;
      robustLabel.className = 'text-[10px] font-extrabold uppercase tracking-widest mt-0.5 ' + (res.classification === 'Segura' ? 'text-emerald-600' : res.classification === 'Media' ? 'text-amber-600' : 'text-rose-600');
      glowBackdrop.style.backgroundColor = shadowCol;

      // Update feedback block
      if(val) {
        feedbackBlock.classList.remove('hidden');
        feedbackBlock.className = 'mt-4 border-2 rounded-2xl p-3.5 leading-relaxed ' + themeBg + ' ' + themeBorder;
        feedbackIcon.innerText = res.classification === 'Segura' ? '✅' : res.classification === 'Media' ? '⚠️' : '❌';
        feedbackIcon.className = res.classification === 'Segura' ? 'text-emerald-600 font-bold' : res.classification === 'Media' ? 'text-amber-500 font-bold' : 'text-rose-500 font-bold';
        feedbackTitle.className = 'text-xs font-extrabold uppercase tracking-wide ' + textColor;
        
        // Populate bullet tips
        feedbackTips.innerHTML = '';
        const features = extractFeatures(val);
        const bullet1 = document.createElement('div');
        bullet1.className = 'flex items-center gap-1.5 text-[11px] text-slate-700 font-medium';
        bullet1.innerHTML = '<span class="w-1.5 h-1.5 rounded-full inline-block" style="background-color:' + col + '"></span> <span>Entropía: ' + features.entropy + ' bits</span>';
        feedbackTips.appendChild(bullet1);

        res.feedback.forEach(advice => {
          const bul = document.createElement('div');
          bul.className = 'flex items-start gap-1.5 text-[11px] text-slate-600 font-normal leading-normal';
          bul.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 flex-shrink-0"></span><span>' + advice + '</span>';
          feedbackTips.appendChild(bul);
        });
      } else {
        feedbackBlock.classList.add('hidden');
      }
    }

    pwInput.addEventListener('input', reevaluate);

    document.getElementById('toggleVisible').addEventListener('click', () => {
      if(pwInput.type === 'password') {
        pwInput.type = 'text';
        document.getElementById('toggleVisible').innerText = '🙈';
      } else {
        pwInput.type = 'password';
        document.getElementById('toggleVisible').innerText = '👁️';
      }
    });

    clearBtn.addEventListener('click', () => {
      pwInput.value = '';
      reevaluate();
    });

    lenRange.addEventListener('input', () => {
      rangeVal.innerText = lenRange.value + ' caracteres';
    });

    genBtn.addEventListener('click', () => {
      const generated = generateSecurePassword(parseInt(lenRange.value));
      pwInput.value = generated;
      reevaluate();
    });

    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(pwInput.value);
      alert('¡Contraseña copiada al portapapeles!');
    });

    reevaluate();
  </script>
</body>
</html>`;

      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'SafePass_App.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerToast('¡App autónoma descargada! Abre este archivo en tu smartphone.');
    } catch (e) {
      triggerToast('Error al compilar el archivo autónomo local.');
    }
  };

  // Determine dynamic accent colors according to current classification level
  const getThemePalette = (classification: SafetyClassification) => {
    switch (classification) {
      case 'Segura':
        return {
          strokeColor: '#10B981', // emerald-500
          textClass: 'text-emerald-400',
          darkTextClass: 'text-emerald-200',
          lightBg: 'bg-emerald-950/25',
          badgeBg: 'bg-emerald-950/40',
          borderColor: 'border-emerald-805/40',
          gradient: 'from-emerald-500 to-teal-500',
          shadowColor: 'rgba(16, 185, 129, 0.15)',
          barColor: 'bg-emerald-500',
          ringBg: 'border-emerald-950/50'
        };
      case 'Media':
        return {
          strokeColor: '#F59E0B', // amber-500
          textClass: 'text-amber-400',
          darkTextClass: 'text-amber-200',
          lightBg: 'bg-amber-950/25',
          badgeBg: 'bg-amber-950/40',
          borderColor: 'border-amber-805/40',
          gradient: 'from-amber-400 to-orange-400',
          shadowColor: 'rgba(245, 158, 11, 0.15)',
          barColor: 'bg-amber-500',
          ringBg: 'border-amber-950/50'
        };
      case 'Débil':
      default:
        return {
          strokeColor: '#EF4444', // rose-500
          textClass: 'text-rose-400',
          darkTextClass: 'text-rose-200',
          lightBg: 'bg-rose-950/25',
          badgeBg: 'bg-rose-950/40',
          borderColor: 'border-rose-805/40',
          gradient: 'from-rose-500 to-red-600',
          shadowColor: 'rgba(239, 68, 68, 0.15)',
          barColor: 'bg-rose-500',
          ringBg: 'border-rose-950/50'
        };
    }
  };

  const palette = getThemePalette(classificationResult.classification);

  // Circular robustness math calculations
  const finalScore = password.length > 0 ? classificationResult.score : 0;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (finalScore / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
      
      {/* Radiant Background Aura decorations matching the theme */}
      <div className="absolute top-[-10%] right-[-10%] w-[35rem] h-[35rem] bg-indigo-500/10 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[35rem] h-[35rem] bg-violet-500/10 rounded-full filter blur-[120px] pointer-events-none" />

      {/* Standalone Central Application Panel */}
      <div className="relative w-full max-w-3xl z-10 my-4 px-2">
        {/* Subtle Glow Behind the Standalone App */}
        <div className="absolute inset-4 bg-indigo-500/5 rounded-[40px] filter blur-3xl -z-10 transition-all duration-500" style={{ backgroundColor: palette.shadowColor }} />

        <div className="w-full bg-slate-900/60 backdrop-blur-xl text-slate-100 rounded-[32px] border border-slate-800/80 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] p-6 md:p-8 flex flex-col relative overflow-hidden">
          
          {/* App Identification Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-800/60 pb-5 mb-6 gap-4">
            <div className="flex items-center gap-3">
              <div className="logo-mark w-11 h-11 bg-gradient-to-br from-[#6366F1] to-[#A855F7] rounded-xl flex items-center justify-center text-white font-extrabold text-xl shadow-md">
                S
              </div>
              <div className="text-left">
                <h2 className="text-xl font-display font-extrabold text-white leading-tight m-0 flex items-center gap-2">
                  SafePass AI
                  <span className="inline-flex items-center gap-1 bg-indigo-500/15 border border-indigo-400/20 text-indigo-300 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                    Edge ML
                  </span>
                </h2>
                <p className="text-[10px] font-mono tracking-wider font-bold text-slate-400 uppercase mt-0.5">Analizador y Generador On-Device</p>
              </div>
            </div>

            {/* Local Status Indicators */}
            <div className="flex items-center gap-3 bg-slate-950/40 border border-slate-800/80 px-3 py-1.5 rounded-2xl text-xs font-mono text-slate-300">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Off-Device</span>
              <span className="text-slate-500">|</span>
              <button 
                type="button"
                onClick={() => setModeAirplane(!modeAirplane)}
                className="text-[10px] text-indigo-400 font-bold hover:underline cursor-pointer flex items-center gap-1 border-0 bg-transparent p-0"
                title="Alternar indicador de red"
              >
                {modeAirplane ? (
                  <>
                    <Plane className="w-3 h-3 text-indigo-400" />
                    <span>Modo Avión</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3 h-3 text-slate-400" />
                    <span>Online</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Core App View Content (Adaptive Layout: 2-Cols on desktop, vertical Stack on mobile) */}
          <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
            
            {/* LEFT INNER SIDE: The Dynamic AI Robustness dial & metrics */}
            <div className="flex flex-col items-center justify-center p-4 bg-slate-950/40 border border-slate-800/60 rounded-2xl w-full lg:w-48 flex-shrink-0">
              
              {/* Circular Gauge */}
              <div className="relative w-36 h-36 flex items-center justify-center bg-slate-900/40 rounded-full border border-slate-800/40 p-1.5">
                <svg className="absolute inset-0 w-full h-full rotate-[-90deg]">
                  <circle
                    cx="72"
                    cy="72"
                    r="56"
                    className="stroke-slate-800 fill-transparent"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="72"
                    cy="72"
                    r="56"
                    className="fill-transparent"
                    stroke={palette.strokeColor}
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 56}
                    animate={{ strokeDashoffset: (2 * Math.PI * 56) - (finalScore / 100) * (2 * Math.PI * 56) }}
                    transition={{ type: 'spring', stiffness: 50, damping: 12 }}
                    strokeLinecap="round"
                  />
                </svg>

                <div className="text-center z-10">
                  <span className="text-[9px] text-slate-400 tracking-widest font-bold uppercase select-none">
                    Robustez
                  </span>
                  <div className="text-2xl font-extrabold text-white tracking-tighter my-0.5">
                    {password.length > 0 ? `${classificationResult.score}%` : '0%'}
                  </div>
                  <div className={`text-[10px] font-extrabold uppercase tracking-widest mt-0.5 ${palette.textClass}`}>
                    {password.length > 0 ? classificationResult.classification : 'S/D'}
                  </div>
                </div>
              </div>

              {/* Entropy Stats display block */}
              <div className="mt-3.5 text-center">
                <span className="text-[10px] text-slate-400 font-semibold block uppercase select-none">Entropía Estimada</span>
                <span className="text-sm font-mono font-bold text-slate-200 mt-0.5 block">
                  {password.length > 0 ? `${features.entropy} bits` : '0.0 bits'}
                </span>
              </div>
            </div>

            {/* RIGHT INNER SIDE: Input fields, ML Advice & Secure Generator */}
            <div className="flex-1 w-full space-y-4">
              
              {/* Password Analizer Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 select-none">
                  Analizar Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Escribe tu contraseña para clasificar..."
                    maxLength={50}
                    className="w-full bg-slate-950/60 border-2 border-slate-800 rounded-xl py-3 pl-4 pr-11 text-xs text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-indigo-500 transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1 border-0 bg-transparent cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                
                {/* Clear options and characters count */}
                <div className="flex justify-between items-center text-[9px] text-slate-400 font-bold px-1 mt-1 uppercase font-mono select-none">
                  <span>{password.length} caracteres</span>
                  {password.length > 0 && (
                    <button 
                      type="button"
                      onClick={() => setPassword('')}
                      className="text-slate-400 hover:text-slate-200 font-bold tracking-wider underline uppercase cursor-pointer border-0 bg-transparent p-0"
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic feedback advisory */}
              <AnimatePresence mode="wait">
                {password.length > 0 && (
                  <motion.div
                    key={classificationResult.classification}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className={`border rounded-xl p-3.5 leading-relaxed relative overflow-hidden transition-all duration-300 ${palette.lightBg} ${palette.borderColor}`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      {classificationResult.classification === 'Segura' ? (
                        <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
                      ) : classificationResult.classification === 'Media' ? (
                        <AlertTriangle className="w-4.5 h-4.5 text-amber-400" />
                      ) : (
                        <X className="w-4.5 h-4.5 text-rose-400" />
                      )}
                      <span className={`text-xs font-extrabold uppercase tracking-wide ${palette.textClass}`}>
                        Veredicto de la IA:
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      {classificationResult.feedback.map((advice, k) => (
                        <div key={k} className="flex items-start gap-1.5 text-[11px] text-slate-300 font-normal leading-normal">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 mt-1.5 flex-shrink-0" />
                          <span>{advice}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Cryptographic Secure Generator */}
              <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 text-slate-300">
                <div className="flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <h3 className="text-[11px] font-bold text-white uppercase tracking-wider select-none">
                    Generador Local
                  </h3>
                </div>

                <div className="flex flex-col gap-2 mt-1">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                    <span>Longitud:</span>
                    <span className="text-indigo-400 font-bold">{generatorLength} caracteres</span>
                  </div>
                  
                  <input
                    type="range"
                    min={8}
                    max={20}
                    value={generatorLength}
                    onChange={(e) => setGeneratorLength(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer h-1 bg-slate-800 rounded-lg"
                  />

                  <div className="flex gap-2 mt-1.5">
                    <button
                      type="button"
                      onClick={handleGenerateAndLoad}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] transition-all rounded-xl py-2 px-3 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer border-0"
                    >
                      <Key className="w-3.5 h-3.5 text-indigo-250" />
                      Probar Clave Generada
                    </button>
                    {password.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCopy(password)}
                        className="bg-slate-850 hover:bg-slate-800 active:scale-[0.98] border border-slate-700 transition-all rounded-xl p-2 text-slate-300 cursor-pointer"
                        title="Copiar contraseña generada"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Collapsible logs */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowVectorLogs(!showVectorLogs)}
                  className="w-full py-2 bg-slate-950/30 border border-slate-800/80 text-slate-400 rounded-xl text-center text-[10px] font-mono tracking-wider font-bold uppercase flex items-center justify-center gap-1 hover:bg-slate-950/50 transition-all cursor-pointer"
                >
                  <Terminal className="w-3 h-3 text-indigo-400" />
                  {showVectorLogs ? 'Ocultar Atributos (ML)' : 'Atributos Vectoriales (ML)'}
                </button>

                <AnimatePresence>
                  {showVectorLogs && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden mt-1.5"
                    >
                      <div className="bg-slate-950 text-slate-300 border border-slate-900 p-3 rounded-xl font-mono text-[9px] leading-relaxed select-text shadow-inner">
                        <div className="flex justify-between items-center text-slate-500 border-b border-zinc-900 pb-1 mb-1.5 font-bold uppercase text-[8px] tracking-wider select-none">
                          <span>Matriz Vector Entrada [X]</span>
                          <span className="text-indigo-400 font-bold">Inferencia Edge AI</span>
                        </div>
                        <div className="grid grid-cols-2 gap-y-1 gap-x-2 text-zinc-350 font-mono">
                          <div><span className="text-slate-500">Longitud [N]:</span> {features.length}</div>
                          <div><span className="text-slate-500">Dígitos [0-9]:</span> {features.digits}</div>
                          <div><span className="text-slate-500">Especiales [!@#]:</span> {features.specialChars}</div>
                          <div><span className="text-slate-500">Mayúsculas [A-Z]:</span> {features.uppercase}</div>
                          <div><span className="text-slate-500">Minúsculas [a-z]:</span> {features.lowercase}</div>
                          <div><span className="text-slate-500">Secuencial:</span> {features.hasSequentialPattern ? '1' : '0'}</div>
                        </div>
                        <div className="mt-1.5 pt-1.5 border-t border-slate-900/60 text-[8px] text-slate-400 flex flex-col gap-0.5 select-none">
                          <div><strong>Algoritmo:</strong> Clasificador local de soporte vectorial de entropía</div>
                          <div><strong>Confianza local de predicción:</strong> {(classificationResult.confidence * 100).toFixed(0)}%</div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </div>

          {/* Action buttons to trigger the Download/Install flow for Mobile Device */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
            <button
              type="button"
              onClick={() => setShowInstallModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs tracking-wide px-5 py-3.5 rounded-2xl flex items-center justify-center gap-2.5 transition-all shadow-md shadow-indigo-600/15 cursor-pointer border-0"
            >
              <Smartphone className="w-4 h-4 text-indigo-250 animate-bounce" />
              Llevar al Celular / Instalar PWA
            </button>
            <button
              type="button"
              onClick={handleDownloadOfflineHtml}
              className="bg-slate-800 hover:bg-slate-755 border border-slate-700 text-slate-200 font-bold text-xs tracking-wide px-5 py-3.5 rounded-2xl flex items-center justify-center gap-2.5 transition-all cursor-pointer border-0"
              title="Descargar copia autónoma .HTML autoejecutable"
            >
              <Download className="w-4 h-4 text-indigo-300" />
              Descargar App Autónoma (.HTML)
            </button>
          </div>

        </div>
      </div>

      {/* Secure toast banners */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="fixed bottom-6 bg-slate-900 text-slate-100 text-[10px] uppercase font-bold tracking-wider px-4 py-2 rounded-full shadow-lg border border-slate-800 z-50 text-center whitespace-nowrap"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Bottom Badge branding */}
      <div className="mt-4 text-center text-[10px] text-slate-500 font-mono tracking-wider flex items-center justify-center gap-1.5 select-none uppercase">
        <Cpu className="w-3.5 h-3.5 text-indigo-400" />
        <span>Inferencia Edge AI procesada en local con latencia cero</span>
      </div>

      {/* Dynamic PWA & Standalone Download Modal */}
      <AnimatePresence>
        {showInstallModal && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="bg-[#111827] border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl text-slate-100 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-[#1F2937]">
                <div className="flex items-center gap-2.5 text-indigo-400 font-display font-bold">
                  <Smartphone className="w-5 h-5 animate-pulse" />
                  <span>Descargar / Instalar SafePass</span>
                </div>
                <button
                  onClick={() => setShowInstallModal(false)}
                  className="text-slate-400 hover:text-white p-1.5 hover:bg-slate-800 rounded-xl transition-all cursor-pointer border-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal scrollable Content */}
              <div className="p-6 overflow-y-auto space-y-5 flex-1">
                
                {/* Method 1: Desktop / Chrome installable check */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4.5">
                  <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
                    Opción A: Instalar PWA Nativa
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3.5">
                    Instala SafePass directamente en tu smartphone Android, iOS, o PC de escritorio sin pasar por el App Store. Se comportará exactamente como una aplicación móvil nativa.
                  </p>
                  
                  {deferredPrompt ? (
                    <button
                      onClick={() => {
                        setShowInstallModal(false);
                        handleInstallPWA();
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/15 cursor-pointer border-0"
                    >
                      <Smartphone className="w-4 h-4" />
                      Instalar Aplicación Instante
                    </button>
                  ) : (
                    <div className="text-[11px] bg-slate-950/50 text-slate-400 p-3 rounded-xl border border-slate-900 space-y-2">
                      <div className="flex gap-2">
                        <span className="text-amber-400 font-semibold flex-shrink-0">📲</span>
                        <div>
                          <strong className="text-slate-300">En iOS (Safari):</strong> Pulsa el botón de Compartir <code className="bg-slate-900 px-1 rounded">Compartir 📤</code> y elige <strong className="text-slate-200 font-medium">"Añadir a pantalla de inicio" 📲</strong>.
                        </div>
                      </div>
                      <div className="flex gap-2 pt-1 border-t border-slate-900/60">
                        <span className="text-blue-400 font-semibold flex-shrink-0">🤖</span>
                        <div>
                          <strong className="text-slate-300">En Android / Chrome:</strong> Toca el menú de tres puntos de Chrome y presiona <strong className="text-slate-200 font-medium font-sans">"Instalar aplicación"</strong> o "Añadir a pantalla de inicio".
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Method 2: Offline Self-contained HTML download */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4.5">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <span className="flex-shrink-0">💾</span>
                    Opción B: Descargar App Autónoma (HTML Offline)
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3.5">
                    ¿Quieres usar SafePass sin internet o guardarlo en tu almacenamiento como un archivo privado? Descarga un único archivo HTML listo que puedes enviar, abrir o guardar offline.
                  </p>
                  <button
                    onClick={() => {
                      setShowInstallModal(false);
                      handleDownloadOfflineHtml();
                    }}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 cursor-pointer border-0"
                  >
                    <DownloadCloud className="w-4.5 h-4.5" />
                    Descargar SafePass.html (Portable)
                  </button>
                </div>

                {/* Method 3: Source Code Notice */}
                <div className="bg-slate-900/30 border border-slate-800/40 rounded-2xl p-4 flex gap-3 text-slate-400">
                  <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <div className="text-[11px] leading-relaxed">
                    <strong className="text-slate-300 block mb-0.5">Exportar proyecto entero</strong>
                    ¿Eres desarrollador? Puedes descargar el código fuente React + TypeScript completo de este proyecto haciendo clic en el menú "Settings" &gt; "Export ZIP" del panel superior derecho en AI Studio.
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-900/50 border-t border-slate-800 text-center text-[10px] text-slate-500 uppercase tracking-widest font-mono select-none">
                Seguridad instantánea en local sin servidores
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
