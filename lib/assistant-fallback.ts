import type { AssistantLanguage } from '@/lib/types'

export function createAssistantFallback(input: {
  language: AssistantLanguage
  city: string
  aqi: number | null
  statusLabel: string
}) {
  const severe = input.aqi !== null && input.aqi > 150
  if (input.language === 'hi') {
    return severe
      ? `${input.city} में अभी US AQI ${input.aqi} है। बाहर मेहनत वाला व्यायाम करने से बचें और निकलने से पहले स्थानीय सलाह देखें। यह सामान्य जानकारी है, चिकित्सा सलाह नहीं।`
      : `${input.city} में अभी US AQI ${input.aqi ?? 'उपलब्ध नहीं'} है। लंबे समय तक बाहर रहने से पहले स्थिति फिर जाँचें। यह सामान्य जानकारी है, चिकित्सा सलाह नहीं।`
  }
  if (input.language === 'hinglish') {
    return severe
      ? `${input.city} mein abhi US AQI ${input.aqi} hai. Outdoor strenuous exercise se bachein aur bahar jaane se pehle local advisories check karein. Yeh general guidance hai, medical advice nahi.`
      : `${input.city} mein abhi US AQI ${input.aqi ?? 'available nahi'} hai. Lambi outdoor activity se pehle conditions phir check karein. Yeh general guidance hai, medical advice nahi.`
  }
  return severe
    ? `The current ${input.statusLabel.toLowerCase()} reading in ${input.city} is ${input.aqi} US AQI. Keep strenuous exercise indoors and check local advisories before going out. This is general guidance, not medical advice.`
    : `The current reading in ${input.city} is ${input.aqi ?? 'unavailable'} US AQI. Check conditions again before a long outdoor activity. This is general guidance, not medical advice.`
}
