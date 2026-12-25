/** Partial interface translation: navigation, page titles and the patient status screen. */
import { useStore } from '../store/useStore';
import type { Language } from '../types';

const T: Record<string, [hi: string, mr: string]> = {
  Workspace: ['कार्यक्षेत्र', 'कार्यक्षेत्र'],
  Management: ['प्रबंधन', 'व्यवस्थापन'],
  Support: ['सहायता', 'मदत'],
  Overview: ['अवलोकन', 'आढावा'],
  'Patient Registration': ['रोगी पंजीकरण', 'रुग्ण नोंदणी'],
  'Live Queue': ['लाइव कतार', 'थेट रांग'],
  'Triage Review': ['ट्राइएज समीक्षा', 'ट्रायेज तपासणी'],
  Departments: ['विभाग', 'विभाग'],
  'Patient Records': ['रोगी रिकॉर्ड', 'रुग्ण नोंदी'],
  Analytics: ['विश्लेषण', 'विश्लेषण'],
  'Activity Logs': ['गतिविधि लॉग', 'कृती नोंदी'],
  Settings: ['सेटिंग्स', 'सेटिंग्ज'],
  'Help & Documentation': ['सहायता और दस्तावेज़', 'मदत व माहिती'],
  'Your token': ['आपका टोकन', 'तुमचा टोकन'],
  Department: ['विभाग', 'विभाग'],
  Review: ['समीक्षा', 'तपासणी'],
  'Queue position': ['कतार में स्थान', 'रांगेतील क्रमांक'],
  Status: ['स्थिति', 'स्थिती'],
  'My Symptoms Have Worsened': ['मेरे लक्षण बढ़ गए हैं', 'माझी लक्षणे वाढली आहेत'],
  'Describe what has changed': ['क्या बदला है, बताइए', 'काय बदलले आहे ते सांगा'],
  'Send to staff': ['स्टाफ को भेजें', 'कर्मचाऱ्यांना पाठवा'],
  'Severe or rapidly worsening symptoms? Alert hospital staff immediately. Do not wait for a response from this app.': [
    'लक्षण गंभीर हैं या तेज़ी से बढ़ रहे हैं? तुरंत अस्पताल के स्टाफ को बताएं। इस ऐप के जवाब का इंतज़ार न करें।',
    'लक्षणे तीव्र आहेत किंवा झपाट्याने वाढत आहेत? लगेच रुग्णालयातील कर्मचाऱ्यांना सांगा. या ॲपच्या उत्तराची वाट पाहू नका.',
  ],
};

export function useT() {
  const lang: Language = useStore((s) => s.settings.uiLanguage);
  return (key: string) => (lang === 'English' ? key : T[key]?.[lang === 'Hindi' ? 0 : 1] ?? key);
}
