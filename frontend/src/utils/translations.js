export const LOCALES = [
  { code: 'en-US', label: 'English' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'ta-IN', label: 'Tamil' }
];

export const TRANSLATIONS = {
  ONE: ['One', 'एक', 'Uno', 'Un', 'ஒன்று'],
  TWO: ['Two', 'दो', 'Dos', 'Deux', 'இரண்டு'],
  THREE: ['Three', 'तीन', 'Tres', 'Trois', 'மூன்று'],
  FOUR: ['Four', 'चार', 'Cuatro', 'Quatre', 'நான்கு'],
  FIVE: ['Five', 'पाँच', 'Cinco', 'Cinq', 'ஐந்து'],
  SIX: ['Six', 'छह', 'Seis', 'Six', 'ஆறு'],
  SEVEN: ['Seven', 'सात', 'Siete', 'Sept', 'ஏழு'],
  EIGHT: ['Eight', 'आठ', 'Ocho', 'Huit', 'எட்டு'],
  NINE: ['Nine', 'नौ', 'Nueve', 'Neuf', 'ஒன்பது'],
  TEN: ['Ten', 'दस', 'Diez', 'Dix', 'பத்து'],
  HI: ['Hi', 'नमस्ते', 'Hola', 'Salut', 'வணக்கம்'],
  HELLO: ['Hello', 'नमस्ते', 'Hola', 'Bonjour', 'வணக்கம்'],
  BYE: ['Bye', 'अलविदा', 'Adiós', 'Au revoir', 'பிரியாவிடை'],
  HOW_ARE_YOU: ['How are you?', 'आप कैसे हैं?', '¿Cómo estás?', 'Comment ça va ?', 'நீங்கள் எப்படி இருக்கிறீர்கள்?'],
  FINE: ['I am fine', 'मैं ठीक हूँ', 'Estoy bien', 'Je vais bien', 'நான் நலமாக இருக்கிறேன்'],
  GOOD_MORNING: ['Good morning', 'सुप्रभात', 'Buenos días', 'Bonjour', 'காலை வணக்கம்'],
  NICE_TO_MEET_YOU: ['Nice to meet you', 'आपसे मिलकर अच्छा लगा', 'Mucho gusto', 'Enchanté', 'உங்களை சந்தித்ததில் மகிழ்ச்சி'],
  THANK_YOU: ['Thank you', 'धन्यवाद', 'Gracias', 'Merci', 'நன்றி'],
  PLEASE: ['Please', 'कृपया', 'Por favor', 'S’il vous plaît', 'தயவுசெய்து'],
  SORRY: ['Sorry', 'माफ़ कीजिए', 'Lo siento', 'Désolé', 'மன்னிக்கவும்'],
  YES: ['Yes', 'हाँ', 'Sí', 'Oui', 'ஆம்'],
  NO: ['No', 'नहीं', 'No', 'Non', 'இல்லை'],
  HELP: ['Help', 'मदद', 'Ayuda', 'Aide', 'உதவி'],
  I_LOVE_YOU: ['I love you', 'मुझे तुमसे प्यार है', 'Te quiero', 'Je t’aime', 'நான் உன்னை நேசிக்கிறேன்'],
  PEACE: ['Peace', 'शांति', 'Paz', 'Paix', 'அமைதி'],
  OK: ['OK', 'ठीक है', 'Vale', 'D’accord', 'சரி']
};

export function translateSignKey(key, lang = 'en-US') {
  if (!key) return '';
  const upper = key.toUpperCase();
  const idx = LOCALES.findIndex((l) => l.code === lang);
  if (TRANSLATIONS[upper]) {
    return TRANSLATIONS[upper][idx >= 0 ? idx : 0];
  }
  return upper.replace(/_/g, ' ');
}
