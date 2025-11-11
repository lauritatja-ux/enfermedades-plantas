import { GoogleGenAI, Type, Chat, Modality } from "@google/genai";
import { DiagnosisResponse, PlantType } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY no está configurada. Asegúrate de que la variable de entorno process.env.API_KEY esté disponible.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const diagnosisSchema = {
  type: Type.OBJECT,
  properties: {
    enfermedad: { 
      type: Type.STRING, 
      description: 'Nombre de la enfermedad identificada. Si la planta está sana, indica "Planta Sana". Si no es una planta de maíz o maní, indica "Tipo de planta no reconocido".' 
    },
    diagnostico: { 
      type: Type.STRING, 
      description: 'Descripción detallada de los síntomas y la enfermedad. Si la imagen no es clara, indica "La imagen no es lo suficientemente clara para un diagnóstico".' 
    },
    tratamiento: {
      type: Type.ARRAY,
      description: 'Pasos o métodos de tratamiento recomendados, cada uno como un elemento separado en la lista. Si no hay enfermedad, la lista puede estar vacía.',
      items: { type: Type.STRING }
    }
  },
  required: ['enfermedad', 'diagnostico', 'tratamiento']
};

export async function getPlantDiagnosis(base64Image: string, plantType: PlantType): Promise<DiagnosisResponse> {
  const prompt = `Eres un agrónomo experto en fitopatología de ${plantType}. Analiza la imagen de la hoja de la planta proporcionada. Identifica la enfermedad, proporciona un diagnóstico detallado y sugiere un plan de tratamiento con puntos separados. Responde estrictamente en formato JSON según el esquema.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: diagnosisSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedResponse = JSON.parse(jsonText);
    
    return parsedResponse as DiagnosisResponse;

  } catch (error) {
    console.error("Error al obtener el diagnóstico de Gemini:", error);
    throw new Error("No se pudo obtener una respuesta del servicio de IA.");
  }
}

export async function getTextToSpeech(text: string): Promise<string> {
  if (!text) return '';
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
        },
      },
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("La respuesta de la API no contenía datos de audio.");
    }
    return base64Audio;
  } catch (error) {
    console.error("Error al generar audio desde texto:", error);
    throw new Error("No se pudo convertir el texto a voz.");
  }
}

let chatInstance: Chat | null = null;

const chatConfig = {
    model: 'gemini-2.5-flash',
    config: {
        systemInstruction: 'Eres un chatbot de asistencia agronómica especializado en enfermedades de plantas de maíz y maní. Responde a las preguntas del usuario sobre diagnósticos, tratamientos y cuidado de estas plantas. Ten en cuenta el historial de la conversación para dar respuestas más contextuales. Sé conciso, útil y responde siempre en español.',
    },
};

export function getChatInstance(): Chat {
    if (!chatInstance) {
        chatInstance = ai.chats.create(chatConfig);
    }
    return chatInstance;
}

export function reinitializeChatWithDiagnosis(diagnosis: DiagnosisResponse) {
    const history = [
        {
            role: "user",
            parts: [{ text: `Contexto para nuestra conversación: Acabo de recibir un diagnóstico para mi planta. Enfermedad: "${diagnosis.enfermedad}". Diagnóstico: "${diagnosis.diagnostico}". Tratamiento sugerido: "${diagnosis.tratamiento.join('; ')}". A partir de ahora, basa tus respuestas en este contexto.` }]
        },
        {
            role: "model",
            parts: [{ text: `Entendido. He registrado el diagnóstico de "${diagnosis.enfermedad}". Estoy listo para responder tus preguntas sobre el diagnóstico o el tratamiento.` }]
        }
    ];
    chatInstance = ai.chats.create({ ...chatConfig, history });
}


export async function sendMessageToChat(message: string): Promise<string> {
    const chat = getChatInstance();
    try {
        const response = await chat.sendMessage({ message });
        return response.text;
    } catch (error) {
        console.error("Error al enviar mensaje al chat de Gemini:", error);
        throw new Error("No se pudo obtener una respuesta del chatbot.");
    }
}

export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}