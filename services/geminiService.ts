
import { GoogleGenAI, Type } from "@google/genai";
import { Student } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const studentSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING, description: 'A unique identifier for the student.' },
    name: { type: Type.STRING, description: "The student's full name." },
    major: { type: Type.STRING, description: "The student's academic major." },
    enrollmentYear: { type: Type.INTEGER, description: 'The year the student enrolled.' },
    photoUrl: { type: Type.STRING, description: 'A placeholder image URL from picsum.photos with size 200x200.' },
  },
  required: ['id', 'name', 'major', 'enrollmentYear', 'photoUrl'],
};

export const generateInitialRoster = async (): Promise<Student[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "Generate a realistic class roster of 12 fictional university students. Ensure each student has a unique ID, a full name, a plausible academic major, an enrollment year between 2020 and 2024, and a unique placeholder image URL from picsum.photos of size 200x200.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: studentSchema,
        },
      },
    });

    const jsonText = response.text;
    const students: Student[] = JSON.parse(jsonText);
    return students;
  } catch (error) {
    console.error("Error generating initial roster:", error);
    throw new Error("Failed to fetch roster from Gemini API.");
  }
};

export const generateKudo = async (name: string, major: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a short, encouraging, and positive one-sentence kudo or compliment for a student named ${name} who is majoring in ${major}. Keep it under 20 words.`,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating kudo:", error);
    throw new Error("Failed to generate kudo from Gemini API.");
  }
};
