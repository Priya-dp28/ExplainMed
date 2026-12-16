export type LanguageCode =
  | 'en'
  | 'hi'
  | 'ta'
  | 'te'
  | 'ml'
  | 'kn'
  | 'bn'
  | 'mr'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'ar'
  | 'ja'
  | 'ko'
  | 'zh';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  geminiName: string;
  rtl?: boolean;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', geminiName: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', geminiName: 'Hindi (हिन्दी)' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', geminiName: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', geminiName: 'Telugu (తెలుగు)' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', geminiName: 'Malayalam (മലയാളം)' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', geminiName: 'Kannada (ಕನ್ನಡ)' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', geminiName: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', geminiName: 'Marathi (मराठी)' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', geminiName: 'Spanish (Español)' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', geminiName: 'French (Français)' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', geminiName: 'German (Deutsch)' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', geminiName: 'Portuguese (Português)' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', geminiName: 'Arabic (العربية)', rtl: true },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', geminiName: 'Japanese (日本語)' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어', geminiName: 'Korean (한국어)' },
  { code: 'zh', label: 'Chinese', nativeLabel: '中文', geminiName: 'Simplified Chinese (中文)' },
];

export interface UiStrings {
  navAnalyze: string;
  navCompare: string;
  navMetrics: string;
  navHow: string;
  exportPdf: string;
  disclaimer: string;
  inSessionNotice: string;
  simulatedNotice: string;
  understandIn: string;
  signInTitle: string;
  signInSubtitle: string;
  continueGoogle: string;
  connectingAccount: string;
  heroTitle: string;
  heroSubtitle: string;
  workspaceTitle: string;
  workspaceSubtitle: string;
  imagingModality: string;
  uploadPrompt: string;
  browseFile: string;
  sampleGallery: string;
  runAnalysis: string;
  analyzing: string;
  predictionHeader: string;
  predictedClass: string;
  confidenceScore: string;
  classDistribution: string;
  explanationTitle: string;
  xaiPanelTitle: string;
  xaiPanelSubtitle: string;
  overlayOpacity: string;
  howTitle: string;
  howSubtitle: string;
  steps: [string, string, string, string, string];
  howCards: Array<{ title: string; body: string }>;
}

export const UI_TRANSLATIONS: Record<LanguageCode, UiStrings> = {
  en: {
    navAnalyze: 'Analyze',
    navCompare: 'Model Comparison',
    navMetrics: 'Metrics',
    navHow: 'How It Works',
    exportPdf: 'Export PDF',
    disclaimer: 'For research and education only. Not for clinical use.',
    inSessionNotice: 'In-session processing only',
    simulatedNotice: 'Simulated via Gemini multimodal API',
    understandIn: 'Explain in',
    signInTitle: 'Sign in to ExplainMed',
    signInSubtitle:
      'Authenticate to launch the interactive medical imaging workspace, visual XAI overlays, and multi-language explanations.',
    continueGoogle: 'Continue with Google',
    connectingAccount: 'Connecting Account...',
    heroTitle: 'Explainable Medical Image Analysis',
    heroSubtitle:
      'Upload JPG, PNG, or DICOM scans, compare ResNet50, DenseNet121, and EfficientNet-B0 heatmaps side-by-side, and read plain-language explanations in your preferred language.',
    workspaceTitle: 'Explainable Medical Image Analysis',
    workspaceSubtitle:
      'Select X-ray, MRI, or CT Scan, adjust scan contrast if needed, and inspect Grad-CAM, LIME, and SHAP overlays.',
    imagingModality: 'Imaging Modality',
    uploadPrompt: 'Drag & drop JPG, PNG, or uncompressed DICOM (.dcm)',
    browseFile: 'Browse File',
    sampleGallery: 'Sample Image Gallery',
    runAnalysis: 'Run Explainable Analysis',
    analyzing: 'Analyzing Scan...',
    predictionHeader: 'Prediction & Class Probabilities',
    predictedClass: 'Predicted Class',
    confidenceScore: 'Confidence Score',
    classDistribution: 'Class Probability Distribution',
    explanationTitle: 'Plain-Language Explanation (Gemini Multimodal API)',
    xaiPanelTitle: 'Visual Explainability Stage',
    xaiPanelSubtitle:
      'Side-by-side Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME superpixels, and SHAP overlay (click any map to compare interactively)',
    overlayOpacity: 'Overlay Opacity',
    howTitle: 'How ExplainMed Works',
    howSubtitle:
      'Combining convolutional neural networks across X-ray, MRI, and CT Scan with visual explainability and multi-language summaries.',
    steps: ['Select Modality', 'Upload Scan', 'AI Inference', 'Visual XAI', 'Summary Report'],
    howCards: [
      {
        title: '01. Convolutional Neural Networks (CNNs)',
        body: 'Transfer-learning backbones (ResNet50, DenseNet121, EfficientNet-B0) extract hierarchical spatial patterns—from edges in early layers to anatomical opacities and lesions in deep layers—producing calibrated class probabilities.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'Class Activation Mapping projects importance weights onto the final convolutional feature maps. Grad-CAM uses global average gradients; Grad-CAM++ sharpens multi-focus regions; Score-CAM measures forward confidence directly.',
      },
      {
        title: '03. LIME Superpixels',
        body: 'Local Interpretable Model-agnostic Explanations segment the medical image into contiguous superpixels, mask subsets of patches, and fit a sparse linear surrogate to isolate supporting regions.',
      },
      {
        title: '04. SHAP Pixel Attribution',
        body: 'SHapley Additive exPlanations assign each region a game-theoretic contribution score relative to baseline: red pixels increase predicted class confidence while blue pixels provide counter-evidence.',
      },
    ],
  },
  hi: {
    navAnalyze: 'विश्लेषण',
    navCompare: 'मॉडल तुलना',
    navMetrics: 'मेट्रिक्स',
    navHow: 'यह कैसे काम करता है',
    exportPdf: 'PDF निर्यात करें',
    disclaimer: 'केवल शोध और शिक्षा के लिए। नैदानिक उपयोग के लिए नहीं।',
    inSessionNotice: 'केवल इन-सेशन प्रोसेसिंग',
    simulatedNotice: 'Gemini मल्टीमॉडल API द्वारा सिमुलेटेड',
    understandIn: 'भाषा चुनें',
    signInTitle: 'ExplainMed में साइन इन करें',
    signInSubtitle:
      'इंटरैक्टिव मेडिकल इमेजिंग वर्कस्पेस, विज़ुअल XAI ओवरले और अपनी भाषा में सरल व्याख्या के लिए लॉगिन करें।',
    continueGoogle: 'Google के साथ जारी रखें',
    connectingAccount: 'खाता जुड़ रहा है...',
    heroTitle: 'व्याख्यात्मक मेडिकल इमेज विश्लेषण',
    heroSubtitle:
      'JPG, PNG या DICOM स्कैन अपलोड करें, ResNet50, DenseNet121 और EfficientNet-B0 हीटमैप की तुलना करें और अपनी पसंदीदा भाषा में सरल व्याख्या पढ़ें।',
    workspaceTitle: 'व्याख्यात्मक मेडिकल इमेज विश्लेषण',
    workspaceSubtitle:
      'X-ray, MRI या CT Scan चुनें, स्कैन अपलोड करें और Grad-CAM, LIME व SHAP ओवरले देखें।',
    imagingModality: 'इमेजिंग मोडैलिटी',
    uploadPrompt: 'JPG, PNG या अनकंप्रेस्ड DICOM (.dcm) यहाँ खींचें या चुनें',
    browseFile: 'फ़ाइल चुनें',
    sampleGallery: 'सैंपल इमेज गैलरी',
    runAnalysis: 'AI विश्लेषण चलाएँ',
    analyzing: 'स्कैन का विश्लेषण हो रहा है...',
    predictionHeader: 'अनुमान और वर्ग संभावनाएँ',
    predictedClass: 'अनुमानित वर्ग',
    confidenceScore: 'विश्वास स्कोर',
    classDistribution: 'वर्ग संभावना वितरण',
    explanationTitle: 'सरल भाषा में व्याख्या (Gemini Multimodal API)',
    xaiPanelTitle: 'विज़ुअल एक्सप्लेनेबिलिटी स्टेज',
    xaiPanelSubtitle:
      'मूल स्कैन, Grad-CAM, Grad-CAM++ / Score-CAM, LIME सुपरपिक्सल और SHAP ओवरले (ज़ूम तुलना के लिए क्लिक करें)',
    overlayOpacity: 'ओवरले पारदर्शिता',
    howTitle: 'ExplainMed कैसे काम करता है',
    howSubtitle: 'X-ray, MRI और CT Scan पर CNN मॉडल के साथ विज़ुअल एक्सप्लेनेबिलिटी और बहुभाषी सारांश।',
    steps: ['मोडैलिटी चुनें', 'स्कैन अपलोड', 'AI अनुमान', 'विज़ुअल XAI', 'सारांश रिपोर्ट'],
    howCards: [
      {
        title: '01. कन्वोल्यूशनल न्यूरल नेटवर्क (CNNs)',
        body: 'ResNet50, DenseNet121 और EfficientNet-B0 स्कैन से किनारों, बनावट और संभावित घाव के पैटर्न पहचानकर वर्ग संभावनाएँ निकालते हैं।',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ और Score-CAM',
        body: 'अंतिम कन्वोल्यूशनल लेयर के महत्व को हीटमैप के रूप में दिखाता है ताकि स्पष्ट हो कि मॉडल ने किस हिस्से पर ध्यान दिया।',
      },
      {
        title: '03. LIME सुपरपिक्सल',
        body: 'छवि को छोटे हिस्सों में बाँटकर दिखाता है कि कौन-से क्षेत्र अनुमान को सबसे अधिक समर्थन देते हैं।',
      },
      {
        title: '04. SHAP पिक्सल योगदान',
        body: 'लाल क्षेत्र अनुमान को बढ़ाते हैं और नीले क्षेत्र विपरीत प्रमाण दिखाते हैं।',
      },
    ],
  },
  ta: {
    navAnalyze: 'பகுப்பாய்வு',
    navCompare: 'மாதிரி ஒப்பீடு',
    navMetrics: 'அளவீடுகள்',
    navHow: 'எப்படி வேலை செய்கிறது',
    exportPdf: 'PDF பதிவிறக்கம்',
    disclaimer: 'ஆராய்ச்சி மற்றும் கல்விக்காக மட்டுமே. மருத்துவ நோயறிதலுக்கு அல்ல.',
    inSessionNotice: 'அமர்வுக்குள் மட்டும் செயலாக்கம்',
    simulatedNotice: 'Gemini பன்முக API வழியாக உருவகப்படுத்தப்பட்டது',
    understandIn: 'விளக்க மொழி',
    signInTitle: 'ExplainMed-இல் உள்நுழையவும்',
    signInSubtitle:
      'மருத்துவ படப் பகுப்பாய்வு, காட்சி XAI வரைபடங்கள் மற்றும் உங்கள் மொழியில் எளிய விளக்கங்களைப் பெற உள்நுழையவும்.',
    continueGoogle: 'Google மூலம் தொடரவும்',
    connectingAccount: 'கணக்கு இணைக்கப்படுகிறது...',
    heroTitle: 'விளக்கக்கூடிய மருத்துவப் படப் பகுப்பாய்வு',
    heroSubtitle:
      'JPG, PNG அல்லது DICOM ஸ்கேன்களைப் பதிவேற்றி, ResNet50, DenseNet121, EfficientNet-B0 வரைபடங்களை ஒப்பிட்டு உங்கள் மொழியில் விளக்கத்தைப் படியுங்கள்.',
    workspaceTitle: 'விளக்கக்கூடிய மருத்துவப் படப் பகுப்பாய்வு',
    workspaceSubtitle:
      'X-ray, MRI அல்லது CT Scan தேர்ந்தெடுத்து, ஸ்கேனைப் பதிவேற்றி Grad-CAM, LIME, SHAP காட்சிகளைப் பாருங்கள்.',
    imagingModality: 'பட வகை',
    uploadPrompt: 'JPG, PNG அல்லது DICOM (.dcm) கோப்பை இங்கே இழுத்து விடவும்',
    browseFile: 'கோப்பைத் தேர்ந்தெடு',
    sampleGallery: 'மாதிரிப் படங்கள்',
    runAnalysis: 'பகுப்பாய்வைத் தொடங்கு',
    analyzing: 'படம் பகுப்பாய்வு செய்யப்படுகிறது...',
    predictionHeader: 'கணிப்பு மற்றும் நிகழ்தகவுகள்',
    predictedClass: 'கணிக்கப்பட்ட பிரிவு',
    confidenceScore: 'நம்பிக்கை மதிப்பெண்',
    classDistribution: 'பிரிவு நிகழ்தகவுப் பரவல்',
    explanationTitle: 'எளிய மொழி விளக்கம் (Gemini Multimodal API)',
    xaiPanelTitle: 'காட்சி விளக்கக் கட்டம் (XAI)',
    xaiPanelSubtitle:
      'அசல் படம், Grad-CAM, Grad-CAM++ / Score-CAM, LIME மற்றும் SHAP (ஒப்பிட படத்தைக் கிளிக் செய்யவும்)',
    overlayOpacity: 'வரைபட ஒளிபுகாத் தன்மை',
    howTitle: 'ExplainMed எவ்வாறு செயல்படுகிறது',
    howSubtitle: 'X-ray, MRI மற்றும் CT Scan படங்களுக்கான CNN மாதிரிகளும் பல மொழி காட்சி விளக்கங்களும்.',
    steps: ['வகை தேர்வு', 'படம் பதிவேற்றம்', 'AI கணிப்பு', 'காட்சி XAI', 'சுருக்க அறிக்கை'],
    howCards: [
      {
        title: '01. கன்வல்யூஷனல் நியூரல் நெட்வொர்க் (CNNs)',
        body: 'ResNet50, DenseNet121 மற்றும் EfficientNet-B0 மாதிரிகள் மருத்துவப் படங்களிலுள்ள முக்கிய அமைப்புகளைக் கண்டறிந்து நிகழ்தகவுகளை வழங்குகின்றன.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'மாதிரி எந்தப் பகுதியைப் பார்த்து முடிவெடுத்தது என்பதை வண்ண வெப்ப வரைபடம் மூலம் காட்டுகிறது.',
      },
      {
        title: '03. LIME சூப்பர்பிக்சல்கள்',
        body: 'படத்தைச் சிறிய பகுதிகளாகப் பிரித்து, கணிப்புக்கு உதவிய முக்கியப் பகுதிகளைப் பச்சை நிறத்தில் காட்டுகிறது.',
      },
      {
        title: '04. SHAP பிக்சல் பங்களிப்பு',
        body: 'சிவப்பு நிறம் கணிப்பை ஆதரிக்கும் பகுதிகளையும், நீல நிறம் எதிர் ஆதாரப் பகுதிகளையும் காட்டுகிறது.',
      },
    ],
  },
  te: {
    navAnalyze: 'విశ్లేషణ',
    navCompare: 'మోడల్ పోలిక',
    navMetrics: 'కొలమానాలు',
    navHow: 'ఎలా పనిచేస్తుంది',
    exportPdf: 'PDF ఎగుమతి',
    disclaimer: 'పరిశోధన మరియు విద్య కోసం మాత్రమే. క్లినికల్ ఉపయోగం కోసం కాదు.',
    inSessionNotice: 'సెషన్ లోపల మాత్రమే ప్రాసెసింగ్',
    simulatedNotice: 'Gemini మల్టీమోడల్ API ద్వారా అనుకరించబడింది',
    understandIn: 'భాష',
    signInTitle: 'ExplainMed లో సైన్ ఇన్ చేయండి',
    signInSubtitle:
      'ఇంటరాక్టివ్ మెడికల్ ఇమేజింగ్ వర్క్‌స్పేస్, విజువల్ XAI హీట్‌మ్యాప్‌లు మరియు మీ భాషలో సరళమైన వివరణల కోసం సైన్ ఇన్ చేయండి.',
    continueGoogle: 'Google తో కొనసాగండి',
    connectingAccount: 'ఖాతా కనెక్ట్ అవుతోంది...',
    heroTitle: 'వివరించదగిన వైద్య చిత్ర విశ్లేషణ',
    heroSubtitle:
      'JPG, PNG లేదా DICOM స్కాన్‌లను అప్‌లోడ్ చేసి, ResNet50, DenseNet121, EfficientNet-B0 హీట్‌మ్యాప్‌లను పోల్చండి.',
    workspaceTitle: 'వివరించదగిన వైద్య చిత్ర విశ్లేషణ',
    workspaceSubtitle: 'X-ray, MRI లేదా CT Scan ఎంచుకుని Grad-CAM, LIME, SHAP ఓవర్‌లేలను చూడండి.',
    imagingModality: 'ఇమేజింగ్ రకం',
    uploadPrompt: 'JPG, PNG లేదా DICOM (.dcm) ఫైల్‌ను ఇక్కడ డ్రాగ్ చేయండి',
    browseFile: 'ఫైల్ ఎంచుకోండి',
    sampleGallery: 'నమూనా చిత్రాలు',
    runAnalysis: 'విశ్లేషణ ప్రారంభించు',
    analyzing: 'స్కాన్ విశ్లేషించబడుతోంది...',
    predictionHeader: 'అంచనా & సంభావ్యతలు',
    predictedClass: 'అంచనా వేసిన తరగతి',
    confidenceScore: 'నమ్మక స్కోరు',
    classDistribution: 'తరగతి సంభావ్యత పంపిణీ',
    explanationTitle: 'సరళమైన భాషలో వివరణ (Gemini Multimodal API)',
    xaiPanelTitle: 'దృశ్య వివరణ వేదిక (XAI)',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME, SHAP పక్కపక్కనే',
    overlayOpacity: 'ఓవర్‌లే అపారదర్శకత',
    howTitle: 'ExplainMed ఎలా పనిచేస్తుంది',
    howSubtitle: 'X-ray, MRI మరియు CT Scan కోసం CNN మోడల్స్ మరియు బహుభాషా దృశ్య వివరణలు.',
    steps: ['రకం ఎంపిక', 'స్కాన్ అప్‌లోడ్', 'AI అంచనా', 'విజువల్ XAI', 'నివేదిక'],
    howCards: [
      {
        title: '01. కన్వల్యూషనల్ న్యూరల్ నెట్‌వర్క్‌లు (CNNs)',
        body: 'ResNet50, DenseNet121 మరియు EfficientNet-B0 స్కాన్‌లోని ముఖ్యమైన నమూనాలను గుర్తించి సంభావ్యతలను లెక్కిస్తాయి.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'మోడల్ చిత్రంలో ఏ భాగంపై దృష్టి పెట్టిందో రంగుల హీట్‌మ్యాప్‌తో చూపిస్తుంది.',
      },
      {
        title: '03. LIME సూపర్‌పిక్సెల్స్',
        body: 'చిత్రాన్ని చిన్న భాగాలుగా విభజించి అంచనాకు మద్దతు ఇచ్చే ప్రాంతాలను చూపుతుంది.',
      },
      {
        title: '04. SHAP పిక్సెల్ సహకారం',
        body: 'ఎరుపు రంగు అంచనాను పెంచే ప్రాంతాలను, నీలం రంగు వ్యతిరేక ఆధారాలను చూపిస్తాయి.',
      },
    ],
  },
  ml: {
    navAnalyze: 'വിശകലനം',
    navCompare: 'മോഡൽ താരതമ്യം',
    navMetrics: 'മെട്രിക്സ്',
    navHow: 'പ്രവർത്തന രീതി',
    exportPdf: 'PDF ഡൗൺലോഡ്',
    disclaimer: 'ഗവേഷണത്തിനും വിദ്യാഭ്യാസത്തിനും മാത്രം. ക്ലിനിക്കൽ ഉപയോഗത്തിനല്ല.',
    inSessionNotice: 'സെഷനിൽ മാത്രം പ്രോസസ്സിംഗ്',
    simulatedNotice: 'Gemini മൾട്ടിമോഡൽ API വഴി സിമുലേറ്റ് ചെയ്തത്',
    understandIn: 'ഭാഷ',
    signInTitle: 'ExplainMed-ലേക്ക് സൈൻ ഇൻ ചെയ്യുക',
    signInSubtitle:
      'മെഡിക്കൽ ഇമേജ് വിശകലനവും XAI ഹീറ്റ്‌മാപ്പുകളും നിങ്ങളുടെ ഭാഷയിലുള്ള ലളിതമായ വിവരണങ്ങളും ലഭിക്കാൻ സൈൻ ഇൻ ചെയ്യുക.',
    continueGoogle: 'Google വഴി തുടരുക',
    connectingAccount: 'കണക്റ്റ് ചെയ്യുന്നു...',
    heroTitle: 'വിശദീകരിക്കാവുന്ന മെഡിക്കൽ ഇമേജ് വിശകലനം',
    heroSubtitle:
      'JPG, PNG അല്ലെങ്കിൽ DICOM സ്കാനുകൾ അപ്‌ലോഡ് ചെയ്ത് ResNet50, DenseNet121, EfficientNet-B0 ഫലങ്ങൾ താരതമ്യം ചെയ്യുക.',
    workspaceTitle: 'വിശദീകരിക്കാവുന്ന മെഡിക്കൽ ഇമേജ് വിശകലനം',
    workspaceSubtitle: 'X-ray, MRI അല്ലെങ്കിൽ CT Scan തിരഞ്ഞെടുത്ത് Grad-CAM, LIME, SHAP മാപ്പുകൾ പരിശോധിക്കുക.',
    imagingModality: 'സ്കാൻ തരം',
    uploadPrompt: 'JPG, PNG അല്ലെങ്കിൽ DICOM (.dcm) ഫയൽ ഇവിടെ ഇടുക',
    browseFile: 'ഫയൽ തിരഞ്ഞെടുക്കുക',
    sampleGallery: 'സാമ്പിൾ ഗാലറി',
    runAnalysis: 'വിശകലനം തുടങ്ങുക',
    analyzing: 'സ്കാൻ വിശകലനം ചെയ്യുന്നു...',
    predictionHeader: 'പ്രവചനവും സാധ്യതകളും',
    predictedClass: 'പ്രവചിച്ച വിഭാഗം',
    confidenceScore: 'വിശ്വാസ സ്കോർ',
    classDistribution: 'വിഭാഗങ്ങളുടെ സാധ്യതാ വിതരണം',
    explanationTitle: 'ലളിതമായ ഭാഷയിലുള്ള വിശദീകരണം (Gemini Multimodal API)',
    xaiPanelTitle: 'വിഷ്വൽ എക്സ്പ്ലെയിനബിലിറ്റി പാനൽ',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME, SHAP താരതമ്യം',
    overlayOpacity: 'ഹീറ്റ്‌മാപ്പ് സുതാര്യത',
    howTitle: 'ExplainMed എങ്ങനെ പ്രവർത്തിക്കുന്നു',
    howSubtitle: 'X-ray, MRI, CT Scan ചിത്രങ്ങൾക്കായുള്ള CNN മോഡലുകളും വിഷ്വൽ XAI രീതികളും.',
    steps: ['തരം തിരഞ്ഞെടുക്കൽ', 'സ്കാൻ അപ്‌ലോഡ്', 'AI പ്രവചനം', 'വിഷ്വൽ XAI', 'റിപ്പോർട്ട്'],
    howCards: [
      {
        title: '01. കൺവല്യൂഷണൽ ന്യൂറൽ നെറ്റ്‌വർക്കുകൾ (CNNs)',
        body: 'ResNet50, DenseNet121, EfficientNet-B0 എന്നിവ സ്കാനിലെ പ്രധാന പാറ്റേണുകൾ തിരിച്ചറിഞ്ഞ് സാധ്യതകൾ കണക്കാക്കുന്നു.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'മോഡൽ ഏത് ഭാഗത്താണ് ശ്രദ്ധ കേന്ദ്രീകരിച്ചതെന്ന് ഹീറ്റ്‌മാപ്പ് വഴി കാണിക്കുന്നു.',
      },
      {
        title: '03. LIME സൂപ്പർപിക്സലുകൾ',
        body: 'ചിത്രത്തെ ചെറിയ ഭാഗങ്ങളായി തിരിച്ച് തീരുമാനത്തെ പിന്തുണയ്ക്കുന്ന ഭാഗങ്ങൾ വേർതിരിക്കുന്നു.',
      },
      {
        title: '04. SHAP പിക്സൽ സംഭാവന',
        body: 'ചുവപ്പ് നിറം പ്രവചനത്തെ പിന്തുണയ്ക്കുന്ന ഭാഗങ്ങളെയും നീല വിപരീത ഭാഗങ്ങളെയും കാണിക്കുന്നു.',
      },
    ],
  },
  kn: {
    navAnalyze: 'ವಿಶ್ಲೇಷಣೆ',
    navCompare: 'ಮಾದರಿ ಹೋಲಿಕೆ',
    navMetrics: 'ಮಾಪನಗಳು',
    navHow: 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    exportPdf: 'PDF ಡೌನ್‌ಲೋಡ್',
    disclaimer: 'ಸಂಶೋಧನೆ ಮತ್ತು ಶಿಕ್ಷಣಕ್ಕಾಗಿ ಮಾತ್ರ. ಕ್ಲಿನಿಕಲ್ ಬಳಕೆಗೆ ಅಲ್ಲ.',
    inSessionNotice: 'ಸೆಷನ್ ಒಳಗೆ ಮಾತ್ರ ಸಂಸ್ಕರಣೆ',
    simulatedNotice: 'Gemini ಮಲ್ಟಿಮೋಡಲ್ API ಮೂಲಕ ಅನುಕರಿಸಲಾಗಿದೆ',
    understandIn: 'ಭಾಷೆ',
    signInTitle: 'ExplainMed ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    signInSubtitle:
      'ವೈದ್ಯಕೀಯ ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ, ದೃಶ್ಯ XAI ನಕ್ಷೆಗಳು ಮತ್ತು ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಸರಳ ವಿವರಣೆಗಳಿಗಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ.',
    continueGoogle: 'Google ನೊಂದಿಗೆ ಮುಂದುವರಿಸಿ',
    connectingAccount: 'ಖಾತೆ ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ...',
    heroTitle: 'ವಿವರಿಸಬಹುದಾದ ವೈದ್ಯಕೀಯ ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ',
    heroSubtitle:
      'JPG, PNG ಅಥವಾ DICOM ಸ್ಕ್ಯಾನ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ResNet50, DenseNet121 ಮತ್ತು EfficientNet-B0 ಹೀಟ್‌ಮ್ಯಾಪ್‌ಗಳನ್ನು ಹೋಲಿಸಿ.',
    workspaceTitle: 'ವಿವರಿಸಬಹುದಾದ ವೈದ್ಯಕೀಯ ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ',
    workspaceSubtitle: 'X-ray, MRI ಅಥವಾ CT Scan ಆಯ್ಕೆಮಾಡಿ Grad-CAM, LIME ಮತ್ತು SHAP ನೋಡಿ.',
    imagingModality: 'ಚಿತ್ರದ ಪ್ರಕಾರ',
    uploadPrompt: 'JPG, PNG ಅಥವಾ DICOM (.dcm) ಫೈಲ್ ಇಲ್ಲಿ ಎಳೆದು ಬಿಡಿ',
    browseFile: 'ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ',
    sampleGallery: 'ಮಾದರಿ ಚಿತ್ರಗಳು',
    runAnalysis: 'ವಿಶ್ಲೇಷಣೆ ಪ್ರಾರಂಭಿಸಿ',
    analyzing: 'ಸ್ಕ್ಯಾನ್ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
    predictionHeader: 'ಮುನ್ಸೂಚನೆ ಮತ್ತು ಸಂಭವನೀಯತೆಗಳು',
    predictedClass: 'ಅಂದಾಜು ವರ್ಗ',
    confidenceScore: 'ವಿಶ್ವಾಸ ಸ್ಕೋರ್',
    classDistribution: 'ವರ್ಗ ಸಂಭವನೀಯತೆಯ ವಿತರಣೆ',
    explanationTitle: 'ಸರಳ ಭಾಷೆಯಲ್ಲಿ ವಿವರಣೆ (Gemini Multimodal API)',
    xaiPanelTitle: 'ದೃಶ್ಯ ವಿವರಣೆ ವೇದಿಕೆ (XAI)',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME ಮತ್ತು SHAP ಹೋಲಿಕೆ',
    overlayOpacity: 'ಪಾರದರ್ಶಕತೆ',
    howTitle: 'ExplainMed ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ',
    howSubtitle: 'X-ray, MRI ಮತ್ತು CT Scan ಗಾಗಿ CNN ಮಾದರಿಗಳು ಮತ್ತು ಬಹುಭಾಷಾ ವಿವರಣೆಗಳು.',
    steps: ['ಪ್ರಕಾರ ಆಯ್ಕೆ', 'ಸ್ಕ್ಯಾನ್ ಅಪ್‌ಲೋಡ್', 'AI ಅಂದಾಜು', 'ದೃಶ್ಯ XAI', 'ವರದಿ'],
    howCards: [
      {
        title: '01. ಕನ್ವಲ್ಯೂಷನಲ್ ನ್ಯೂರಲ್ ನೆಟ್‌ವರ್ಕ್ (CNNs)',
        body: 'ResNet50, DenseNet121 ಮತ್ತು EfficientNet-B0 ಸ್ಕ್ಯಾನ್‌ನ ಪ್ರಮುಖ ಲಕ್ಷಣಗಳನ್ನು ಗುರುತಿಸಿ ಸಂಭವನೀಯತೆಯನ್ನು ನೀಡುತ್ತವೆ.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'ಮಾದರಿ ಚಿತ್ರದ ಯಾವ ಭಾಗದ ಮೇಲೆ ಗಮನಹರಿಸಿದೆ ಎಂಬುದನ್ನು ಹೀಟ್‌ಮ್ಯಾಪ್ ಮೂಲಕ ತೋರಿಸುತ್ತದೆ.',
      },
      {
        title: '03. LIME ಸೂಪರ್‌ಪಿಕ್ಸೆಲ್‌ಗಳು',
        body: 'ಚಿತ್ರವನ್ನು ಸಣ್ಣ ಭಾಗಗಳಾಗಿ ವಿಂಗಡಿಸಿ ಮುನ್ಸೂಚನೆಗೆ ಸಹಕರಿಸಿದ ಭಾಗಗಳನ್ನು ಹೈಲೈಟ್ ಮಾಡುತ್ತದೆ.',
      },
      {
        title: '04. SHAP ಪಿಕ್ಸೆಲ್ ಕೊಡುಗೆ',
        body: 'ಕೆಂಪು ಬಣ್ಣ ಧನಾತ್ಮಕ ಕೊಡುಗೆಯನ್ನು ಮತ್ತು ನೀಲಿ ಬಣ್ಣ ವಿರುದ್ಧ ಸಾಕ್ಷ್ಯವನ್ನು ಸೂಚಿಸುತ್ತದೆ.',
      },
    ],
  },
  bn: {
    navAnalyze: 'বিশ্লেষণ',
    navCompare: 'মডেল তুলনা',
    navMetrics: 'মেট্রিক্স',
    navHow: 'কীভাবে কাজ করে',
    exportPdf: 'PDF ডাউনলোড',
    disclaimer: 'শুধুমাত্র গবেষণা ও শিক্ষার জন্য। ক্লিনিক্যাল ব্যবহারের জন্য নয়।',
    inSessionNotice: 'শুধুমাত্র সেশন-ভিত্তিক প্রসেসিং',
    simulatedNotice: 'Gemini মাল্টিমোডাল API দ্বারা সিমুলেটেড',
    understandIn: 'ভাষা',
    signInTitle: 'ExplainMed-এ সাইন ইন করুন',
    signInSubtitle:
      'মেডিকেল ইমেজিং ওয়ার্কস্পেস, XAI হিটম্যাপ এবং আপনার ভাষায় সহজ ব্যাখ্যা দেখতে সাইন ইন করুন।',
    continueGoogle: 'Google দিয়ে চালিয়ে যান',
    connectingAccount: 'অ্যাকাউন্ট যুক্ত হচ্ছে...',
    heroTitle: 'ব্যাখ্যাযোগ্য মেডিকেল ইমেজ বিশ্লেষণ',
    heroSubtitle:
      'JPG, PNG বা DICOM স্ক্যান আপলোড করে ResNet50, DenseNet121 এবং EfficientNet-B0 হিটম্যাপ তুলনা করুন।',
    workspaceTitle: 'ব্যাখ্যাযোগ্য মেডিকেল ইমেজ বিশ্লেষণ',
    workspaceSubtitle: 'X-ray, MRI বা CT Scan নির্বাচন করে Grad-CAM, LIME ও SHAP ওভারলে দেখুন।',
    imagingModality: 'ইমেজিং ধরন',
    uploadPrompt: 'JPG, PNG বা DICOM (.dcm) ফাইল এখানে টেনে আনুন',
    browseFile: 'ফাইল বেছে নিন',
    sampleGallery: 'নমুনা গ্যালারি',
    runAnalysis: 'বিশ্লেষণ শুরু করুন',
    analyzing: 'স্ক্যান বিশ্লেষণ হচ্ছে...',
    predictionHeader: 'পূর্বাভাস ও সম্ভাবনা',
    predictedClass: 'অনুমিত শ্রেণি',
    confidenceScore: 'আত্মবিশ্বাস স্কোর',
    classDistribution: 'শ্রেণি সম্ভাবনার বণ্টন',
    explanationTitle: 'সহজ ভাষায় ব্যাখ্যা (Gemini Multimodal API)',
    xaiPanelTitle: 'ভিজ্যুয়াল এক্সপ্লেইনেবিলিটি প্যানেল',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME ও SHAP পাশাপাশি তুলনা',
    overlayOpacity: 'স্বচ্ছতা',
    howTitle: 'ExplainMed কীভাবে কাজ করে',
    howSubtitle: 'X-ray, MRI ও CT Scan-এর জন্য CNN মডেল ও বহুভাষিক ব্যাখ্যা।',
    steps: ['ধরন নির্বাচন', 'স্ক্যান আপলোড', 'AI অনুমান', 'ভিজ্যুয়াল XAI', 'সারসংক্ষেপ'],
    howCards: [
      {
        title: '01. কনভলিউশনাল নিউরাল নেটওয়ার্ক (CNNs)',
        body: 'ResNet50, DenseNet121 ও EfficientNet-B0 স্ক্যানের সূক্ষ্ম বৈশিষ্ট্য শনাক্ত করে সম্ভাবনার হিসাব দেয়।',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ ও Score-CAM',
        body: 'মডেল ছবির কোন অংশে বেশি গুরুত্ব দিয়েছে তা রঙিন হিটম্যাপের মাধ্যমে দেখায়।',
      },
      {
        title: '03. LIME সুপারপিক্সেল',
        body: 'ছবিকে ছোট ছোট অংশে ভাগ করে সিদ্ধান্তে সহায়ক অঞ্চলগুলো চিহ্নিত করে।',
      },
      {
        title: '04. SHAP পিক্সেল অবদান',
        body: 'লাল অংশ পূর্বাভাসের পক্ষে এবং নীল অংশ বিপরীত প্রমাণ হিসেবে কাজ করে।',
      },
    ],
  },
  mr: {
    navAnalyze: 'विश्लेषण',
    navCompare: 'मॉडेल तुलना',
    navMetrics: 'मेट्रिक्स',
    navHow: 'हे कसे कार्य करते',
    exportPdf: 'PDF डाउनलोड',
    disclaimer: 'फक्त संशोधन आणि शिक्षणासाठी. वैद्यकीय निदानासाठी नाही.',
    inSessionNotice: 'फक्त सेशनमध्येच प्रक्रिया',
    simulatedNotice: 'Gemini मल्टीमोडल API द्वारे सिम्युलेटेड',
    understandIn: 'भाषा',
    signInTitle: 'ExplainMed मध्ये साइन इन करा',
    signInSubtitle:
      'मेडिकल इमेजिंग वर्कस्पेस, XAI हीटमॅप्स आणि आपल्या भाषेत सोपे स्पष्टीकरण पाहण्यासाठी लॉगिन करा.',
    continueGoogle: 'Google सह सुरू ठेवा',
    connectingAccount: 'खाते जोडत आहे...',
    heroTitle: 'स्पष्टीकरणात्मक वैद्यकीय प्रतिमा विश्लेषण',
    heroSubtitle:
      'JPG, PNG किंवा DICOM स्कॅन अपलोड करा आणि ResNet50, DenseNet121 व EfficientNet-B0 हीटमॅप्सची तुलना करा.',
    workspaceTitle: 'स्पष्टीकरणात्मक वैद्यकीय प्रतिमा विश्लेषण',
    workspaceSubtitle: 'X-ray, MRI किंवा CT Scan निवडा आणि Grad-CAM, LIME व SHAP पहा.',
    imagingModality: 'इमेजिंग प्रकार',
    uploadPrompt: 'JPG, PNG किंवा DICOM (.dcm) फाइल येथे ड्रॅग करा',
    browseFile: 'फाइल निवडा',
    sampleGallery: 'नमुना गॅलरी',
    runAnalysis: 'विश्लेषण सुरू करा',
    analyzing: 'स्कॅन तपासत आहे...',
    predictionHeader: 'अंदाज आणि संभाव्यता',
    predictedClass: 'अंदाजित वर्ग',
    confidenceScore: 'विश्वास गुण',
    classDistribution: 'वर्ग संभाव्यता वितरण',
    explanationTitle: 'सोप्या भाषेत स्पष्टीकरण (Gemini Multimodal API)',
    xaiPanelTitle: 'व्हिज्युअल स्पष्टीकरण पॅनेल',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME आणि SHAP तुलना',
    overlayOpacity: 'ओव्हरले पारदर्शकता',
    howTitle: 'ExplainMed कसे कार्य करते',
    howSubtitle: 'X-ray, MRI आणि CT Scan साठी CNN मॉडेल्स आणि बहुभाषिक स्पष्टीकरण.',
    steps: ['प्रकार निवडा', 'स्कॅन अपलोड', 'AI अंदाज', 'व्हिज्युअल XAI', 'सारांश'],
    howCards: [
      {
        title: '01. कन्व्होल्यूशनल न्यूरल नेटवर्क (CNNs)',
        body: 'ResNet50, DenseNet121 आणि EfficientNet-B0 स्कॅनमधील महत्त्वाचे पॅटर्न ओळखून संभाव्यता काढतात.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ आणि Score-CAM',
        body: 'मॉडेलने प्रतिमेच्या कोणत्या भागावर लक्ष केंद्रित केले हे हीटमॅपद्वारे दर्शवते.',
      },
      {
        title: '03. LIME सुपरपिक्सेल्स',
        body: 'प्रतिमेचे छोटे भाग करून निर्णयाला आधार देणारे भाग हिरव्या रंगात दाखवते.',
      },
      {
        title: '04. SHAP पिक्सेल योगदान',
        body: 'लाल भाग अंदाज वाढवतात तर निळे भाग विरुद्ध पुरावा दर्शवतात.',
      },
    ],
  },
  es: {
    navAnalyze: 'Analizar',
    navCompare: 'Comparar Modelos',
    navMetrics: 'Métricas',
    navHow: 'Cómo Funciona',
    exportPdf: 'Exportar PDF',
    disclaimer: 'Solo para investigación y educación. No apto para uso clínico.',
    inSessionNotice: 'Procesamiento solo en sesión',
    simulatedNotice: 'Simulado con Gemini multimodal API',
    understandIn: 'Idioma',
    signInTitle: 'Inicia sesión en ExplainMed',
    signInSubtitle:
      'Accede al espacio interactivo de imágenes médicas, mapas XAI visuales y explicaciones claras en tu idioma.',
    continueGoogle: 'Continuar con Google',
    connectingAccount: 'Conectando cuenta...',
    heroTitle: 'Análisis Explicable de Imágenes Médicas',
    heroSubtitle:
      'Sube archivos JPG, PNG o DICOM, compara ResNet50, DenseNet121 y EfficientNet-B0 lado a lado y obtén resúmenes claros en tu idioma.',
    workspaceTitle: 'Análisis Explicable de Imágenes Médicas',
    workspaceSubtitle: 'Elige X-ray, MRI o CT Scan, carga un estudio e inspecciona Grad-CAM, LIME y SHAP.',
    imagingModality: 'Modalidad de Imagen',
    uploadPrompt: 'Arrastra JPG, PNG o DICOM sin comprimir (.dcm)',
    browseFile: 'Explorar Archivo',
    sampleGallery: 'Galería de Muestras',
    runAnalysis: 'Ejecutar Análisis Explicable',
    analyzing: 'Analizando Imagen...',
    predictionHeader: 'Predicción y Probabilidades',
    predictedClass: 'Clase Predicha',
    confidenceScore: 'Nivel de Confianza',
    classDistribution: 'Distribución de Probabilidades',
    explanationTitle: 'Explicación en Lenguaje Claro (Gemini Multimodal API)',
    xaiPanelTitle: 'Panel Visual de Explicabilidad',
    xaiPanelSubtitle: 'Vista paralela de Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME y SHAP',
    overlayOpacity: 'Opacidad',
    howTitle: 'Cómo Funciona ExplainMed',
    howSubtitle: 'Redes neuronales convolucionales combinadas con explicabilidad visual y resúmenes multilingües.',
    steps: ['Modalidad', 'Cargar Imagen', 'Inferencia IA', 'Mapas XAI', 'Resumen PDF'],
    howCards: [
      {
        title: '01. Redes Neuronales Convolucionales (CNN)',
        body: 'ResNet50, DenseNet121 y EfficientNet-B0 extraen patrones anatómicos jerárquicos para estimar probabilidades calibradas.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ y Score-CAM',
        body: 'Resaltan las regiones de la imagen que más influyeron en la decisión del modelo.',
      },
      {
        title: '03. Superpíxeles LIME',
        body: 'Segmentan la imagen en regiones contiguas para aislar los parches que respaldan la predicción.',
      },
      {
        title: '04. Atribución SHAP',
        body: 'El rojo aumenta la confianza de la clase predicha y el azul aporta evidencia contraria.',
      },
    ],
  },
  fr: {
    navAnalyze: 'Analyser',
    navCompare: 'Comparaison',
    navMetrics: 'Métriques',
    navHow: 'Fonctionnement',
    exportPdf: 'Exporter PDF',
    disclaimer: 'Pour la recherche et l’éducation uniquement. Pas pour un usage clinique.',
    inSessionNotice: 'Traitement en session uniquement',
    simulatedNotice: 'Simulé via Gemini multimodal API',
    understandIn: 'Langue',
    signInTitle: 'Connexion à ExplainMed',
    signInSubtitle:
      'Connectez-vous pour explorer l’espace d’imagerie médicale, les cartes XAI et les explications dans votre langue.',
    continueGoogle: 'Continuer avec Google',
    connectingAccount: 'Connexion en cours...',
    heroTitle: 'Analyse Explicable d’Images Médicales',
    heroSubtitle:
      'Importez des scans JPG, PNG ou DICOM, comparez ResNet50, DenseNet121 et EfficientNet-B0 côte à côte et lisez des explications claires.',
    workspaceTitle: 'Analyse Explicable d’Images Médicales',
    workspaceSubtitle: 'Sélectionnez X-ray, MRI ou CT Scan, chargez une image et explorez Grad-CAM, LIME et SHAP.',
    imagingModality: 'Modalité d’Imagerie',
    uploadPrompt: 'Glissez-déposez un fichier JPG, PNG ou DICOM (.dcm)',
    browseFile: 'Parcourir',
    sampleGallery: 'Galerie d’Exemples',
    runAnalysis: 'Lancer l’Analyse Explicable',
    analyzing: 'Analyse en cours...',
    predictionHeader: 'Prédiction et Probabilités',
    predictedClass: 'Classe Prédite',
    confidenceScore: 'Score de Confiance',
    classDistribution: 'Distribution des Probabilités',
    explanationTitle: 'Explication en Langage Clair (Gemini Multimodal API)',
    xaiPanelTitle: 'Panneau d’Explicabilité Visuelle',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME et SHAP côte à côte',
    overlayOpacity: 'Opacité',
    howTitle: 'Comment Fonctionne ExplainMed',
    howSubtitle: 'Réseaux convolutifs et méthodes d’explicabilité visuelle avec synthèses multilingues.',
    steps: ['Modalité', 'Importer Scan', 'Inférence IA', 'Cartes XAI', 'Rapport'],
    howCards: [
      {
        title: '01. Réseaux de Neurones Convolutifs (CNN)',
        body: 'ResNet50, DenseNet121 et EfficientNet-B0 extraient des motifs anatomiques multi-échelles pour calculer les probabilités.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'Visualisent les régions déterminantes pour la classe prédite.',
      },
      {
        title: '03. Superpixels LIME',
        body: 'Identifient localement les zones contiguës soutenant la décision.',
      },
      {
        title: '04. Attribution SHAP',
        body: 'Rouge pour les indices favorables, bleu pour les contre-indices.',
      },
    ],
  },
  de: {
    navAnalyze: 'Analysieren',
    navCompare: 'Modellvergleich',
    navMetrics: 'Metriken',
    navHow: 'Funktionsweise',
    exportPdf: 'PDF Export',
    disclaimer: 'Nur für Forschung und Ausbildung. Nicht für den klinischen Einsatz.',
    inSessionNotice: 'Nur Sitzungs-Verarbeitung',
    simulatedNotice: 'Simuliert über Gemini Multimodal API',
    understandIn: 'Sprache',
    signInTitle: 'Bei ExplainMed anmelden',
    signInSubtitle:
      'Melden Sie sich an, um medizinische Aufnahmen mit visuellen XAI-Karten und verständlichen Erklärungen zu prüfen.',
    continueGoogle: 'Mit Google fortfahren',
    connectingAccount: 'Verbindung wird hergestellt...',
    heroTitle: 'Erklärbare Medizinische Bildanalyse',
    heroSubtitle:
      'Laden Sie JPG-, PNG- oder DICOM-Scans hoch und vergleichen Sie ResNet50, DenseNet121 und EfficientNet-B0 mit klaren Erklärungen.',
    workspaceTitle: 'Erklärbare Medizinische Bildanalyse',
    workspaceSubtitle: 'Wählen Sie X-ray, MRI oder CT Scan und prüfen Sie Grad-CAM, LIME und SHAP.',
    imagingModality: 'Bildgebungsmodalität',
    uploadPrompt: 'JPG, PNG oder unkomprimiertes DICOM (.dcm) hierher ziehen',
    browseFile: 'Datei wählen',
    sampleGallery: 'Beispielgalerie',
    runAnalysis: 'Analyse starten',
    analyzing: 'Scan wird analysiert...',
    predictionHeader: 'Vorhersage & Wahrscheinlichkeiten',
    predictedClass: 'Vorhergesagte Klasse',
    confidenceScore: 'Konfidenz',
    classDistribution: 'Klassenverteilung',
    explanationTitle: 'Verständliche Erklärung (Gemini Multimodal API)',
    xaiPanelTitle: 'Visuelles Erklärbarkeits-Panel',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME & SHAP im direkten Vergleich',
    overlayOpacity: 'Deckkraft',
    howTitle: 'Wie ExplainMed funktioniert',
    howSubtitle: 'Convolutional Neural Networks kombiniert mit visueller Erklärbarkeit und mehrsprachigen Berichten.',
    steps: ['Modalität', 'Scan laden', 'KI-Inferenz', 'Visuelles XAI', 'Bericht'],
    howCards: [
      {
        title: '01. Convolutional Neural Networks (CNNs)',
        body: 'ResNet50, DenseNet121 und EfficientNet-B0 erkennen anatomische Muster über mehrere Skalen hinweg.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'Heben die Bildregionen hervor, die maßgeblich zur Klassifizierung beigetragen haben.',
      },
      {
        title: '03. LIME Superpixel',
        body: 'Unterteilen das Bild in Regionen, um unterstützende Bildbereiche lokal zu isolieren.',
      },
      {
        title: '04. SHAP Pixel-Attribution',
        body: 'Rot erhöht die Vorhersagekonfidenz, Blau wirkt als Gegenindiz.',
      },
    ],
  },
  pt: {
    navAnalyze: 'Analisar',
    navCompare: 'Comparar Modelos',
    navMetrics: 'Métricas',
    navHow: 'Como Funciona',
    exportPdf: 'Exportar PDF',
    disclaimer: 'Apenas para pesquisa e educação. Não para uso clínico.',
    inSessionNotice: 'Processamento apenas na sessão',
    simulatedNotice: 'Simulado via Gemini multimodal API',
    understandIn: 'Idioma',
    signInTitle: 'Entrar no ExplainMed',
    signInSubtitle:
      'Faça login para acessar a bancada de imagens médicas, mapas XAI visuais e explicações no seu idioma.',
    continueGoogle: 'Continuar com Google',
    connectingAccount: 'Conectando conta...',
    heroTitle: 'Análise Explicável de Imagens Médicas',
    heroSubtitle:
      'Envie exames JPG, PNG ou DICOM, compare ResNet50, DenseNet121 e EfficientNet-B0 lado a lado e leia resumos claros.',
    workspaceTitle: 'Análise Explicável de Imagens Médicas',
    workspaceSubtitle: 'Escolha X-ray, MRI ou CT Scan e visualize Grad-CAM, LIME e SHAP.',
    imagingModality: 'Modalidade',
    uploadPrompt: 'Arraste JPG, PNG ou DICOM (.dcm) para cá',
    browseFile: 'Selecionar Arquivo',
    sampleGallery: 'Galeria de Exemplos',
    runAnalysis: 'Executar Análise',
    analyzing: 'Analisando exame...',
    predictionHeader: 'Previsão e Probabilidades',
    predictedClass: 'Classe Prevista',
    confidenceScore: 'Confiança',
    classDistribution: 'Distribuição de Probabilidades',
    explanationTitle: 'Explicação em Linguagem Simples (Gemini Multimodal API)',
    xaiPanelTitle: 'Painel Visual de Explicabilidade',
    xaiPanelSubtitle: 'Original, Grad-CAM, Grad-CAM++ / Score-CAM, LIME e SHAP lado a lado',
    overlayOpacity: 'Opacidade',
    howTitle: 'Como o ExplainMed Funciona',
    howSubtitle: 'Redes neurais convolucionais combinadas com explicabilidade visual e resumos multilíngues.',
    steps: ['Modalidade', 'Enviar Exame', 'Inferência IA', 'Mapas XAI', 'Relatório'],
    howCards: [
      {
        title: '01. Redes Neurais Convolucionais (CNNs)',
        body: 'ResNet50, DenseNet121 e EfficientNet-B0 extraem padrões anatômicos para calcular probabilidades calibradas.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++ & Score-CAM',
        body: 'Destacam as regiões anatômicas que mais influenciaram a decisão do modelo.',
      },
      {
        title: '03. Superpixels LIME',
        body: 'Segmentam a imagem em regiões para isolar as áreas que apoiam a classificação.',
      },
      {
        title: '04. Atribuição SHAP',
        body: 'Vermelho indica evidência positiva e azul indica contra-evidência.',
      },
    ],
  },
  ar: {
    navAnalyze: 'تحليل',
    navCompare: 'مقارنة النماذج',
    navMetrics: 'المقاييس',
    navHow: 'كيف يعمل',
    exportPdf: 'تصدير PDF',
    disclaimer: 'للبحث والتعليم فقط. غير مخصص للاستخدام السريري.',
    inSessionNotice: 'معالجة داخل الجلسة فقط',
    simulatedNotice: 'محاكاة عبر Gemini multimodal API',
    understandIn: 'لغة الشرح',
    signInTitle: 'تسجيل الدخول إلى ExplainMed',
    signInSubtitle: 'سجل الدخول للوصول إلى مساحة تحليل الصور الطبية وخرائط التفسير والشرح بلغتك.',
    continueGoogle: 'المتابعة باستخدام Google',
    connectingAccount: 'جارٍ ربط الحساب...',
    heroTitle: 'تحليل الصور الطبية القابل للتفسير',
    heroSubtitle: 'ارفع صور JPG أو PNG أو DICOM، وقارن خرائط ResNet50 و DenseNet121 و EfficientNet-B0 بلغتك.',
    workspaceTitle: 'تحليل الصور الطبية القابل للتفسير',
    workspaceSubtitle: 'اختر X-ray أو MRI أو CT Scan ثم استعرض خرائط Grad-CAM و LIME و SHAP.',
    imagingModality: 'نوع التصوير',
    uploadPrompt: 'اسحب وأفلت ملف JPG أو PNG أو DICOM (.dcm)',
    browseFile: 'اختيار ملف',
    sampleGallery: 'معرض العينات',
    runAnalysis: 'تشغيل التحليل القابل للتفسير',
    analyzing: 'جارٍ تحليل الصورة...',
    predictionHeader: 'التنبؤ واحتمالات الفئات',
    predictedClass: 'الفئة المتوقعة',
    confidenceScore: 'درجة الثقة',
    classDistribution: 'توزيع احتمالات الفئات',
    explanationTitle: 'شرح بلغة مبسطة (Gemini Multimodal API)',
    xaiPanelTitle: 'منصة التفسير البصري',
    xaiPanelSubtitle: 'عرض متجاور للصورة الأصلية و Grad-CAM و LIME و SHAP',
    overlayOpacity: 'شفافية الطبقة',
    howTitle: 'كيف يعمل ExplainMed',
    howSubtitle: 'دمج الشبكات العصبية الالتفافية مع التفسير البصري والملخصات متعددة اللغات.',
    steps: ['نوع الفحص', 'رفع الصورة', 'استنتاج AI', 'خرائط XAI', 'تقرير ملخص'],
    howCards: [
      {
        title: '01. الشبكات العصبية الالتفافية (CNNs)',
        body: 'تستخلص نماذج ResNet50 و DenseNet121 و EfficientNet-B0 الأنماط التشريحية الدقيقة لإنتاج احتمالات مصنفة.',
      },
      {
        title: '02. Grad-CAM و Grad-CAM++ و Score-CAM',
        body: 'تعرض خرائط حرارية للمناطق التي ركز عليها النموذج عند اتخاذ القرار.',
      },
      {
        title: '03. LIME Superpixels',
        body: 'تقسم الصورة إلى أجزاء متجاورة لتحديد المناطق التي تدعم النتيجة المتوقعة.',
      },
      {
        title: '04. مساهمة SHAP',
        body: 'الأحمر يرفع الثقة والأزرق يمثل دليلاً معاكساً.',
      },
    ],
  },
  ja: {
    navAnalyze: '解析',
    navCompare: 'モデル比較',
    navMetrics: '評価指標',
    navHow: '仕組み',
    exportPdf: 'PDF出力',
    disclaimer: '研究・教育目的のみ。臨床診断には使用しないでください。',
    inSessionNotice: 'セッション内のみ処理',
    simulatedNotice: 'Gemini マルチモーダル API によるシミュレーション',
    understandIn: '解説言語',
    signInTitle: 'ExplainMed にサインイン',
    signInSubtitle: 'ログインして医用画像のXAI可視化とわかりやすい多言語解説を確認できます。',
    continueGoogle: 'Google で続行',
    connectingAccount: '接続中...',
    heroTitle: '説明可能な医用画像解析',
    heroSubtitle: 'JPG/PNG/DICOM 画像をアップロードし、ResNet50・DenseNet121・EfficientNet-B0 の注目領域を比較できます。',
    workspaceTitle: '説明可能な医用画像解析',
    workspaceSubtitle: 'X-ray・MRI・CT Scan を選択し、Grad-CAM・LIME・SHAP を確認します。',
    imagingModality: '画像モダリティ',
    uploadPrompt: 'JPG、PNG、非圧縮 DICOM (.dcm) をドロップ',
    browseFile: 'ファイル選択',
    sampleGallery: 'サンプル画像',
    runAnalysis: '説明可能AI解析を実行',
    analyzing: '画像を解析中...',
    predictionHeader: '予測クラスと確率分布',
    predictedClass: '予測クラス',
    confidenceScore: '信頼度',
    classDistribution: 'クラス別確率',
    explanationTitle: 'わかりやすい解説 (Gemini Multimodal API)',
    xaiPanelTitle: 'XAI 可視化パネル',
    xaiPanelSubtitle: '元画像・Grad-CAM・Grad-CAM++ / Score-CAM・LIME・SHAP を並列比較',
    overlayOpacity: 'ヒートマップ透明度',
    howTitle: 'ExplainMed の仕組み',
    howSubtitle: 'CNN による分類と視覚的説明手法、多言語サマリーを組み合わせます。',
    steps: ['種類選択', '画像読込', 'AI推論', 'XAI可視化', '要約出力'],
    howCards: [
      {
        title: '01. 畳み込みニューラルネットワーク (CNNs)',
        body: 'ResNet50、DenseNet121、EfficientNet-B0 が階層的な解剖学的特徴を抽出し確率を算出します。',
      },
      {
        title: '02. Grad-CAM・Grad-CAM++・Score-CAM',
        body: 'モデルが画像のどの部位に注目して判定したかをヒートマップで表示します。',
      },
      {
        title: '03. LIME スーパーピクセル',
        body: '画像を領域分割し、予測を強く支持するパッチを局所的に特定します。',
      },
      {
        title: '04. SHAP ピクセル寄与度',
        body: '赤は予測を支持する寄与、青は反対の根拠となる領域を示します。',
      },
    ],
  },
  ko: {
    navAnalyze: '영상 분석',
    navCompare: '모델 비교',
    navMetrics: '성능 지표',
    navHow: '작동 원리',
    exportPdf: 'PDF 내보내기',
    disclaimer: '연구 및 교육용 전용입니다. 임상 진단용으로 사용할 수 없습니다.',
    inSessionNotice: '세션 내에서만 처리',
    simulatedNotice: 'Gemini 멀티모달 API 시뮬레이션 결과',
    understandIn: '설명 언어',
    signInTitle: 'ExplainMed 로그인',
    signInSubtitle: '로그인하여 의료 영상 XAI 히트맵과 선택한 언어의 쉬운 설명을 확인하세요.',
    continueGoogle: 'Google로 계속하기',
    connectingAccount: '계정 연결 중...',
    heroTitle: '설명 가능한 의료 영상 분석',
    heroSubtitle: 'JPG, PNG, DICOM 영상을 업로드하고 ResNet50, DenseNet121, EfficientNet-B0 히트맵을 비교해 보세요.',
    workspaceTitle: '설명 가능한 의료 영상 분석',
    workspaceSubtitle: 'X-ray, MRI, CT Scan 중 선택하고 Grad-CAM, LIME, SHAP 결과를 살펴보세요.',
    imagingModality: '영상 종류',
    uploadPrompt: 'JPG, PNG 또는 비압축 DICOM (.dcm) 파일을 끌어다 놓으세요',
    browseFile: '파일 선택',
    sampleGallery: '샘플 영상 갤러리',
    runAnalysis: '설명 가능한 분석 실행',
    analyzing: '영상 분석 중...',
    predictionHeader: '예측 결과 및 확률',
    predictedClass: '예측 클래스',
    confidenceScore: '신뢰도 점수',
    classDistribution: '클래스별 확률 분포',
    explanationTitle: '쉬운 언어 설명 (Gemini Multimodal API)',
    xaiPanelTitle: '시각적 설명(XAI) 패널',
    xaiPanelSubtitle: '원본, Grad-CAM, Grad-CAM++ / Score-CAM, LIME, SHAP 나란히 보기',
    overlayOpacity: '오버레이 투명도',
    howTitle: 'ExplainMed 작동 방식',
    howSubtitle: 'CNN 모델과 시각적 설명 기법, 다국어 요약을 결합합니다.',
    steps: ['종류 선택', '영상 업로드', 'AI 추론', 'XAI 시각화', '요약 보고서'],
    howCards: [
      {
        title: '01. 합성곱 신경망 (CNNs)',
        body: 'ResNet50, DenseNet121, EfficientNet-B0가 영상의 해부학적 패턴을 추출해 확률을 계산합니다.',
      },
      {
        title: '02. Grad-CAM, Grad-CAM++, Score-CAM',
        body: '모델이 판단할 때 집중한 영상 부위를 히트맵으로 시각화합니다.',
      },
      {
        title: '03. LIME 슈퍼픽셀',
        body: '영상을 작은 패치로 분할하여 예측을 뒷받침하는 핵심 영역을 강조합니다.',
      },
      {
        title: '04. SHAP 픽셀 기여도',
        body: '빨간색은 예측 신뢰도를 높이는 영역, 파란색은 반대 근거를 나타냅니다.',
      },
    ],
  },
  zh: {
    navAnalyze: '影像分析',
    navCompare: '模型对比',
    navMetrics: '评估指标',
    navHow: '原理解析',
    exportPdf: '导出 PDF',
    disclaimer: '仅用于科研与教学，不可用于临床诊断。',
    inSessionNotice: '仅限当前会话处理',
    simulatedNotice: '由 Gemini 多模态 API 模拟生成',
    understandIn: '解释语言',
    signInTitle: '登录 ExplainMed',
    signInSubtitle: '登录后即可使用可解释医学影像工作台、可视化归因热图与多语言通俗解释。',
    continueGoogle: '使用 Google 账号登录',
    connectingAccount: '正在连接账号...',
    heroTitle: '可解释医学影像分析',
    heroSubtitle: '上传 JPG、PNG 或 DICOM 影像，并排对比 ResNet50、DenseNet121 和 EfficientNet-B0 热图，并用您的母语阅读通俗解释。',
    workspaceTitle: '可解释医学影像分析',
    workspaceSubtitle: '选择 X-ray、MRI 或 CT Scan，上传影像并查看 Grad-CAM、LIME 与 SHAP 叠加视图。',
    imagingModality: '影像模态',
    uploadPrompt: '拖拽上传 JPG、PNG 或未压缩 DICOM (.dcm)',
    browseFile: '浏览文件',
    sampleGallery: '示例影像库',
    runAnalysis: '运行可解释分析',
    analyzing: '正在分析影像...',
    predictionHeader: '预测类别与概率分布',
    predictedClass: '预测类别',
    confidenceScore: '置信度',
    classDistribution: '各类别概率分布',
    explanationTitle: '通俗语言解释 (Gemini Multimodal API)',
    xaiPanelTitle: '可视化可解释性面板',
    xaiPanelSubtitle: '并排查看原图、Grad-CAM、Grad-CAM++ / Score-CAM、LIME 超像素与 SHAP',
    overlayOpacity: '热图透明度',
    howTitle: 'ExplainMed 工作原理',
    howSubtitle: '融合卷积神经网络、视觉归因热图与多语言临床通俗摘要。',
    steps: ['选择模态', '上传影像', 'AI 推理', 'XAI 热图', '语言摘要'],
    howCards: [
      {
        title: '01. 卷积神经网络 (CNNs)',
        body: 'ResNet50、DenseNet121 与 EfficientNet-B0 提取多尺度解剖结构特征，输出校准后的类别概率。',
      },
      {
        title: '02. Grad-CAM、Grad-CAM++ 与 Score-CAM',
        body: '将最后一层卷积特征权重投影回原图，清晰定位模型重点关注的解剖区域。',
      },
      {
        title: '03. LIME 超像素解释',
        body: '将医学影像分割为连续超像素块并拟合局部线性模型，突出支持当前预测的关键区域。',
      },
      {
        title: '04. SHAP 像素归因',
        body: '红色代表提高置信度，蓝色代表反向证据。',
      },
    ],
  },
};
