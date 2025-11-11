import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DiagnosisResponse } from '../types';
import { Spinner } from './Spinner';
import { getTextToSpeech, decode, decodeAudioData } from '../services/geminiService';
import { SoundIcon, PauseIcon, PlayIcon, ChevronDownIcon, WhatsAppIcon } from './icons';

interface DiagnosisResultProps {
  loading: boolean;
  diagnosis: DiagnosisResponse | null;
  onReset: () => void;
  image: string | null;
  shouldAutoplayDiagnosis?: boolean;
  onAutoplayDone?: () => void;
}

export const DiagnosisResult: React.FC<DiagnosisResultProps> = ({ 
  loading, 
  diagnosis, 
  onReset, 
  image, 
  shouldAutoplayDiagnosis = false, 
  onAutoplayDone = () => {} 
}) => {
  const [isDiagnosisOpen, setIsDiagnosisOpen] = useState(false);
  const [isTreatmentOpen, setIsTreatmentOpen] = useState(false);
  const [highlightAccordions, setHighlightAccordions] = useState(false);

  type AudioSection = 'enfermedad' | 'diagnostico' | 'tratamiento';
  type AudioStatus = 'stopped' | 'loading' | 'playing' | 'paused';
  
  const [audioState, setAudioState] = useState<{ section: AudioSection | null; status: AudioStatus }>({ section: null, status: 'stopped' });
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferCacheRef = useRef<Partial<Record<AudioSection, AudioBuffer>>>({});

  const stopAudio = useCallback(() => {
    if (audioSourceRef.current) {
      audioSourceRef.current.onended = null;
      try {
        audioSourceRef.current.stop();
      } catch (e) {
        // Ignorar el error, puede ocurrir si ya está detenido o el contexto está cerrado.
      }
      audioSourceRef.current = null;
    }
    if (audioContextRef.current?.state === 'running') {
        audioContextRef.current.suspend();
    }
    setAudioState({ section: null, status: 'stopped' });
  }, []);

  // Efecto para manejar el ciclo de vida del AudioContext y la limpieza al desmontar.
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

    return () => {
      // Esta función de limpieza es la fuente única de verdad para detener y limpiar el audio al desmontar.
      stopAudio();
      audioContextRef.current?.close().catch(e => console.warn("Error al cerrar el contexto de audio:", e));
      audioContextRef.current = null;
    };
  }, [stopAudio]);

  // Efecto para detener el audio y activar el resaltado cuando cambia la prop de diagnóstico.
  useEffect(() => {
    stopAudio();
    audioBufferCacheRef.current = {}; // Reinicia el caché para el nuevo diagnóstico.
    if (diagnosis) {
      setHighlightAccordions(true); // Activa el resaltado al recibir un nuevo diagnóstico
    }
  }, [diagnosis, stopAudio]);


  const handlePlayPause = useCallback(async (section: AudioSection, text: string) => {
    const audioContext = audioContextRef.current;
    if (!audioContext || !text) return;

    if (audioState.section === section) {
      if (audioState.status === 'playing') {
        audioContext.suspend();
        setAudioState(prev => ({ ...prev, status: 'paused' }));
      } else if (audioState.status === 'paused') {
        audioContext.resume();
        setAudioState(prev => ({ ...prev, status: 'playing' }));
      }
    } else {
      if (audioState.status !== 'stopped') {
        stopAudio();
      }
      setAudioState({ section, status: 'loading' });
      try {
        let buffer = audioBufferCacheRef.current[section];
        if (!buffer) {
          const base64Audio = await getTextToSpeech(text);
          const decodedBytes = decode(base64Audio);
          buffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
          audioBufferCacheRef.current[section] = buffer;
        }
        
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }

        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
        
        audioSourceRef.current = source;
        setAudioState({ section, status: 'playing' });

        source.onended = () => {
          if (audioSourceRef.current === source) {
            stopAudio();
          }
        };
      } catch (error) {
        console.error("Error al reproducir audio:", error);
        alert("No se pudo reproducir el audio.");
        stopAudio();
      }
    }
  }, [audioState.section, audioState.status, stopAudio]);
  
  useEffect(() => {
      if (shouldAutoplayDiagnosis && diagnosis?.enfermedad) {
          // A short delay to let the UI animations finish
          const timer = setTimeout(() => {
              handlePlayPause('enfermedad', diagnosis.enfermedad);
              onAutoplayDone();
          }, 300);
          return () => clearTimeout(timer);
      }
  }, [shouldAutoplayDiagnosis, diagnosis, handlePlayPause, onAutoplayDone]);
  
  const handleShareToWhatsApp = () => {
    if (!diagnosis) return;

    const shareText = `*Diagnóstico de mi planta:*\n\n*Enfermedad:* ${diagnosis.enfermedad}\n\n*Diagnóstico:* ${diagnosis.diagnostico}\n\n*Tratamiento Sugerido:*\n${diagnosis.tratamiento.map(step => `• ${step}`).join('\n')}\n\n---\nAnalizado con el Detector de Enfermedades J.E.M.A.`;

    const encodedText = encodeURIComponent(shareText);
    const whatsappUrl = `https://wa.me/?text=${encodedText}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const renderAudioButton = (section: AudioSection, text: string) => {
    if(!text) return null;

    const isCurrentSection = audioState.section === section;
    const isPlaying = isCurrentSection && audioState.status === 'playing';

    let icon = <SoundIcon className={isPlaying ? 'h-6 w-6 animate-pulse-slow' : 'h-6 w-6'} />;
    let label = `Reproducir ${section}`;

    if (isCurrentSection) {
      if (audioState.status === 'loading') {
        icon = <Spinner />;
        label = `Cargando ${section}`;
      } else if (audioState.status === 'playing') {
        icon = <PauseIcon className="h-6 w-6 animate-pulse-slow" />;
        label = `Pausar ${section}`;
      } else if (audioState.status === 'paused') {
        icon = <PlayIcon />;
        label = `Reanudar ${section}`;
      }
    }

    return (
      <button
        onClick={(e) => { e.stopPropagation(); handlePlayPause(section, text); }}
        className="p-2 rounded-full text-green-600 hover:bg-green-100 transition-transform duration-200 ease-in-out hover:scale-110 disabled:opacity-50"
        disabled={audioState.status === 'loading' && !isCurrentSection}
        aria-label={label}
      >
        {icon}
      </button>
    );
  };
  
  if (loading) {
    return (
      <div className="text-center p-8">
        <Spinner />
        <p className="mt-4 text-lg font-semibold text-gray-600">Analizando... esto puede tardar unos segundos.</p>
      </div>
    );
  }

  if (!diagnosis) return null;
  
  const isHealthy = diagnosis.enfermedad?.toLowerCase().includes('sana');
  const isUnrecognized = diagnosis.enfermedad?.toLowerCase().includes('no reconocido');
  const isUnclear = diagnosis.diagnostico?.toLowerCase().includes('no es lo suficientemente clara');

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 animate-fade-in">
       <style>{`
        @keyframes heartbeat {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(22, 163, 74, 0); /* green-600 */
          }
          50% {
            transform: scale(1.02);
            box-shadow: 0 0 0 10px rgba(22, 163, 74, 0.3); /* green-600 con opacidad */
          }
        }
        .animate-heartbeat {
          animation: heartbeat 1.5s infinite ease-in-out;
        }
      `}</style>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Resultado del Diagnóstico</h2>
          {image && (
            <div className="mb-4">
              <img src={image} alt="Planta analizada" className="rounded-lg shadow-md max-h-80 w-auto mx-auto" />
            </div>
          )}
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
            <h3 className={`text-xl font-bold ${isHealthy ? 'text-green-600' : isUnrecognized || isUnclear ? 'text-yellow-600' : 'text-red-600'}`}>
              {diagnosis.enfermedad}
            </h3>
            {renderAudioButton('enfermedad', diagnosis.enfermedad)}
          </div>
          
          <div className={`border border-green-300 rounded-lg bg-green-100 transition-shadow ${highlightAccordions ? 'animate-heartbeat' : ''}`}>
            <div
              className="flex justify-between items-center cursor-pointer p-3 hover:bg-green-200"
              onClick={() => {
                  setIsDiagnosisOpen(!isDiagnosisOpen);
                  setHighlightAccordions(false);
              }}
              role="button"
              aria-expanded={isDiagnosisOpen}
            >
              <h4 className="font-semibold text-gray-700">Diagnóstico</h4>
              <div className="flex items-center gap-2">
                {renderAudioButton('diagnostico', diagnosis.diagnostico)}
                <ChevronDownIcon className={`transform transition-transform text-green-600 ${isDiagnosisOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
            {isDiagnosisOpen && (
              <div className="p-3 border-t border-green-300">
                <p className="text-gray-600">{diagnosis.diagnostico}</p>
              </div>
            )}
          </div>

          {!isHealthy && !isUnrecognized && !isUnclear && diagnosis.tratamiento?.length > 0 && (
            <div className={`border border-green-300 rounded-lg bg-green-100 transition-shadow ${highlightAccordions ? 'animate-heartbeat' : ''}`}>
              <div
                className="flex justify-between items-center cursor-pointer p-3 hover:bg-green-200"
                onClick={() => {
                    setIsTreatmentOpen(!isTreatmentOpen);
                    setHighlightAccordions(false);
                }}
                role="button"
                aria-expanded={isTreatmentOpen}
              >
                <h4 className="font-semibold text-gray-700">Tratamiento Sugerido</h4>
                <div className="flex items-center gap-2">
                  {renderAudioButton('tratamiento', diagnosis.tratamiento.join('. '))}
                  <ChevronDownIcon className={`transform transition-transform text-green-600 ${isTreatmentOpen ? 'rotate-180' : ''}`} />
                </div>
              </div>
              {isTreatmentOpen && (
                <div className="p-3 border-t border-green-300">
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    {diagnosis.tratamiento.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
        <button
          onClick={() => {
            stopAudio();
            onReset();
          }}
          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full text-lg transition-transform transform hover:scale-105 shadow-lg"
        >
          Analizar Otra Planta
        </button>
        <button
            onClick={handleShareToWhatsApp}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-full transition-transform transform hover:scale-105 shadow-lg"
            aria-label="Compartir en WhatsApp"
        >
            <WhatsAppIcon />
            Compartir en WhatsApp
        </button>
      </div>
    </div>
  );
};