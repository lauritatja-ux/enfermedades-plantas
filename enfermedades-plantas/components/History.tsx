import React, { useEffect, useState } from 'react';
import { HistoryEntry } from '../types';
import { CloseIcon } from './icons';

interface HistoryProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryEntry[];
  onView: (entry: HistoryEntry) => void;
  onClear: () => void;
  onGoHome: () => void;
  onGoToLibrary: () => void;
}

export const History: React.FC<HistoryProps> = ({ isOpen, onClose, history, onView, onClear, onGoHome, onGoToLibrary }) => {
  const [filter, setFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  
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
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClear = () => {
    if (window.confirm('¿Estás seguro de que deseas borrar todo el historial? Esta acción no se puede deshacer.')) {
      onClear();
    }
  };
  
  const getFilteredHistory = () => {
    if (filter === 'all') return history;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (filter) {
      case 'today':
        return history.filter(entry => new Date(entry.date) >= today);
      case 'week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay()); // Asume que la semana empieza el domingo
        return history.filter(entry => new Date(entry.date) >= startOfWeek);
      case 'month':
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return history.filter(entry => new Date(entry.date) >= startOfMonth);
      default:
        return history;
    }
  };

  const filteredHistory = getFilteredHistory();
  const filterLabels = { all: 'Todos', today: 'Hoy', week: 'Esta Semana', month: 'Este Mes' };


  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity animate-fade-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl z-50 transform transition-transform animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
      >
        <div className="flex flex-col h-full">
          <header className="p-4 bg-gray-100 border-b flex justify-between items-center flex-shrink-0">
            <h2 id="history-title" className="text-xl font-bold text-gray-800">Historial de Diagnósticos</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200" aria-label="Cerrar historial">
              <CloseIcon />
            </button>
          </header>
          
          <div className="p-3 bg-gray-100 border-b">
            <div className="flex justify-around gap-2">
              {(Object.keys(filterLabels) as Array<keyof typeof filterLabels>).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex-1 px-2 py-1 text-sm font-semibold rounded-md transition ${
                    filter === f
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'bg-white text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filterLabels[f]}
                </button>
              ))}
            </div>
          </div>


          <div className="flex-grow overflow-y-auto p-4 space-y-3">
            {filteredHistory.length === 0 ? (
              <p className="text-center text-gray-500 mt-8">
                {history.length === 0
                  ? 'No hay diagnósticos guardados.'
                  : 'No hay diagnósticos que coincidan con este filtro.'
                }
              </p>
            ) : (
              filteredHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-4 p-3 rounded-lg cursor-pointer hover:bg-gray-100 transition"
                  onClick={() => onView(entry)}
                  role="button"
                  tabIndex={0}
                  onKeyPress={(e) => e.key === 'Enter' && onView(entry)}
                >
                  <img src={entry.image} alt={`Planta de ${entry.plantType}`} className="w-16 h-16 rounded-md object-cover shadow-sm flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{entry.diagnosis.enfermedad}</p>
                    <p className="text-sm text-gray-500">{new Date(entry.date).toLocaleString('es-ES')}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <footer className="p-4 border-t bg-gray-50 flex-shrink-0 space-y-2">
            <button
              onClick={() => {
                onClose();
                onGoHome();
              }}
              className="w-full px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
            >
              Volver al Inicio
            </button>
             <button
              onClick={onGoToLibrary}
              className="w-full px-4 py-2 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition"
            >
              Ver Biblioteca
            </button>
            {history.length > 0 && (
              <button
                onClick={handleClear}
                className="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition"
              >
                Borrar Historial
              </button>
            )}
          </footer>
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes slide-in-right {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-slide-in-right { animation: slide-in-right 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};