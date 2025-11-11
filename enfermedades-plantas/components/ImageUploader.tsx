import React, { useRef } from 'react';
import { CameraIcon, UploadIcon } from './icons';

interface ImageUploaderProps {
  onImageUpload: (imageDataUrl: string) => void;
  onAnalyze: () => void;
  loading: boolean;
  imagePreviewUrl: string | null;
  isOnline: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, onAnalyze, loading, imagePreviewUrl, isOnline }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          onImageUpload(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  const triggerFileInput = (capture: boolean = false) => {
    if(fileInputRef.current) {
        if(capture) {
            fileInputRef.current.setAttribute('capture', 'environment');
        } else {
            fileInputRef.current.removeAttribute('capture');
        }
        fileInputRef.current.click();
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center space-y-4">
      <h2 className="text-xl font-semibold text-gray-700">2. Sube o toma una foto</h2>
      
      {imagePreviewUrl && (
          <div className="my-4 flex justify-center">
              <img src={imagePreviewUrl} alt="Vista previa de la planta" className="max-h-64 w-auto rounded-lg shadow-md" />
          </div>
      )}

      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
            onClick={() => triggerFileInput(false)}
            className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-full transition-transform transform hover:scale-105 shadow-md disabled:bg-gray-400"
            disabled={loading}
        >
            <UploadIcon />
            {imagePreviewUrl ? 'Cambiar Archivo' : 'Subir Archivo'}
        </button>
        <button
            onClick={() => triggerFileInput(true)}
            className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-full transition-transform transform hover:scale-105 shadow-md disabled:bg-gray-400"
            disabled={loading}
        >
            <CameraIcon />
            {imagePreviewUrl ? 'Tomar otra Foto' : 'Tomar Foto'}
        </button>
      </div>

      {imagePreviewUrl && (
        <div className="mt-6 flex flex-col items-center">
            <p className="text-green-600 font-semibold mb-4">¡Imagen cargada! Lista para analizar.</p>
            <button
                onClick={onAnalyze}
                disabled={loading || !imagePreviewUrl || !isOnline}
                className="w-full max-w-xs px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-full text-lg transition-transform transform hover:scale-105 shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                {loading ? 'Analizando...' : isOnline ? 'Analizar Imagen' : 'Se necesita conexión'}
            </button>
            {!isOnline && <p className="text-sm text-gray-500 mt-2">El análisis de imágenes requiere una conexión a internet.</p>}
        </div>
      )}
    </div>
  );
};