import { GoogleGenerativeAI } from '@google/generative-ai'

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY fehlt in den Umgebungsvariablen')
}

export const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export const MODEL_ID = 'gemini-flash-latest'
