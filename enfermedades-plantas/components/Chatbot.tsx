import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, DiagnosisResponse } from '../types';
import { sendMessageToChat } from '../services/geminiService';
import { SendIcon, CloseIcon } from './icons';

interface ChatbotProps {
    diagnosis: DiagnosisResponse | null;
    isOnline: boolean;
}

export const Chatbot: React.FC<ChatbotProps> = ({ diagnosis, isOnline }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const processedDiagnosisRef = useRef<string | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages, isOpen]);

    useEffect(() => {
        if (diagnosis && diagnosis.enfermedad !== processedDiagnosisRef.current) {
            if (isOnline) {
                const botMessage: ChatMessage = { 
                    sender: 'bot', 
                    text: `He visto el diagnóstico de "${diagnosis.enfermedad}". ¿Cómo puedo ayudarte con esto?`, 
                    id: Date.now() 
                };
                setMessages([botMessage]);
            } else {
                setMessages([]);
            }
            processedDiagnosisRef.current = diagnosis.enfermedad;
            setIsOpen(true);
        }
    }, [diagnosis, isOnline]);

    const handleSend = async () => {
        if (input.trim() === '' || loading || !isOnline) return;

        const userMessage: ChatMessage = { sender: 'user', text: input, id: Date.now() };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const botResponseText = await sendMessageToChat(input);
            const botMessage: ChatMessage = { sender: 'bot', text: botResponseText, id: Date.now() + 1 };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            const errorMessage: ChatMessage = { sender: 'bot', text: 'Lo siento, no pude procesar tu pregunta. Intenta de nuevo.', id: Date.now() + 1 };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };
    
    if(!isOpen) {
        return (
            <div className="fixed bottom-4 right-4 z-50">
                <button 
                    onClick={() => setIsOpen(true)}
                    className="bg-green-600 text-white rounded-full p-4 shadow-lg hover:bg-green-700 transition-transform transform hover:scale-110"
                    aria-label="Abrir chat"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.839 8.839 0 01-4.432-1.22l-1.428.477a1 1 0 01-1.226-1.226l.477-1.428A8.839 8.839 0 012 10c0-4.418 4.477-8 10-8s8 3.582 8 7zM4.706 14.707a7.034 7.034 0 003.747 2.062l.14-.42a1 1 0 011.232-.734l.288.115a6.975 6.975 0 004.887-4.887l-.115-.288a1 1 0 01.734-1.232l.42-.14a7.034 7.034 0 00-2.062-3.747L13.293 6.707a1 1 0 010-1.414l-1.586-1.586a1 1 0 01-1.414 0L8.707 5.293a1 1 0 01-1.414 0L6.707 3.293a1 1 0 010 1.414l1.586 1.586a1 1 0 010 1.414L6.293 9.293a1 1 0 01-1.414 0L3.293 7.707a1 1 0 01-1.414 0L.293 9.293a1 1 0 010 1.414l1.586 1.586a1 1 0 011.414 0l1.586-1.586a1 1 0 011.414 0l1.414 1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        )
    }

    return (
        <div className="fixed bottom-0 right-0 sm:bottom-4 sm:right-4 w-full sm:w-96 h-[70%] sm:h-auto sm:max-h-[600px] flex flex-col bg-white rounded-t-lg sm:rounded-lg shadow-2xl z-50">
            <header className="bg-green-700 text-white p-4 flex justify-between items-center rounded-t-lg sm:rounded-t-lg">
                <h3 className="font-bold text-lg">Asistente Agronómico</h3>
                <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-green-600 rounded-full" aria-label="Cerrar chat">
                    <CloseIcon className="h-6 w-6" />
                </button>
            </header>
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                {!isOnline && messages.length === 0 && (
                     <div className="text-center p-4 text-gray-500 bg-gray-100 rounded-lg">
                        El Asistente Agronómico no está disponible sin conexión.
                    </div>
                )}
                {messages.map(msg => (
                    <div key={msg.id} className={`flex my-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`rounded-2xl p-3 max-w-xs ${msg.sender === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start my-2">
                         <div className="bg-gray-200 text-gray-800 rounded-2xl p-3 max-w-xs rounded-bl-none">
                            <span className="animate-pulse">...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-2 border-t flex">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={isOnline ? "Haz una pregunta..." : "Chat no disponible"}
                    className="flex-1 border rounded-l-full p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    disabled={loading || !isOnline}
                />
                <button onClick={handleSend} disabled={loading || !isOnline} className="bg-green-600 text-white px-5 rounded-r-full hover:bg-green-700 disabled:bg-gray-400">
                    <SendIcon />
                </button>
            </div>
        </div>
    );
};