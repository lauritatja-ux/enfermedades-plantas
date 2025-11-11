import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ImageUploader } from './components/ImageUploader';
import { DiagnosisResult } from './components/DiagnosisResult';
import { Chatbot } from './components/Chatbot';
import { History } from './components/History';
import { DiseaseLibrary } from './components/DiseaseLibrary';
import { Introduction } from './components/Introduction';
import { PlantType, DiagnosisResponse, HistoryEntry } from './types';
import { getPlantDiagnosis, reinitializeChatWithDiagnosis, getTextToSpeech, decode, decodeAudioData } from './services/geminiService';
import { getHistory, saveToHistory, clearHistory as clearHistoryService } from './services/historyService';
import { useOnlineStatus } from './hooks/useOnlineStatus';

export default function App() {
  const [plantType, setPlantType] = useState<PlantType | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [viewingHistoryEntry, setViewingHistoryEntry] = useState<HistoryEntry | null>(null);
  const [shouldAutoplayDiagnosis, setShouldAutoplayDiagnosis] = useState(false);
  
  const isOnline = useOnlineStatus();
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [showIntroduction, setShowIntroduction] = useState(true);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleImageUpload = (imageDataUrl: string) => {
    setImage(imageDataUrl);
    setDiagnosis(null);
    setError(null);
    setViewingHistoryEntry(null);
  };
  
    const handlePlantTypeSelection = useCallback(async (selectedPlantType: PlantType) => {
    setPlantType(selectedPlantType);

    // Fire-and-forget audio playback for selection confirmation
    if (isOnline) {
      try {
          const textToSay = `Analizaremos planta de ${selectedPlantType}`;
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const base64Audio = await getTextToSpeech(textToSay);
          const decodedBytes = decode(base64Audio);
          const buffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
          const source = audioContext.createBufferSource();
          source.buffer = buffer;
          source.connect(audioContext.destination);
          source.start(0);
      } catch (audioError) {
          console.error("No se pudo reproducir el sonido de selección de planta:", audioError);
      }
    }
  }, [isOnline]);

  const handleAnalyzeClick = useCallback(async () => {
    if (!isOnline) {
      setError("Se necesita conexión a internet para analizar la imagen.");
      return;
    }
    if (!image || !plantType) {
      setError('Por favor, selecciona un tipo de planta y sube una imagen.');
      return;
    }

    setLoading(true);
    setDiagnosis(null);
    setError(null);
    setViewingHistoryEntry(null);

    // Fire-and-forget audio playback for "analyzing"
    (async () => {
        try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const base64Audio = await getTextToSpeech('Analizando imagen, por favor espere.');
            const decodedBytes = decode(base64Audio);
            const buffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
            const source = audioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContext.destination);
            source.start(0);
        } catch (audioError) {
            console.error("No se pudo reproducir el sonido de análisis:", audioError);
        }
    })();


    try {
      const base64Image = image.split(',')[1];
      const result = await getPlantDiagnosis(base64Image, plantType);
      setDiagnosis(result);
      if(result) {
        const newEntry: HistoryEntry = {
          id: new Date().toISOString(),
          date: new Date().toISOString(),
          image: image,
          plantType: plantType,
          diagnosis: result,
        };
        const updatedHistory = saveToHistory(newEntry);
        setHistory(updatedHistory);
        reinitializeChatWithDiagnosis(result);
        setShouldAutoplayDiagnosis(true);
      }
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error al analizar la imagen. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [image, plantType, isOnline]);

  const handleNewAnalysis = () => {
    setPlantType(null);
    setImage(null);
    setDiagnosis(null);
    setError(null);
    setLoading(false);
    setViewingHistoryEntry(null);
  };
  
  const toggleHistory = () => setIsHistoryOpen(prev => !prev);
  const toggleLibrary = () => setIsLibraryOpen(prev => !prev);

  const handleViewHistoryEntry = (entry: HistoryEntry) => {
      setViewingHistoryEntry(entry);
      setDiagnosis(entry.diagnosis);
      setImage(entry.image);
      setPlantType(entry.plantType);
      if (entry.diagnosis && isOnline) {
          reinitializeChatWithDiagnosis(entry.diagnosis);
      }
      setIsHistoryOpen(false);
  };

  const handleClearHistory = () => {
      clearHistoryService();
      setHistory([]);
      setIsHistoryOpen(false);
  };
  
  const handleGoToLibrary = () => {
    setIsHistoryOpen(false);
    setIsLibraryOpen(true);
  };

  const handleGoToHistory = () => {
    setIsLibraryOpen(false);
    setIsHistoryOpen(true);
  };
  
  const onAutoplayDone = useCallback(() => setShouldAutoplayDiagnosis(false), []);


  return (
    <div className="relative min-h-screen bg-green-50 font-sans">
      {showIntroduction && <Introduction onFinish={() => setShowIntroduction(false)} />}
      
      <div className={`flex flex-col min-h-screen transition-filter duration-300 ${showIntroduction ? 'blur-sm pointer-events-none' : ''}`}>
        <Header onToggleHistory={toggleHistory} onToggleLibrary={toggleLibrary} onGoHome={handleNewAnalysis} />
        {!isOnline && (
            <div className="bg-yellow-500 text-center text-white p-2 font-semibold shadow-md z-10">
                Estás desconectado. Algunas funciones pueden no estar disponibles.
            </div>
        )}
        <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 flex flex-col items-center">
          <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-6 md:p-8 space-y-6">
            <h1 className="text-3xl md:text-4xl font-bold text-center text-green-800">
              {viewingHistoryEntry ? 'Viendo Diagnóstico Pasado' : 'Detector de Enfermedades en Plantas'}
            </h1>
            <p className="text-center text-gray-600">
              {viewingHistoryEntry 
                ? `Analizado el ${new Date(viewingHistoryEntry.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}`
                : 'Detecta enfermedades en tus cultivos de maíz y maní con una simple foto.'
              }
            </p>
            
            {!plantType && !diagnosis && (
              <div className="text-center space-y-4">
                  <h2 className="text-xl font-semibold text-gray-700">1. Selecciona el tipo de planta</h2>
                  <div className="flex justify-center gap-4">
                      <button onClick={() => handlePlantTypeSelection(PlantType.Maiz)} className="px-8 py-4 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold rounded-full transition-transform transform hover:scale-105 shadow-md text-2xl">Maíz 🌽</button>
                      <button onClick={() => handlePlantTypeSelection(PlantType.Mani)} className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-amber-900 font-bold rounded-full transition-transform transform hover:scale-105 shadow-md text-2xl">Maní 🥜</button>
                  </div>
              </div>
            )}

            {plantType && !diagnosis && (
              <>
                <div className="text-center">
                  <button onClick={() => setPlantType(null)} className="text-sm text-blue-600 hover:underline">Cambiar tipo de planta ({plantType})</button>
                </div>
                <ImageUploader onImageUpload={handleImageUpload} onAnalyze={handleAnalyzeClick} loading={loading} imagePreviewUrl={image} isOnline={isOnline} />
              </>
            )}

            {error && <p className="text-center text-red-500 bg-red-100 p-3 rounded-lg">{error}</p>}
            
            <DiagnosisResult 
              loading={loading} 
              diagnosis={diagnosis} 
              onReset={handleNewAnalysis} 
              image={image}
              shouldAutoplayDiagnosis={shouldAutoplayDiagnosis}
              onAutoplayDone={onAutoplayDone}
            />
          </div>

          <div className="w-full max-w-4xl mt-8">
              <Chatbot diagnosis={diagnosis} isOnline={isOnline} />
          </div>
        </main>
        <Footer />
      </div>
      
      <History 
        isOpen={isHistoryOpen}
        onClose={toggleHistory}
        history={history}
        onView={handleViewHistoryEntry}
        onClear={handleClearHistory}
        onGoHome={handleNewAnalysis}
        onGoToLibrary={handleGoToLibrary}
      />
      <DiseaseLibrary
        isOpen={isLibraryOpen}
        onClose={toggleLibrary}
        onGoHome={handleNewAnalysis}
        onGoToHistory={handleGoToHistory}
      />
    </div>
  );
}