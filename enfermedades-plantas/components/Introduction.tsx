import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getTextToSpeech, decode, decodeAudioData } from '../services/geminiService';

interface IntroductionProps {
  onFinish: () => void;
}

const tourSteps = [
  {
    title: "Detector de enfermedades de las plantas J.E.M.A. 2025",
    description: "Bienvenido al detector de enfermedades de las plantas de Maní y Maíz. Esta es una guía rápida para mostrarte cómo funciona.",
    audioText: "Bienvenido"
  },
  {
    title: "1. Selecciona tu Planta",
    description: "Para comenzar, elige el tipo de cultivo que deseas analizar. Puedes seleccionar entre Maíz y Maní.",
  },
  {
    title: "2. Sube una Foto",
    description: "Luego, sube una foto de la planta desde tu galería o toma una nueva con la cámara de tu dispositivo.",
  },
  {
    title: "3. Revisa y Consulta",
    description: "En el encabezado, encontrarás íconos para ver tu historial de diagnósticos y para consultar nuestra biblioteca de enfermedades, que funciona incluso sin conexión.",
  },
  {
    title: "¡Todo Listo!",
    description: "¡Eso es todo! Ahora estás listo para comenzar a proteger tus cultivos. Haz clic en 'Comenzar' para ir a la aplicación.",
  }
];

export const Introduction: React.FC<IntroductionProps> = ({ onFinish }) => {
  const [step, setStep] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const isMountedRef = useRef(true);
  const audioShouldContinueRef = useRef(false);

  const stopAudio = useCallback(() => {
    if (audioSourceRef.current) {
      audioSourceRef.current.onended = null;
      try {
        audioSourceRef.current.stop();
      } catch (e) { /* ignore */ }
      audioSourceRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

    return () => {
      isMountedRef.current = false;
      if (!audioShouldContinueRef.current) {
        stopAudio();
      }
      audioContextRef.current?.close().catch(e => console.warn("Error closing intro audio context:", e));
      audioContextRef.current = null;
    };
  }, [stopAudio]);

  useEffect(() => {
    const playStepAudio = async () => {
      // @ts-ignore
      const currentAudioText = tourSteps[step].audioText;
      if (!currentAudioText || !audioContextRef.current) {
        stopAudio();
        return;
      }
      
      stopAudio();
      
      try {
        const audioContext = audioContextRef.current;
        const base64Audio = await getTextToSpeech(currentAudioText);
        if (!isMountedRef.current) return;

        const decodedBytes = decode(base64Audio);
        const buffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
        if (!isMountedRef.current) return;
        
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }

        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
        
        audioSourceRef.current = source;

        source.onended = () => {
          if (isMountedRef.current && audioSourceRef.current === source) {
             audioSourceRef.current = null;
          }
        };
      } catch (error) {
        console.error("Error playing intro audio:", error);
      }
    };
    
    // Solo reproducir audio para el primer paso
    if (step === 0) {
      playStepAudio();
    } else {
        stopAudio();
    }

  }, [step, stopAudio]);


  const handleNext = () => {
    if (step < tourSteps.length - 1) {
      setStep(s => s + 1);
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(s => s - 1);
    }
  };

  const handleSkip = () => {
    if (step === 0) {
      audioShouldContinueRef.current = true;
    } else {
      stopAudio();
    }
    onFinish();
  };
  
  const currentStepData = tourSteps[step];
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 md:p-8 flex flex-col relative animate-fade-in-scale">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-green-800">{currentStepData.title}</h2>
          <p className="text-gray-600 text-lg leading-relaxed">{currentStepData.description}</p>
        </div>

        <div className="my-6 flex justify-center items-center gap-4">
          <div className="flex justify-center items-center gap-3">
              {tourSteps.map((_, index) => (
                  <div key={index} className={`h-2.5 w-2.5 rounded-full transition-colors ${step === index ? 'bg-green-600' : 'bg-gray-300'}`}></div>
              ))}
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-4">
          {step > 0 && (
            <button onClick={handlePrev} className="w-full px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-full hover:bg-gray-300 transition">
              Anterior
            </button>
          )}

          {step < tourSteps.length - 1 ? (
            <button onClick={handleNext} className="w-full px-6 py-3 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 transition">
              Siguiente
            </button>
          ) : (
            <button onClick={handleSkip} className="w-full px-6 py-3 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 transition">
              Comenzar
            </button>
          )}
        </div>
        
        <div className="text-center mt-6">
            <button onClick={handleSkip} className="text-sm text-gray-500 hover:underline">
                Saltar Tour
            </button>
        </div>

      </div>
      <style>{`
        @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};