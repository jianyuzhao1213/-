
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { DirectorVision } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const analyzeReferenceImage = async (base64Image: string): Promise<DirectorVision> => {
  const model = "gemini-3-pro-preview";
  
  const systemInstruction = `
    You are an award-winning trailer director and storyboard artist. 
    Analyze the provided image and expand it into a 10-20 second cinematic sequence.
    Strictly follow the continuity rules: same subjects, same clothing, same lighting, same environment.
    Only camera angles, movement, and performance/action change.
    
    Output JSON format only.
  `;

  const prompt = `
    Analyze this reference image and provide:
    1. Scene Breakdown (Subjects, Environment, Visual Anchors)
    2. Theme & Story (Theme, Logline, Emotional Arc - 4 nodes)
    3. Cinematic Approach (Progression, Movement, Lens Suggestions, Light/Color)
    4. Keyframe List (9-12 frames) with details for AI video generation.
    
    Ensure keyframes include:
    - 1 Wide established shot
    - 1 Close-up
    - 1 Macro/Extreme detail
    - 1 Impact shot (Low/High angle)
  `;

  const schema = {
    type: Type.OBJECT,
    properties: {
      breakdown: {
        type: Type.OBJECT,
        properties: {
          subjects: { type: Type.STRING },
          environment: { type: Type.STRING },
          anchors: { type: Type.STRING }
        },
        required: ["subjects", "environment", "anchors"]
      },
      themeStory: {
        type: Type.OBJECT,
        properties: {
          theme: { type: Type.STRING },
          logline: { type: Type.STRING },
          arc: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["theme", "logline", "arc"]
      },
      approach: {
        type: Type.OBJECT,
        properties: {
          progression: { type: Type.STRING },
          movement: { type: Type.STRING },
          lensExposure: { type: Type.STRING },
          lightColor: { type: Type.STRING }
        },
        required: ["progression", "movement", "lensExposure", "lightColor"]
      },
      keyframes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            duration: { type: Type.NUMBER },
            type: { type: Type.STRING },
            composition: { type: Type.STRING },
            action: { type: Type.STRING },
            camera: { type: Type.STRING },
            lens: { type: Type.STRING },
            lighting: { type: Type.STRING },
            sound: { type: Type.STRING }
          },
          required: ["id", "duration", "type", "composition", "action", "camera", "lens", "lighting"]
        }
      }
    },
    required: ["breakdown", "themeStory", "approach", "keyframes"]
  };

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { inlineData: { data: base64Image.split(",")[1], mimeType: "image/jpeg" } },
          { text: prompt }
        ]
      }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  return JSON.parse(response.text);
};

export const generateMasterContactSheet = async (vision: DirectorVision, base64Ref: string): Promise<string> => {
  const model = "gemini-3-pro-image-preview";
  
  const prompt = `
    A professional cinematic storyboard contact sheet grid (3x4) based on a movie trailer. 
    Consistent style: ${vision.approach.lightColor}. 
    Subjects: ${vision.breakdown.subjects}. 
    Environment: ${vision.breakdown.environment}.
    Each frame shows a different shot type from: ${vision.keyframes.map(k => k.type).join(", ")}.
    High-end photography, 35mm film grain, anamorphic flares, deep shadows.
    The frames are arranged in a clean grid with numbered labels at the bottom of each frame.
    Reference the lighting and mood of the provided image.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Ref.split(",")[1], mimeType: "image/jpeg" } },
        { text: prompt }
      ]
    },
    config: {
      imageConfig: { aspectRatio: "16:9", imageSize: "2K" }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to generate contact sheet");
};
