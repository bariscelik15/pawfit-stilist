import { GoogleGenAI } from "@google/genai";
import { ActionType, AnimalPreset } from "../types";

const getSystemInstruction = () => {
  return `You are a creative artist specializing in cute animal illustrations and 3D renders. 
  Your task is to take an input image of an object (like clothing, accessory, or tool) and generate an image of a cute animal interacting with it based on the user's request.`;
};

export const generateAnimalImage = async (
  imageBase64: string,
  imageMimeType: string,
  animal: AnimalPreset,
  action: ActionType
): Promise<{ imageUrl: string | null; text: string | null }> => {
  
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Construct a prompt that guides the model to blend the input object with the animal
  const prompt = `
    Generate a high-quality, adorable image of a ${animal.description} (${animal.name}).
    
    The animal must be ${action} the item shown in the input image.
    
    - If the action is "wear", the item should be naturally fitted on the animal (e.g., a hat on head, shirt on body).
    - If the action is "hold", the animal should be holding it with its paws.
    - The style should be a high-quality 3D render, cute, bright lighting, soft fur texture.
    - The item from the input image should be clearly recognizable.
    - Aspect ratio 1:1.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt
          },
          {
            inlineData: {
              data: imageBase64,
              mimeType: imageMimeType
            }
          }
        ]
      }
    });

    let imageUrl: string | null = null;
    let text: string | null = null;

    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        } else if (part.text) {
          text = part.text;
        }
      }
    }

    return { imageUrl, text };

  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};