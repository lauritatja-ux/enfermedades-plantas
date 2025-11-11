import React, { useEffect, useState } from 'react';
import { diseaseLibraryData, LibraryEntry } from '../services/diseaseLibraryData';
import { PlantType, DiagnosisResponse } from '../types';
import { CloseIcon, ChevronDownIcon } from './icons';

interface DiseaseLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onGoHome: () => void;
  onGoToHistory: () => void;
}

// Componente para un solo item de la biblioteca
const LibraryItem: React.FC<{ entry: LibraryEntry, isExpanded: boolean, onToggle: () => void }> = ({ entry, isExpanded, onToggle }) => {
  const { enfermedad, diagnostico, tratamiento } = entry.details;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden transition-all duration-300 bg-white shadow-sm">
      <button
        onClick={onToggle}
        className="w-full text-left p-4 flex justify-between items-center bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
        aria-expanded={isExpanded}
      >
        <h4 className="font-semibold text-lg text-green-800">{enfermedad}</h4>
        <ChevronDownIcon className={`w-6 h-6 text-gray-500 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
      {isExpanded && (
        <div className="p-4 border-t border-gray-200 space-y-4 animate-fade-in-down">
          <div>
            <h5 className="font-semibold text-gray-700">Diagnóstico</h5>
            <p className="text-gray-600 mt-1">{diagnostico}</p>
          </div>
          {tratamiento && tratamiento.length > 0 && (
            <div>
              <h5 className="font-semibold text-gray-700">Tratamiento Sugerido</h5>
              <ul className="list-disc list-inside text-gray-600 space-y-1 mt-2">
                {tratamiento.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};


export const DiseaseLibrary: React.FC<DiseaseLibraryProps> = ({ isOpen, onClose, onGoHome, onGoToHistory }) => {
  const [filter, setFilter] = useState<'all' | PlantType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
       if (event.key === 'Escape') {
        onClose();
       }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setFilter('all');
      setExpandedId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const cornDiseases = diseaseLibraryData.filter(d => d.plantType === PlantType.Maiz);
  const peanutDiseases = diseaseLibraryData.filter(d => d.plantType === PlantType.Mani);
  
  const handleToggle = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };
  
  const renderDiseaseList = (diseases: LibraryEntry[]) => (
    <div className="space-y-3">
      {diseases.map((entry) => (
         <LibraryItem 
            key={entry.details.enfermedad}
            entry={entry}
            isExpanded={expandedId === entry.details.enfermedad}
            onToggle={() => handleToggle(entry.details.enfermedad)}
         />
      ))}
    </div>
  );

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity animate-fade-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="fixed top-0 left-0 h-full w-full max-w-md bg-gray-50 shadow-xl z-50 transform transition-transform animate-slide-in-left flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="library-title"
      >
        <header className="p-4 bg-white border-b flex-shrink-0">
            <div className="flex justify-between items-center">
              <h2 id="library-title" className="text-xl font-bold text-gray-800">Biblioteca de Enfermedades</h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200" aria-label="Cerrar biblioteca">
                <CloseIcon />
              </button>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 text-sm font-semibold rounded-full transition ${
                  filter === 'all' ? 'bg-green-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilter(PlantType.Maiz)}
                className={`px-3 py-1 text-sm font-semibold rounded-full transition ${
                  filter === PlantType.Maiz ? 'bg-yellow-500 text-white shadow-sm' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Maíz 🌽
              </button>
              <button
                onClick={() => setFilter(PlantType.Mani)}
                className={`px-3 py-1 text-sm font-semibold rounded-full transition ${
                  filter === PlantType.Mani ? 'bg-amber-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Maní 🥜
              </button>
            </div>
          </header>

          <div className="flex-grow overflow-y-auto p-4 space-y-6">
            {(filter === 'all' || filter === PlantType.Maiz) && (
              <section>
                  <h3 className="text-lg font-bold text-yellow-800 mb-3 ml-1">Enfermedades del Maíz 🌽</h3>
                  {renderDiseaseList(cornDiseases)}
              </section>
            )}
             {(filter === 'all' || filter === PlantType.Mani) && (
              <section>
                  <h3 className="text-lg font-bold text-amber-800 mb-3 ml-1">Enfermedades del Maní 🥜</h3>
                  {renderDiseaseList(peanutDiseases)}
              </section>
            )}
          </div>
          
          <footer className="p-4 border-t bg-white flex-shrink-0 space-y-2">
            <button
              onClick={onGoHome}
              className="w-full px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
            >
              Volver al Inicio
            </button>
            <button
              onClick={onGoToHistory}
              className="w-full px-4 py-2 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition"
            >
              Ver Historial
            </button>
          </footer>
        </div>
      
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes slide-in-left {
            from { transform: translateX(-100%); }
            to { transform: translateX(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-slide-in-left { animation: slide-in-left 0.3s ease-out forwards; }
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-down {
          animation: fade-in-down 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};