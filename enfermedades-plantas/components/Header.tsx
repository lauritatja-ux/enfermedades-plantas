import React, { useState, useEffect } from 'react';
import { HistoryIcon, BookIcon, HomeIcon } from './icons';

interface HeaderProps {
    onToggleHistory: () => void;
    onToggleLibrary: () => void;
    onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleHistory, onToggleLibrary, onGoHome }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES');
  };

  return (
    <header className="bg-green-700 text-white shadow-md w-full">
      <div className="container mx-auto flex justify-between items-center p-4">
        <div className="flex items-center gap-2">
            <button 
                onClick={onGoHome} 
                aria-label="Ir al inicio" 
                className="p-2 rounded-full hover:bg-green-600 transition-transform duration-200 ease-in-out hover:scale-110"
            >
                <HomeIcon />
            </button>
            <button 
                onClick={onToggleHistory} 
                aria-label="Ver historial" 
                className="p-2 rounded-full hover:bg-green-600 transition-transform duration-200 ease-in-out hover:scale-110"
            >
                <HistoryIcon />
            </button>
             <button 
                onClick={onToggleLibrary} 
                aria-label="Biblioteca de enfermedades" 
                className="p-2 rounded-full hover:bg-green-600 transition-transform duration-200 ease-in-out hover:scale-110"
            >
                <BookIcon />
            </button>
            <div className="text-left text-sm ml-2">
              <div>{formatDate(currentTime)}</div>
              <div>{formatTime(currentTime)}</div>
            </div>
        </div>
        <div className="text-right text-2xl font-bold tracking-widest">
          J.E.M.A.
        </div>
      </div>
    </header>
  );
};