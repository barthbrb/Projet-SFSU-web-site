const HISTORY_KEY = "potential-lab-history-v1";
const ACCOUNTS_KEY = "potential-lab-accounts-v1";
const CURRENT_ACCOUNT_KEY = "potential-lab-current-account-v1";
const MEDIAPIPE_VERSION = "0.10.32";
const MEDIAPIPE_BUNDLE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/vision_bundle.mjs`;
const MEDIAPIPE_WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MEDIAPIPE_FACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
let openAiApiKeyPromise = null;

async function getOpenAiApiKey() {
  if (window.OPENAI_API_KEY) return window.OPENAI_API_KEY;
  const sessionKey = window.sessionStorage.getItem("OPENAI_API_KEY");
  if (sessionKey) return sessionKey;
  if (openAiApiKeyPromise) return openAiApiKeyPromise;

  openAiApiKeyPromise = (async () => {
    try {
      if (window.location.protocol !== "file:") {
        const response = await fetch(".env", { cache: "no-store" });
        if (response.ok) {
          const text = await response.text();
          const match = text.match(/^OPENAI_API_KEY\s*=\s*(.+)$/m);
          const key = match?.[1]?.trim().replace(/^["']|["']$/g, "");
          if (key) return key;
        }
      }
    } catch (error) {
      console.warn("Could not load .env in the browser:", error);
    }

    const promptMessage = getCurrentLang() === "fr"
      ? "Impossible de charger .env. Collez votre clé OpenAI pour cette session locale :"
      : "Could not load .env. Paste your OpenAI key for this local session:";
    const promptedKey = window.prompt(promptMessage);
    const key = promptedKey?.trim();
    if (!key) {
      throw new Error(
        getCurrentLang() === "fr"
          ? "Clé OpenAI manquante. Lancez le site avec un serveur local ou remplissez .env."
          : "Missing OpenAI key. Run the site with a local server or fill .env."
      );
    }
    window.sessionStorage.setItem("OPENAI_API_KEY", key);
    return key;
  })().catch((error) => {
    openAiApiKeyPromise = null;
    throw error;
  });

  return openAiApiKeyPromise;
}

// Translations for dynamic content
const dynamicTranslations = {
  en: {
    "score-summary-1": "Strong presentation. The photo already feels polished, intentional, and easy to build on.",
    "score-summary-2": "Promising foundation. A few small adjustments could make the next portrait feel even sharper and more confident.",
    "score-summary-3": "Solid starting point. A tighter crop around the face and shoulders would raise the impact quickly.",
    "score-summary-4": "You have a workable base. Cleaner face placement in the frame should make the next shot feel more deliberate.",
    "score-summary-5": "Solid starting point. Better front lighting will lift clarity and overall presence fast.",
    "score-summary-6": "You have a workable base. Cleaner framing and stronger crop choices should create a noticeable jump.",
    "score-summary-7": "Good raw material. Refined posture, styling contrast, and a calmer setup would raise the impact.",
    "lighting-1": "Needs more light",
    "lighting-1-text": "The frame reads a little dark. Face a window or soft front light so the subject comes through with more definition.",
    "lighting-2": "Too harsh",
    "lighting-2-text": "Highlights are pushing a bit hard. Step away from direct overhead light or heavy sun so the photo keeps shape and detail.",
    "lighting-3": "Could use depth",
    "lighting-3-text": "The light is even but a little flat. A subtle side light or stronger natural light will add structure to the face and shoulders.",
    "lighting-4": "Strong balance",
    "lighting-4-text": "Lighting looks balanced and clean, which helps the photo feel more polished and readable right away.",
    "lighting-5": "Mostly balanced",
    "lighting-5-text": "The light is workable. Slightly brighter front light would create more shape without making the image feel harsh.",
    "style-1": "Move slightly closer",
    "style-1-text": "The portrait is valid, but the face still sits a little far away. A tighter crop would make styling and grooming read more clearly.",
    "style-2": "Clean and polished",
    "style-2-text": "The image reads neat and intentional. Visual consistency and separation are helping the overall presentation land well.",
    "style-3": "Simplify the frame",
    "style-3-text": "A cleaner background or tighter crop would help your styling read more clearly instead of competing with the surroundings.",
    "style-4": "Needs contrast",
    "style-4-text": "A little more contrast between outfit, background, and light would make the whole look feel sharper and more deliberate.",
    "style-5": "Promising base",
    "style-5-text": "The look is already coherent. Small grooming refinements and stronger contrast would add more visual punch.",
    "posture-1": "Straighten the camera",
    "posture-1-text": "The eyes are landing on a noticeable angle. Keep the phone level and relax head tilt so posture feels calmer and more intentional.",
    "posture-2": "Open the shoulders",
    "posture-2-text": "For the next shot, square the shoulders slightly and give the upper torso more breathing room so posture reads clearly.",
    "posture-3": "Keep the structure",
    "posture-3-text": "You already have a solid base. A longer neck and relaxed shoulders would make an already strong photo feel even cleaner.",
    "posture-4": "Add a stronger stance",
    "posture-4-text": "Try shoulders back, spine tall, and chin gently forward. Tiny pose changes make a photo feel much more intentional.",
    "confidence-1": "Own the frame",
    "confidence-1-text": "Bring the face a little closer to center and keep the chin gently forward. A clearer claim on the frame usually reads as more confident.",
    "confidence-2": "Strong presence",
    "confidence-2-text": "The shot already carries good presence. A direct eye-line or subtle smile would push the confidence read even further.",
    "confidence-3": "Use calmer eye contact",
    "confidence-3-text": "When the lighting is cleaner, keep your eyes close to the lens and relax the jaw for a steadier, more confident feel.",
    "confidence-4": "Build steadier presence",
    "confidence-4-text": "A longer neck, relaxed jaw, and direct eye contact would make the photo feel more confident and intentional.",
    "tip-crop-tag": "Crop",
    "tip-crop-title": "Fill more of the frame",
    "tip-crop-text": "Move slightly closer or crop tighter so the face and shoulders carry more of the image. The feedback becomes more reliable when the portrait reads clearly.",
    "tip-framing-tag": "Framing",
    "tip-framing-title": "Recenter the portrait",
    "tip-framing-text": "Keep the face a bit closer to the center and leave more even space around it so the shot feels cleaner and more intentional.",
    "tip-angle-tag": "Angle",
    "tip-angle-title": "Keep the camera level",
    "tip-angle-text": "Reduce head or phone tilt so the eyes sit closer to a clean horizontal line. That small fix makes posture and presence read more strongly.",
    "tip-lighting-tag": "Lighting",
    "tip-lighting-title": "Use soft front light",
    "tip-lighting-text": "Stand near a window or put a soft light source slightly above eye level so your features read more clearly.",
    "tip-clarity-tag": "Clarity",
    "tip-clarity-title": "Sharpen the capture",
    "tip-clarity-text": "Clean the camera lens, steady the phone, and avoid aggressive digital zoom so the photo keeps crisp detail.",
    "tip-background-tag": "Background",
    "tip-background-title": "Simplify the setup",
    "tip-background-text": "Use a calmer backdrop and keep the face and shoulders more dominant so attention lands on you first.",
    "tip-styling-tag": "Styling",
    "tip-styling-title": "Create cleaner contrast",
    "tip-styling-text": "Pick clothing and background combinations that separate you from the scene instead of blending into it.",
    "tip-posture-tag": "Posture",
    "tip-posture-title": "Open your posture",
    "tip-posture-text": "Roll the shoulders back, lengthen the spine, and bring the chin slightly forward to look more composed in photos.",
    "tip-expression-tag": "Expression",
    "tip-expression-title": "Relax the face",
    "tip-expression-text": "A relaxed mouth, softer brow, and a small natural smile usually read as warmer and more confident than forced intensity.",
    "tip-consistency-tag": "Consistency",
    "tip-consistency-title": "Retake in the same setup",
    "tip-consistency-text": "Use similar camera distance and lighting when testing new photos so your progress actually means something.",
    "ai-advice-tag": "AI Advice",
    "advice-tag": "Advice",
  },
  fr: {
    "score-summary-1": "Présentation forte. La photo semble déjà polie, intentionnelle et facile à développer.",
    "score-summary-2": "Base prometteuse. Quelques petits ajustements pourraient rendre le prochain portrait encore plus net et confiant.",
    "score-summary-3": "Point de départ solide. Un recadrage plus serré autour du visage et des épaules augmenterait rapidement l'impact.",
    "score-summary-4": "Vous avez une base utilisable. Un placement plus propre du visage dans le cadre devrait rendre le prochain cliché plus délibéré.",
    "score-summary-5": "Point de départ solide. Un meilleur éclairage frontal améliorera rapidement la clarté et la présence générale.",
    "score-summary-6": "Vous avez une base utilisable. Un cadrage plus propre et des choix de recadrage plus forts devraient créer un saut notable.",
    "score-summary-7": "Bon matériau brut. Une posture raffinée, un contraste de style et un setup plus calme augmenteraient l'impact.",
    "lighting-1": "Besoin de plus de lumière",
    "lighting-1-text": "Le cadre semble un peu sombre. Faites face à une fenêtre ou à une lumière frontale douce pour que le sujet se dégage avec plus de définition.",
    "lighting-2": "Trop dur",
    "lighting-2-text": "Les hautes lumières poussent un peu fort. Éloignez-vous de la lumière directe au plafond ou du soleil fort pour que la photo conserve sa forme et ses détails.",
    "lighting-3": "Pourrait utiliser de la profondeur",
    "lighting-3-text": "La lumière est uniforme mais un peu plate. Une lumière latérale subtile ou une lumière naturelle plus forte ajoutera de la structure au visage et aux épaules.",
    "lighting-4": "Équilibre fort",
    "lighting-4-text": "L'éclairage semble équilibré et propre, ce qui aide la photo à paraître plus polie et lisible immédiatement.",
    "lighting-5": "Principalement équilibré",
    "lighting-5-text": "La lumière est utilisable. Une lumière frontale légèrement plus brillante créerait plus de forme sans rendre l'image dure.",
    "style-1": "Approchez légèrement",
    "style-1-text": "Le portrait est valide, mais le visage est encore un peu loin. Un recadrage plus serré ferait lire le style et le grooming plus clairement.",
    "style-2": "Propre et poli",
    "style-2-text": "L'image semble nette et intentionnelle. La cohérence visuelle et la séparation aident la présentation générale à bien se poser.",
    "style-3": "Simplifiez le cadre",
    "style-3-text": "Un arrière-plan plus propre ou un recadrage plus serré aiderait votre style à se lire plus clairement au lieu de rivaliser avec les environs.",
    "style-4": "Besoin de contraste",
    "style-4-text": "Un peu plus de contraste entre la tenue, l'arrière-plan et la lumière rendrait l'ensemble plus net et plus délibéré.",
    "style-5": "Base prometteuse",
    "style-5-text": "Le look est déjà cohérent. De petits raffinements de grooming et un contraste plus fort ajouteraient plus de punch visuel.",
    "posture-1": "Redressez l'appareil",
    "posture-1-text": "Les yeux atterrissent sur un angle notable. Gardez le téléphone à niveau et détendez l'inclinaison de la tête pour que la posture semble plus calme et intentionnelle.",
    "posture-2": "Ouvrez les épaules",
    "posture-2-text": "Pour le prochain cliché, carrelez légèrement les épaules et donnez au torse supérieur plus d'espace respiratoire pour que la posture se lise clairement.",
    "posture-3": "Gardez la structure",
    "posture-3-text": "Vous avez déjà une base solide. Un cou plus long et des épaules détendues rendraient une photo déjà forte encore plus propre.",
    "posture-4": "Ajoutez une posture plus forte",
    "posture-4-text": "Essayez les épaules en arrière, la colonne vertébrale haute et le menton doucement en avant. De petits changements de pose rendent une photo beaucoup plus intentionnelle.",
    "confidence-1": "Possédez le cadre",
    "confidence-1-text": "Approchez le visage un peu plus du centre et gardez le menton doucement en avant. Une revendication plus claire du cadre se lit généralement comme plus confiante.",
    "confidence-2": "Présence forte",
    "confidence-2-text": "Le cliché porte déjà une bonne présence. Un regard direct ou un sourire subtil pousserait la lecture de confiance encore plus loin.",
    "confidence-3": "Utilisez un contact visuel plus calme",
    "confidence-3-text": "Lorsque l'éclairage est plus propre, gardez vos yeux près de la lentille et détendez la mâchoire pour un sentiment plus stable et confiant.",
    "confidence-4": "Construisez une présence plus stable",
    "confidence-4-text": "Un cou plus long, une mâchoire détendue et un contact visuel direct rendraient la photo plus confiante et intentionnelle.",
    "tip-crop-tag": "Recadrage",
    "tip-crop-title": "Remplissez plus du cadre",
    "tip-crop-text": "Approchez légèrement ou recadrez plus serré pour que le visage et les épaules portent plus de l'image. Le retour devient plus fiable lorsque le portrait se lit clairement.",
    "tip-framing-tag": "Cadrage",
    "tip-framing-title": "Recentrez le portrait",
    "tip-framing-text": "Gardez le visage un peu plus près du centre et laissez plus d'espace uniforme autour pour que le cliché semble plus propre et intentionnel.",
    "tip-angle-tag": "Angle",
    "tip-angle-title": "Gardez l'appareil à niveau",
    "tip-angle-text": "Réduisez l'inclinaison de la tête ou du téléphone pour que les yeux soient plus proches d'une ligne horizontale propre. Cette petite correction fait que la posture et la présence se lisent plus fortement.",
    "tip-lighting-tag": "Éclairage",
    "tip-lighting-title": "Utilisez une lumière frontale douce",
    "tip-lighting-text": "Tenez-vous près d'une fenêtre ou placez une source de lumière douce légèrement au-dessus du niveau des yeux pour que vos traits se lisent plus clairement.",
    "tip-clarity-tag": "Clarté",
    "tip-clarity-title": "Aiguisez la capture",
    "tip-clarity-text": "Nettoyez la lentille de l'appareil, stabilisez le téléphone et évitez le zoom numérique agressif pour que la photo conserve un détail net.",
    "tip-background-tag": "Arrière-plan",
    "tip-background-title": "Simplifiez le setup",
    "tip-background-text": "Utilisez un arrière-plan plus calme et gardez le visage et les épaules plus dominants pour que l'attention se pose sur vous en premier.",
    "tip-styling-tag": "Style",
    "tip-styling-title": "Créez un contraste plus propre",
    "tip-styling-text": "Choisissez des combinaisons de vêtements et d'arrière-plan qui vous séparent de la scène au lieu de vous y fondre.",
    "tip-posture-tag": "Posture",
    "tip-posture-title": "Ouvrez votre posture",
    "tip-posture-text": "Roulez les épaules en arrière, allongez la colonne vertébrale et avancez légèrement le menton pour paraître plus composé sur les photos.",
    "tip-expression-tag": "Expression",
    "tip-expression-title": "Détendez le visage",
    "tip-expression-text": "Une bouche détendue, un sourcil plus doux et un petit sourire naturel se lisent généralement comme plus chaleureux et confiants qu'une intensité forcée.",
    "tip-consistency-tag": "Cohérence",
    "tip-consistency-title": "Reprenez dans le même setup",
    "tip-consistency-text": "Utilisez une distance d'appareil et un éclairage similaires lors des tests de nouvelles photos pour que vos progrès signifient vraiment quelque chose.",
    "ai-advice-tag": "Conseils IA",
    "advice-tag": "Conseil",
  }
};

function translate(key) {
  const lang = localStorage.getItem('lang') || 'en';
  return dynamicTranslations[lang] && dynamicTranslations[lang][key] ? dynamicTranslations[lang][key] : key;
}

const DEFAULT_LOADING_STATE = {
  title: "Analyzing your photo",
  message: "Analyzing photo for Instagram potential...",
};

const DEFAULT_VALIDATION_STATE = {
  status: "idle",
  title: "Portrait gate ready",
  message:
    "Upload a portrait to let the AI verify one clear human face before the score unlocks.",
  details: null,
  fileSignature: "",
  promise: null,
};

const state = {
  file: null,
  currentFile: null,
  previewUrl: "",
  isAnalyzing: false,
  faceDetector: null,
  faceDetectorPromise: null,
  validation: { ...DEFAULT_VALIDATION_STATE },
  lastAnalysis: null,
  currentUser: null,
  authMode: "login",
  profilePageOpen: false,
  adminAccountsPageOpen: false,
  sessionDetailPageOpen: false,
  chatboxPageOpen: false,
  selectedSessionId: null,
  chatMessages: [],
  analysisMode: localStorage.getItem('analysisMode') || 'instagram',
  historyFilter: "all",
  isAdmin: localStorage.getItem('isAdmin') === 'true',
  hiddenButtons: JSON.parse(localStorage.getItem('hiddenButtons') || '{}'),
  buttonStyles: JSON.parse(localStorage.getItem('buttonStyles') || '{}'),
  editingButton: null,
  buttonDrag: null,
  originalButtons: new Map(),
};

const ADMIN_USERNAME = 'barthelemy.barbier';
const ADMIN_PASSWORD = 'hellobart';

const ANALYSIS_MODES = {
  instagram: {
    en: "Instagram portrait",
    fr: "Portrait Instagram",
    promptEn: "Optimize the critique for an Instagram portrait: feed readability, flattering but non-judgmental presentation, crop, lighting, colors, background, and scroll-stopping clarity.",
    promptFr: "Optimisez la critique pour un portrait Instagram : lisibilité du feed, présentation valorisante sans jugement, recadrage, lumière, couleurs, arrière-plan et clarté qui attire l'oeil.",
  },
  linkedin: {
    en: "LinkedIn pro",
    fr: "LinkedIn pro",
    promptEn: "Optimize the critique for a professional LinkedIn profile photo: trust, clarity, clean background, even lighting, confident posture, and polished business presentation.",
    promptFr: "Optimisez la critique pour une photo de profil LinkedIn professionnelle : confiance, clarté, arrière-plan propre, lumière uniforme, posture assurée et présentation business soignée.",
  },
  dating: {
    en: "Dating photo",
    fr: "Photo dating",
    promptEn: "Optimize the critique for a dating profile photo: warmth, approachability, natural expression, clean composition, honest lighting, and a relaxed confident feel. Do not rate attractiveness.",
    promptFr: "Optimisez la critique pour une photo de profil dating : chaleur, accessibilité, expression naturelle, composition propre, lumière honnête et confiance détendue. Ne notez pas l'attractivité.",
  },
  artistic: {
    en: "Artistic photo",
    fr: "Photo artistique",
    promptEn: "Optimize the critique for an artistic portrait: mood, composition, color palette, visual intention, contrast, texture, and creative coherence.",
    promptFr: "Optimisez la critique pour un portrait artistique : ambiance, composition, palette de couleurs, intention visuelle, contraste, texture et cohérence créative.",
  },
  product: {
    en: "Product photo",
    fr: "Photo produit",
    promptEn: "Optimize the critique for a product or object photo: product visibility, lighting, background cleanliness, angle, detail sharpness, color accuracy, and commercial presentation.",
    promptFr: "Optimisez la critique pour une photo produit ou objet : visibilité du produit, éclairage, arrière-plan propre, angle, netteté des détails, fidélité des couleurs et présentation commerciale.",
  },
};

const elements = {
  photoInput: document.getElementById("photoInput"),
  dropZone: document.getElementById("dropZone"),
  analyzeBtn: document.getElementById("analyzeBtn"),
  resetBtn: document.getElementById("resetBtn"),
  analysisModeSelect: document.getElementById("analysisModeSelect"),
  previewImage: document.getElementById("previewImage"),
  emptyPreview: document.getElementById("emptyPreview"),
  fileMeta: document.getElementById("fileMeta"),
  previewPanel: document.querySelector(".preview-panel"),
  previewFrame: document.getElementById("previewFrame"),
  resultsSection: document.getElementById("results"),
  loadingOverlay: document.getElementById("loadingOverlay"),
  loadingTitle: document.getElementById("loadingTitle"),
  loadingText: document.getElementById("loadingText"),
  validationCard: document.getElementById("validationCard"),
  validationTitle: document.getElementById("validationTitle"),
  validationMessage: document.getElementById("validationMessage"),
  validationDot: document.getElementById("validationDot"),
  faceOverlay: document.getElementById("faceOverlay"),
  faceBox: document.getElementById("faceBox"),
  faceLabel: document.getElementById("faceLabel"),
  scoreRing: document.getElementById("scoreRing"),
  scoreValue: document.getElementById("scoreValue"),
  scoreSummary: document.getElementById("scoreSummary"),
  scoreBar: document.getElementById("scoreBar"),
  lightingLabel: document.getElementById("lightingLabel"),
  lightingText: document.getElementById("lightingText"),
  styleLabel: document.getElementById("styleLabel"),
  styleText: document.getElementById("styleText"),
  postureLabel: document.getElementById("postureLabel"),
  postureText: document.getElementById("postureText"),
  confidenceLabel: document.getElementById("confidenceLabel"),
  confidenceText: document.getElementById("confidenceText"),
  tipsGrid: document.getElementById("tipsGrid"),
  resultsNav: document.querySelector(".results-nav"),
  scorePage: document.getElementById("scorePage"),
  tipsPage: document.getElementById("tipsPage"),
  applyAdviceBtn: document.getElementById("applyAdviceBtn"),
  openChatBtn: document.getElementById("openChatBtn"),
  exportPdfBtn: document.getElementById("exportPdfBtn"),
  editedImageContainer: document.getElementById("editedImageContainer"),
  beforeImage: document.getElementById("beforeImage"),
  beforeAfterOverlay: document.getElementById("beforeAfterOverlay"),
  beforeAfterSlider: document.getElementById("beforeAfterSlider"),
  editedImage: document.getElementById("editedImage"),
  downloadEditedBtn: document.getElementById("downloadEditedBtn"),
  profileNav: document.getElementById("profileNav"),
  profileSection: document.getElementById("profileSection"),
  profileDetails: document.getElementById("profileDetails"),
  profileNewPassword: document.getElementById("profileNewPassword"),
  profilePasswordBtn: document.getElementById("profilePasswordBtn"),
  profileMessage: document.getElementById("profileMessage"),
  sessionDetailSection: document.getElementById("sessionDetailSection"),
  sessionDetailMode: document.getElementById("sessionDetailMode"),
  sessionDetailImage: document.getElementById("sessionDetailImage"),
  sessionDetailDate: document.getElementById("sessionDetailDate"),
  sessionDetailFavorite: document.getElementById("sessionDetailFavorite"),
  sessionDetailScore: document.getElementById("sessionDetailScore"),
  sessionDetailFocus: document.getElementById("sessionDetailFocus"),
  sessionDetailSummary: document.getElementById("sessionDetailSummary"),
  sessionDetailNote: document.getElementById("sessionDetailNote"),
  sessionDetailSaveNote: document.getElementById("sessionDetailSaveNote"),
  sessionDetailExport: document.getElementById("sessionDetailExport"),
  sessionDetailRestore: document.getElementById("sessionDetailRestore"),
  sessionDetailBack: document.getElementById("sessionDetailBack"),
  sessionDetailTips: document.getElementById("sessionDetailTips"),
  sessionDetailFile: document.getElementById("sessionDetailFile"),
  chatboxSection: document.getElementById("chatboxSection"),
  chatPhoto: document.getElementById("chatPhoto"),
  chatPhotoScore: document.getElementById("chatPhotoScore"),
  chatPhotoSummary: document.getElementById("chatPhotoSummary"),
  chatMessages: document.getElementById("chatMessages"),
  chatInput: document.getElementById("chatInput"),
  chatSendBtn: document.getElementById("chatSendBtn"),
  chatBackBtn: document.getElementById("chatBackBtn"),
  profileBtn: document.getElementById("profileBtn"),
  profileInitials: document.getElementById("profileInitials"),
  authModal: document.getElementById("authModal"),
  authModalTitle: document.getElementById("authModalTitle"),
  authClose: document.getElementById("authClose"),
  authTabs: document.getElementById("authTabs"),
  authLoginTab: document.getElementById("authLoginTab"),
  authSignupTab: document.getElementById("authSignupTab"),
  authLoggedInPanel: document.getElementById("authLoggedInPanel"),
  authLoginPanel: document.getElementById("authLoginPanel"),
  authSignupPanel: document.getElementById("authSignupPanel"),
  loginIdentifier: document.getElementById("loginIdentifier"),
  loginPassword: document.getElementById("loginPassword"),
  signupFirstName: document.getElementById("signupFirstName"),
  signupLastName: document.getElementById("signupLastName"),
  signupIdentifier: document.getElementById("signupIdentifier"),
  signupPassword: document.getElementById("signupPassword"),
  authError: document.getElementById("authError"),
  authFooter: document.getElementById("authFooter"),
  authCancel: document.getElementById("authCancel"),
  authSubmit: document.getElementById("authSubmit"),
  accountStatus: document.getElementById("accountStatus"),
  accountLogoutBtn: document.getElementById("accountLogoutBtn"),
  adminBar: document.getElementById("adminBar"),
  adminResetBtn: document.getElementById("adminResetBtn"),
  adminLogoutBtn: document.getElementById("adminLogoutBtn"),
  buttonEditModal: document.getElementById("buttonEditModal"),
  buttonEditName: document.getElementById("buttonEditName"),
  buttonEditColor: document.getElementById("buttonEditColor"),
  buttonEditLocation: document.getElementById("buttonEditLocation"),
  buttonEditVisible: document.getElementById("buttonEditVisible"),
  buttonEditClose: document.getElementById("buttonEditClose"),
  buttonEditCancel: document.getElementById("buttonEditCancel"),
  buttonEditSave: document.getElementById("buttonEditSave"),
  avgScore: document.getElementById("avgScore"),
  bestScore: document.getElementById("bestScore"),
  sessionCount: document.getElementById("sessionCount"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  progressChart: document.getElementById("progressChart"),
  chartEmpty: document.getElementById("chartEmpty"),
  historyList: document.getElementById("historyList"),
  historyAllBtn: document.getElementById("historyAllBtn"),
  historyFavoritesBtn: document.getElementById("historyFavoritesBtn"),
  adminAccountsNav: document.getElementById("adminAccountsNav"),
  adminAccountsSection: document.getElementById("adminAccountsSection"),
  adminAccountCount: document.getElementById("adminAccountCount"),
  adminAccountList: document.getElementById("adminAccountList"),
  adminSelectedAccountLabel: document.getElementById("adminSelectedAccountLabel"),
  adminAccountDetails: document.getElementById("adminAccountDetails"),
  adminSelectedHistoryCount: document.getElementById("adminSelectedHistoryCount"),
  adminAccountHistory: document.getElementById("adminAccountHistory"),
  adminAccountSearch: document.getElementById("adminAccountSearch"),
  adminAccountSort: document.getElementById("adminAccountSort"),
  adminTotalAccounts: document.getElementById("adminTotalAccounts"),
  adminTotalAnalyses: document.getElementById("adminTotalAnalyses"),
  adminActiveAccounts: document.getElementById("adminActiveAccounts"),
  adminGlobalBest: document.getElementById("adminGlobalBest"),
};

class PortraitValidationError extends Error {
  constructor(title, message, code = "invalid") {
    super(message);
    this.name = "PortraitValidationError";
    this.title = title;
    this.code = code;
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundToOne(value) {
  return Math.round(value * 10) / 10;
}

function closenessScore(value, target, tolerance) {
  if (tolerance === 0) {
    return 0;
  }
  return clamp(1 - Math.abs(value - target) / tolerance, 0, 1);
}

function average(values) {
  const safeValues = values.filter((value) => Number.isFinite(value));
  if (!safeValues.length) {
    return 0;
  }
  return safeValues.reduce((sum, value) => sum + value, 0) / safeValues.length;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 KB";
  }

  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatDate(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getFileSignature(file) {
  if (!file) {
    return "";
  }

  return [file.name, file.size, file.lastModified].join("::");
}

function updateValidationState(partialState) {
  Object.assign(state.validation, partialState);

  elements.validationCard.dataset.state = state.validation.status;
  elements.validationTitle.textContent = state.validation.title;
  elements.validationMessage.textContent = state.validation.message;
  elements.validationDot.setAttribute("aria-label", state.validation.title);

  syncButtons();
}

function resetValidationState(file = state.file) {
  Object.assign(state.validation, {
    ...DEFAULT_VALIDATION_STATE,
    fileSignature: getFileSignature(file),
  });

  elements.validationCard.dataset.state = state.validation.status;
  elements.validationTitle.textContent = state.validation.title;
  elements.validationMessage.textContent = state.validation.message;
  elements.validationDot.setAttribute("aria-label", state.validation.title);

  syncButtons();
}

function syncButtons() {
  const hasFile = Boolean(state.file);
  const canAnalyze = hasFile && !state.isAnalyzing && state.validation.status === "valid";
  const canReset = hasFile && !state.isAnalyzing;

  elements.analyzeBtn.disabled = !canAnalyze;
  elements.resetBtn.disabled = !canReset;
}

function setLoading(isVisible, options = {}) {
  state.isAnalyzing = isVisible;

  if (isVisible) {
    elements.loadingTitle.textContent = options.title || DEFAULT_LOADING_STATE.title;
    elements.loadingText.textContent = options.message || DEFAULT_LOADING_STATE.message;
  } else {
    elements.loadingTitle.textContent = DEFAULT_LOADING_STATE.title;
    elements.loadingText.textContent = DEFAULT_LOADING_STATE.message;
  }

  elements.loadingOverlay.classList.toggle("hidden", !isVisible);
  syncButtons();
}

function setPreview(file, dataUrl) {
  state.file = file;
  state.previewUrl = dataUrl;

  elements.previewImage.src = dataUrl;
  elements.previewImage.alt = file.name ? `Preview of ${file.name}` : "Uploaded preview";
  elements.emptyPreview.classList.add("hidden");
  elements.previewPanel.classList.add("has-image");
  elements.fileMeta.textContent = `${file.name} • ${formatBytes(file.size)}`;
  resetResultsState();

  hideFaceOverlay();
  resetValidationState(file);
  syncButtons();
}

function resultText(key) {
  const labels = {
    en: {
      uploadForScore: "Upload a photo to generate your first feedback snapshot.",
      waiting: "Waiting",
      lightingDesc: "Balanced lighting feedback will appear here.",
      styleDesc: "Styling and photo polish guidance will appear here.",
      postureDesc: "Body-language tips for the next photo will appear here.",
      confidenceDesc: "Presence-oriented coaching will appear here.",
    },
    fr: {
      uploadForScore: "Téléversez une photo pour générer votre premier instantané de retour.",
      waiting: "En attente",
      lightingDesc: "Le retour sur l'éclairage équilibré apparaîtra ici.",
      styleDesc: "Les conseils de style et de polissage photo apparaîtront ici.",
      postureDesc: "Les conseils de langage corporel pour la prochaine photo apparaîtront ici.",
      confidenceDesc: "Le coaching orienté présence apparaîtra ici.",
    },
  };

  const lang = getCurrentLang();
  return labels[lang]?.[key] || labels.en[key] || key;
}

function resetResultsState() {
  state.analysis = null;
  state.lastAnalysis = null;
  state.chatMessages = [];
  elements.resultsSection.classList.add("hidden");
  elements.scoreRing.style.setProperty("--score", "0");
  elements.scoreValue.textContent = "0.0";
  elements.scoreSummary.textContent = resultText("uploadForScore");
  elements.scoreBar.style.width = "0%";
  elements.lightingLabel.textContent = resultText("waiting");
  elements.lightingText.textContent = resultText("lightingDesc");
  elements.styleLabel.textContent = resultText("waiting");
  elements.styleText.textContent = resultText("styleDesc");
  elements.postureLabel.textContent = resultText("waiting");
  elements.postureText.textContent = resultText("postureDesc");
  elements.confidenceLabel.textContent = resultText("waiting");
  elements.confidenceText.textContent = resultText("confidenceDesc");
  elements.tipsGrid.innerHTML = "";
  elements.openChatBtn.classList.add("hidden");
  elements.editedImageContainer.classList.add("hidden");
  elements.beforeImage.removeAttribute("src");
  elements.editedImage.removeAttribute("src");
  elements.downloadEditedBtn.classList.add("hidden");
  elements.downloadEditedBtn.removeAttribute("href");
  switchTab("score");
}

function clearPreview() {
  state.file = null;
  state.currentFile = null;
  state.previewUrl = "";
  elements.photoInput.value = "";
  elements.previewImage.removeAttribute("src");
  elements.previewImage.alt = "Uploaded preview";
  elements.previewPanel.classList.remove("has-image");
  elements.emptyPreview.classList.remove("hidden");
  elements.fileMeta.textContent = translate("no-image-selected");
  resetResultsState();

  hideFaceOverlay();
  resetValidationState(null);
  setLoading(false);
  syncButtons();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the image file."));
    reader.readAsDataURL(file);
  });
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The image could not be loaded."));
    };

    image.src = objectUrl;
  });
}

function validateImageFile(file) {
  console.log('Validating file:', file.type);
  if (!file) {
    return false;
  }

  if (!file.type.startsWith("image/")) {
    window.alert("Please upload a valid image file.");
    return false;
  }

  return true;
}

async function handleSelectedFile(file) {
  if (!requireAccountForUpload()) {
    return;
  }

  if (!validateImageFile(file)) {
    return;
  }

  state.currentFile = file;
  console.log('Handling selected file:', file.name);

  try {
    const dataUrl = await readFileAsDataUrl(file);
    setPreview(file, dataUrl);
    if (getAnalysisMode() !== "product") {
      queuePortraitValidation(file);
    } else {
      updateValidationState({
        status: "valid",
        title: getCurrentLang() === 'fr' ? "Mode produit prêt" : "Product mode ready",
        message: getCurrentLang() === 'fr'
          ? "La validation portrait est ignorée pour analyser un produit ou un objet."
          : "Portrait validation is skipped for product or object analysis.",
        details: null,
        fileSignature: getFileSignature(file),
        promise: null,
      });
    }
  } catch (error) {
    console.error(error);
    window.alert("Could not load that image. Try a different file.");
  }
}

function attachDragAndDrop() {
  const activeEvents = ["dragenter", "dragover"];
  const inactiveEvents = ["dragleave", "dragend", "drop"];

  activeEvents.forEach((eventName) => {
    elements.dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.dropZone.classList.add("is-active");
    });
  });

  inactiveEvents.forEach((eventName) => {
    elements.dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.dropZone.classList.remove("is-active");
    });
  });

  elements.dropZone.addEventListener("drop", (event) => {
    const [file] = event.dataTransfer?.files || [];
    if (file) {
      handleSelectedFile(file);
    }
  });
}

function normalizeIdentifier(value) {
  return value.trim().toLowerCase();
}

function getAccounts() {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

function saveAccounts(accounts) {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getCurrentHistoryKey() {
  return state.currentUser ? `${HISTORY_KEY}:${state.currentUser.identifier}` : `${HISTORY_KEY}:guest`;
}

function getHistoryKeyForIdentifier(identifier) {
  return `${HISTORY_KEY}:${normalizeIdentifier(identifier)}`;
}

function getHistoryForIdentifier(identifier) {
  try {
    const raw = window.localStorage.getItem(getHistoryKeyForIdentifier(identifier));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

function findAccount(identifier) {
  const normalizedIdentifier = normalizeIdentifier(identifier);
  return getAccounts().find((account) => account.identifier === normalizedIdentifier) || null;
}

function updateAccountLastLogin(identifier) {
  const normalizedIdentifier = normalizeIdentifier(identifier);
  const accounts = getAccounts();
  const index = accounts.findIndex((account) => account.identifier === normalizedIdentifier);
  if (index === -1) return null;

  accounts[index] = {
    ...accounts[index],
    lastLoginAt: new Date().toISOString(),
  };
  saveAccounts(accounts);
  return accounts[index];
}

function setCurrentUser(account) {
  state.currentUser = account
    ? {
        firstName: account.firstName,
        lastName: account.lastName,
        identifier: account.identifier,
        lastLoginAt: account.lastLoginAt,
        isAdmin: Boolean(account.isAdmin),
      }
    : null;

  if (state.currentUser) {
    window.localStorage.setItem(CURRENT_ACCOUNT_KEY, state.currentUser.identifier);
  } else {
    window.localStorage.removeItem(CURRENT_ACCOUNT_KEY);
  }

  updateProfileButton();
  renderDashboard();
  renderProfile();
}

function restoreCurrentUser() {
  const identifier = window.localStorage.getItem(CURRENT_ACCOUNT_KEY);
  if (!identifier) {
    updateProfileButton();
    return;
  }

  const account = findAccount(identifier);
  setCurrentUser(account);
}

function getCurrentLang() {
  return localStorage.getItem('lang') || 'en';
}

function getAnalysisMode() {
  return ANALYSIS_MODES[state.analysisMode] ? state.analysisMode : "instagram";
}

function getAnalysisModeLabel(mode = getAnalysisMode()) {
  const config = ANALYSIS_MODES[mode] || ANALYSIS_MODES.instagram;
  return config[getCurrentLang()] || config.en;
}

function getAnalysisModePrompt(mode = getAnalysisMode()) {
  const config = ANALYSIS_MODES[mode] || ANALYSIS_MODES.instagram;
  return getCurrentLang() === 'fr' ? config.promptFr : config.promptEn;
}

function adminText(key, values = {}) {
  const labels = {
    en: {
      noAnalysisTitle: "No analyses",
      noAnalysisText: "This account has not run an analysis yet.",
      status: "Status",
      empty: "Empty",
      savedAnalysis: "Saved analysis",
      savedResult: "Saved result for this session.",
      session: "Session",
      noAccount: "No account",
      zeroSessions: "0 sessions",
      selectAccount: "Select an account to display its information.",
      lastName: "Last name",
      firstName: "First name",
      identifier: "Identifier",
      lastLoginAt: "Last login",
      neverLoggedIn: "Never",
      passwordUpdated: "Password updated.",
      passwordTooShort: "Use at least 4 characters.",
      createdAt: "Created on",
      analyses: "Analyses",
      averageScore: "Average score",
      bestScore: "Best score",
      deleteAccount: "Delete account",
      confirmDelete: "Delete account @{identifier} and all its analyses?",
      accountCount: "{count} account{plural}",
      historyCount: "{count} session{plural}",
      noAccounts: "No accounts created.",
      analysisCount: "{count} analysis{plural}",
    },
    fr: {
      noAnalysisTitle: "Aucune analyse",
      noAnalysisText: "Ce compte n'a pas encore lancé d'analyse.",
      status: "Statut",
      empty: "Vide",
      savedAnalysis: "Analyse enregistrée",
      savedResult: "Résultat sauvegardé pour cette session.",
      session: "Session",
      noAccount: "Aucun compte",
      zeroSessions: "0 session",
      selectAccount: "Sélectionne un compte pour afficher ses informations.",
      lastName: "Nom",
      firstName: "Prénom",
      identifier: "Identifiant",
      lastLoginAt: "Dernière connexion",
      neverLoggedIn: "Jamais",
      passwordUpdated: "Mot de passe mis à jour.",
      passwordTooShort: "Utilisez au moins 4 caractères.",
      createdAt: "Créé le",
      analyses: "Analyses",
      averageScore: "Score moyen",
      bestScore: "Meilleur score",
      deleteAccount: "Supprimer le compte",
      confirmDelete: "Supprimer le compte @{identifier} et toutes ses analyses ?",
      accountCount: "{count} compte{plural}",
      historyCount: "{count} session{plural}",
      noAccounts: "Aucun compte créé.",
      analysisCount: "{count} analyse{plural}",
    },
  };

  const lang = getCurrentLang();
  let text = labels[lang]?.[key] || labels.en[key] || key;
  Object.entries(values).forEach(([name, value]) => {
    text = text.replaceAll(`{${name}}`, String(value));
  });
  return text;
}

function historyText(key) {
  const labels = {
    en: {
      noSessions: "No sessions yet",
      noSessionsText: "Run your first analysis to build a local progress trail.",
      status: "Status",
      waiting: "Waiting",
      latestFeedback: "Latest feedback",
      savedFeedback: "Photo-specific feedback saved for this session.",
      thumbnailAlt: "Analyzed photo thumbnail",
      session: "Session",
      readPrefix: "Photo-specific read",
      darkLighting: "dark lighting",
      brightHighlights: "bright highlights",
      lowContrast: "low contrast",
      mutedColors: "muted colors",
      offCenterFraming: "off-center framing",
      subjectTooFar: "subject too far from the camera",
      noticeableTilt: "noticeable tilt",
      olderSessionMissing: "This older session does not have enough saved data to reopen.",
      previewAlt: "Preview of reopened analysis session",
      restoredFileMeta: "Reopened session",
      restoredTitle: "Session restored",
      restoredMessage: "Preview and results restored from local history.",
      favorite: "Favorite",
      notePlaceholder: "Add a personal note",
      saveNote: "Save note",
      noteSaved: "Note saved.",
      noFavorites: "No favorites yet",
      noFavoritesText: "Mark an analysis as favorite to find it here.",
      exportTitle: "Photo analysis report",
      originalPhoto: "Original photo",
      improvedPhoto: "Improved photo",
    },
    fr: {
      noSessions: "Aucune session",
      noSessionsText: "Lance ta première analyse pour créer ton historique local.",
      status: "Statut",
      waiting: "En attente",
      latestFeedback: "Dernier retour",
      savedFeedback: "Retour personnalisé sauvegardé pour cette session.",
      thumbnailAlt: "Miniature de la photo analysée",
      session: "Session",
      readPrefix: "Lecture personnalisée",
      darkLighting: "éclairage trop sombre",
      brightHighlights: "hautes lumières trop fortes",
      lowContrast: "contraste faible",
      mutedColors: "couleurs ternes",
      offCenterFraming: "cadrage décentré",
      subjectTooFar: "sujet trop loin de l'appareil",
      noticeableTilt: "inclinaison visible",
      olderSessionMissing: "Cette ancienne session n'a pas assez de données pour être réouverte.",
      previewAlt: "Aperçu de la session d'analyse restaurée",
      restoredFileMeta: "Session restaurée",
      restoredTitle: "Session restaurée",
      restoredMessage: "Aperçu et résultats restaurés depuis l'historique local.",
      favorite: "Favori",
      notePlaceholder: "Ajouter une note personnelle",
      saveNote: "Enregistrer la note",
      noteSaved: "Note enregistrée.",
      noFavorites: "Aucun favori",
      noFavoritesText: "Marque une analyse comme favori pour la retrouver ici.",
      exportTitle: "Rapport d'analyse photo",
      originalPhoto: "Photo originale",
      improvedPhoto: "Photo améliorée",
    },
  };

  const lang = getCurrentLang();
  return labels[lang]?.[key] || labels.en[key] || key;
}

function updateProfileButton() {
  if (!elements.profileInitials) return;

  if (!state.currentUser) {
    elements.profileInitials.textContent = '?';
    elements.profileBtn.classList.remove('is-authenticated');
    elements.profileBtn.title = getCurrentLang() === 'fr' ? 'Se connecter' : 'Sign in';
    elements.profileNav?.classList.add('hidden');
    closeProfilePage();
    return;
  }

  const initials = `${state.currentUser.firstName?.[0] || ''}${state.currentUser.lastName?.[0] || ''}` || state.currentUser.identifier.slice(0, 2);
  elements.profileInitials.textContent = initials.toUpperCase();
  elements.profileBtn.classList.add('is-authenticated');
  elements.profileBtn.title = `${state.currentUser.firstName} ${state.currentUser.lastName}`.trim();
  elements.profileNav?.classList.toggle('hidden', Boolean(state.currentUser.isAdmin));
  elements.profileSection?.classList.toggle('hidden', !state.profilePageOpen || Boolean(state.currentUser.isAdmin));
}

function switchAuthMode(mode) {
  state.authMode = mode;
  const isSignup = mode === 'signup';

  elements.authLoginTab.classList.toggle('active', !isSignup);
  elements.authSignupTab.classList.toggle('active', isSignup);
  elements.authLoginPanel.classList.toggle('active', !isSignup);
  elements.authSignupPanel.classList.toggle('active', isSignup);
  elements.authSubmit.textContent = isSignup
    ? (getCurrentLang() === 'fr' ? 'Inscription' : 'Sign up')
    : (getCurrentLang() === 'fr' ? 'Connexion' : 'Login');
  elements.authError.textContent = '';
}

function openAuthModal(mode = 'login') {
  elements.authModal.classList.remove('hidden');
  elements.authError.textContent = '';

  const isLoggedIn = Boolean(state.currentUser);
  elements.authTabs.classList.toggle('hidden', isLoggedIn);
  elements.authLoginPanel.classList.toggle('active', !isLoggedIn && mode !== 'signup');
  elements.authSignupPanel.classList.toggle('active', !isLoggedIn && mode === 'signup');
  elements.authLoggedInPanel.classList.toggle('active', isLoggedIn);
  elements.authFooter.classList.toggle('hidden', isLoggedIn);

  if (isLoggedIn) {
    elements.accountStatus.textContent = state.currentUser.isAdmin
      ? 'bienvenue maître'
      : `${state.currentUser.firstName} ${state.currentUser.lastName} (@${state.currentUser.identifier})`;
    return;
  }

  switchAuthMode(mode);
  const firstInput = mode === 'signup' ? elements.signupFirstName : elements.loginIdentifier;
  firstInput.focus();
}

function closeAuthModal() {
  elements.authModal.classList.add('hidden');
}

function handleSignup() {
  const firstName = elements.signupFirstName.value.trim();
  const lastName = elements.signupLastName.value.trim();
  const identifier = normalizeIdentifier(elements.signupIdentifier.value);
  const password = elements.signupPassword.value;

  if (!firstName || !lastName || !identifier || !password) {
    elements.authError.textContent = getCurrentLang() === 'fr'
      ? 'Tous les champs sont obligatoires.'
      : 'All fields are required.';
    return;
  }

  const accounts = getAccounts();
  if (accounts.some((account) => account.identifier === identifier)) {
    elements.authError.textContent = getCurrentLang() === 'fr'
      ? 'Cet identifiant existe déjà.'
      : 'This identifier already exists.';
    return;
  }

  const now = new Date().toISOString();
  const account = {
    firstName,
    lastName,
    identifier,
    password,
    createdAt: now,
    lastLoginAt: now,
  };

  accounts.push(account);
  saveAccounts(accounts);
  setCurrentUser(account);
  closeAuthModal();
}

function handleLogin() {
  const identifier = normalizeIdentifier(elements.loginIdentifier.value);
  const password = elements.loginPassword.value;

  if (identifier === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    setCurrentUser({
      firstName: 'Maître',
      lastName: '',
      identifier: ADMIN_USERNAME,
      lastLoginAt: new Date().toISOString(),
      isAdmin: true,
    });
    state.isAdmin = true;
    localStorage.setItem('isAdmin', 'true');
    updateAdminMode();
    elements.authError.textContent = 'bienvenue maître';
    closeAuthModal();
    return;
  }

  const account = findAccount(identifier);

  if (!account || account.password !== password) {
    elements.authError.textContent = getCurrentLang() === 'fr'
      ? 'Identifiant ou mot de passe incorrect.'
      : 'Invalid identifier or password.';
    return;
  }

  setCurrentUser(updateAccountLastLogin(account.identifier) || account);
  closeAuthModal();
}

function handleAuthSubmit() {
  if (state.authMode === 'signup') {
    handleSignup();
  } else {
    handleLogin();
  }
}

function handleAccountLogout() {
  if (state.isAdmin) {
    state.isAdmin = false;
    localStorage.setItem('isAdmin', 'false');
    updateAdminMode();
  }

  setCurrentUser(null);
  closeAuthModal();
  closeSessionDetailPage();
  closeChatboxPage();
  clearPreview();
  renderDashboard();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderProfile() {
  if (!elements.profileDetails) return;

  if (!state.currentUser || state.currentUser.isAdmin) {
    elements.profileDetails.innerHTML = "";
    return;
  }

  const account = findAccount(state.currentUser.identifier) || state.currentUser;
  const history = getHistoryForIdentifier(account.identifier);
  const scores = history.map((entry) => Number(entry.score)).filter(Number.isFinite);
  const average = scores.length ? roundToOne(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
  const best = scores.length ? Math.max(...scores) : 0;

  elements.profileDetails.innerHTML = `
    <div><dt>${adminText('lastName')}</dt><dd>${escapeHtml(account.lastName || '-')}</dd></div>
    <div><dt>${adminText('firstName')}</dt><dd>${escapeHtml(account.firstName || '-')}</dd></div>
    <div><dt>${adminText('identifier')}</dt><dd>@${escapeHtml(account.identifier)}</dd></div>
    <div><dt>${adminText('lastLoginAt')}</dt><dd>${escapeHtml(account.lastLoginAt ? formatDate(account.lastLoginAt) : adminText('neverLoggedIn'))}</dd></div>
    <div><dt>${adminText('analyses')}</dt><dd>${history.length}</dd></div>
    <div><dt>${adminText('averageScore')}</dt><dd>${average.toFixed(1)}</dd></div>
    <div><dt>${adminText('bestScore')}</dt><dd>${Number(best).toFixed(1)}</dd></div>
  `;
}

function openProfilePage() {
  if (!state.currentUser || state.currentUser.isAdmin) return;

  state.profilePageOpen = true;
  closeAdminAccountsPage();
  closeSessionDetailPage();
  closeChatboxPage();
  document.body.classList.add('profile-page');
  elements.profileSection.classList.remove('hidden');
  elements.profileNav.classList.add('active');
  renderProfile();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeProfilePage() {
  state.profilePageOpen = false;
  document.body.classList.remove('profile-page');
  elements.profileSection?.classList.add('hidden');
  elements.profileNav?.classList.remove('active');
}

function changeCurrentUserPassword() {
  if (!state.currentUser || state.currentUser.isAdmin) return;
  const nextPassword = elements.profileNewPassword.value.trim();

  if (nextPassword.length < 4) {
    elements.profileMessage.textContent = adminText('passwordTooShort');
    return;
  }

  const accounts = getAccounts();
  const index = accounts.findIndex((account) => account.identifier === state.currentUser.identifier);
  if (index === -1) return;

  accounts[index] = {
    ...accounts[index],
    password: nextPassword,
  };
  saveAccounts(accounts);
  elements.profileNewPassword.value = "";
  elements.profileMessage.textContent = adminText('passwordUpdated');
}

function requireAccountForUpload() {
  if (state.currentUser) return true;

  const currentLang = getCurrentLang();
  elements.photoInput.value = '';
  openAuthModal('login');
  elements.authError.textContent = currentLang === 'fr'
    ? 'Connectez-vous ou inscrivez-vous pour téléverser une photo.'
    : 'Sign in or create an account to upload a photo.';
  return false;
}

function getHistory() {
  try {
    if (!state.currentUser) return [];

    const raw = window.localStorage.getItem(getCurrentHistoryKey());
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

function saveHistory(history) {
  if (!state.currentUser) return;

  window.localStorage.setItem(getCurrentHistoryKey(), JSON.stringify(history.slice(0, 12)));
}

function updateHistoryEntry(historyId, patch) {
  const history = getHistory();
  const index = history.findIndex((entry) => entry.id === historyId);
  if (index === -1) return null;

  history[index] = {
    ...history[index],
    ...patch,
  };
  saveHistory(history);
  renderDashboard();
  return history[index];
}

async function createHistoryImage(file, size, quality = 0.72) {
  if (!file) return "";

  try {
    const image = await loadImageFromFile(file);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const scale = Math.max(size / image.width, size / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const offsetX = (size - drawWidth) / 2;
    const offsetY = (size - drawHeight) / 2;

    canvas.width = size;
    canvas.height = size;
    context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
    return canvas.toDataURL('image/jpeg', quality);
  } catch (error) {
    console.warn('Could not create history image:', error);
    return "";
  }
}

function createHistoryThumbnail(file) {
  return createHistoryImage(file, 96, 0.72);
}

function createHistoryPreview(file) {
  return createHistoryImage(file, 512, 0.78);
}

function getHistoryFocus(analysis) {
  const metrics = analysis.metrics || {};
  const portrait = analysis.portrait || {};
  const aiTip = analysis.aiTips?.[0];

  if (aiTip) return aiTip;
  if (portrait.areaScore < 0.55) return translate("tip-crop-title");
  if (portrait.centeringScore < 0.58) return translate("tip-framing-title");
  if (metrics.brightness < 100 || metrics.brightness > 192) return translate("tip-lighting-title");
  if (metrics.edgeDensity < 0.035) return translate("tip-clarity-title");
  if (metrics.saturation < 40) return translate("tip-styling-title");

  return analysis.primaryTip || historyText('latestFeedback');
}

function getHistorySummary(analysis) {
  const metrics = analysis.metrics || {};
  const portrait = analysis.portrait || {};
  const observation = analysis.aiJustification?.[0];

  if (observation) return observation;

  const details = [];
  if (metrics.brightness < 100) details.push(historyText('darkLighting'));
  if (metrics.brightness > 192) details.push(historyText('brightHighlights'));
  if (metrics.contrast < 30) details.push(historyText('lowContrast'));
  if (metrics.saturation < 40) details.push(historyText('mutedColors'));
  if (portrait.centeringScore < 0.58) details.push(historyText('offCenterFraming'));
  if (portrait.areaScore < 0.55) details.push(historyText('subjectTooFar'));
  if (portrait.tiltScore < 0.66) details.push(historyText('noticeableTilt'));

  if (details.length) {
    return `${historyText('readPrefix')}: ${details.slice(0, 3).join(", ")}.`;
  }

  return analysis.summary || historyText('savedFeedback');
}

function createAnalysisSnapshot(analysis) {
  return {
    score: analysis.score,
    summary: analysis.summary,
    primaryTip: analysis.primaryTip,
    mode: analysis.mode,
    metrics: analysis.metrics,
    portrait: analysis.portrait,
    normalized: analysis.normalized,
    aiJustification: analysis.aiJustification,
    aiTips: analysis.aiTips,
    aiLanguage: analysis.aiLanguage,
    feedback: analysis.feedback,
    tips: analysis.tips,
  };
}

async function addHistoryEntry(analysis, file) {
  const history = getHistory();
  const thumbnail = await createHistoryThumbnail(file);
  const previewImage = await createHistoryPreview(file);
  history.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    score: analysis.score,
    mode: analysis.mode || getAnalysisMode(),
    summary: getHistorySummary(analysis),
    focus: getHistoryFocus(analysis),
    language: getCurrentLang(),
    favorite: false,
    note: "",
    thumbnail,
    previewImage,
    fileName: file?.name || "",
    analysisSnapshot: createAnalysisSnapshot(analysis),
    createdAt: new Date().toISOString(),
  });
  saveHistory(history);
  renderDashboard();
}

function clearHistory() {
  if (!state.currentUser) {
    openAuthModal('login');
    return;
  }

  window.localStorage.removeItem(getCurrentHistoryKey());
  renderDashboard();
}

async function ensureFaceDetectorReady() {
  if (state.faceDetector) {
    return state.faceDetector;
  }

  if (state.faceDetectorPromise) {
    return state.faceDetectorPromise;
  }

  state.faceDetectorPromise = (async () => {
    const visionModule = await import(MEDIAPIPE_BUNDLE_URL);
    const { FaceDetector, FilesetResolver } = visionModule;
    const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

    try {
      return await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MEDIAPIPE_FACE_MODEL_URL,
          delegate: "GPU",
        },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.55,
        minSuppressionThreshold: 0.35,
      });
    } catch (gpuError) {
      console.warn("GPU delegate unavailable, falling back to the default delegate.", gpuError);
      return FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MEDIAPIPE_FACE_MODEL_URL,
        },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.55,
        minSuppressionThreshold: 0.35,
      });
    }
  })()
    .then((detector) => {
      state.faceDetector = detector;
      return detector;
    })
    .catch((error) => {
      state.faceDetectorPromise = null;
      throw error;
    });

  return state.faceDetectorPromise;
}

function normalizeFaceBox(rawBox, imageWidth, imageHeight) {
  const originX = clamp(Number(rawBox?.originX) || 0, 0, imageWidth);
  const originY = clamp(Number(rawBox?.originY) || 0, 0, imageHeight);
  const width = clamp(Number(rawBox?.width) || 0, 1, imageWidth - originX);
  const height = clamp(Number(rawBox?.height) || 0, 1, imageHeight - originY);

  return {
    originX,
    originY,
    width,
    height,
  };
}

function toPixelPoint(point, imageWidth, imageHeight) {
  if (!point) {
    return null;
  }

  const x = point.x <= 1 ? point.x * imageWidth : point.x;
  const y = point.y <= 1 ? point.y * imageHeight : point.y;

  return { x, y };
}

function getDistance(pointA, pointB) {
  if (!pointA || !pointB) {
    return 0;
  }

  return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
}

function derivePortraitMetrics(detection, image) {
  const imageWidth = image.naturalWidth || image.width;
  const imageHeight = image.naturalHeight || image.height;
  const box = normalizeFaceBox(detection.boundingBox, imageWidth, imageHeight);
  const keypoints = Array.isArray(detection.keypoints)
    ? detection.keypoints.map((point) => toPixelPoint(point, imageWidth, imageHeight)).filter(Boolean)
    : [];

  const [leftEye, rightEye, nose, mouth] = keypoints;
  const confidence = clamp(detection.categories?.[0]?.score ?? 0, 0, 1);
  const areaRatio = (box.width * box.height) / Math.max(imageWidth * imageHeight, 1);
  const centerX = (box.originX + box.width / 2) / imageWidth;
  const centerY = (box.originY + box.height / 2) / imageHeight;
  const eyeDistanceRatio = box.width > 0 ? getDistance(leftEye, rightEye) / box.width : 0;
  const eyeLineDelta = box.height > 0 && leftEye && rightEye
    ? Math.abs(leftEye.y - rightEye.y) / box.height
    : 1;
  const mouthBelowEyes = Boolean(
    mouth && leftEye && rightEye && mouth.y > Math.max(leftEye.y, rightEye.y)
  );
  const noseBelowEyes = Boolean(
    nose && leftEye && rightEye && nose.y > (leftEye.y + rightEye.y) / 2 - box.height * 0.08
  );
  const noseAboveMouth = Boolean(nose && mouth && nose.y < mouth.y + box.height * 0.06);
  const noseBetweenEyesX = Boolean(
    nose &&
      leftEye &&
      rightEye &&
      nose.x > Math.min(leftEye.x, rightEye.x) - box.width * 0.18 &&
      nose.x < Math.max(leftEye.x, rightEye.x) + box.width * 0.18
  );
  const mouthNearNoseX = Boolean(
    nose && mouth && Math.abs(mouth.x - nose.x) / Math.max(box.width, 1) < 0.3
  );
  const eyeDistanceScore = clamp(closenessScore(eyeDistanceRatio, 0.34, 0.22), 0, 1);
  const eyeLevelScore = clamp(1 - eyeLineDelta / 0.18, 0, 1);
  const keypointScore = clamp(keypoints.length / 6, 0, 1);
  const geometryScore = average([
    keypointScore,
    eyeDistanceScore,
    eyeLevelScore,
    mouthBelowEyes ? 1 : 0,
    noseBelowEyes ? 1 : 0,
    noseAboveMouth ? 1 : 0,
    noseBetweenEyesX ? 1 : 0,
    mouthNearNoseX ? 1 : 0,
  ]);
  const tilt = leftEye && rightEye ? (rightEye.y - leftEye.y) / Math.max(box.height, 1) : 0;
  const tiltScore = clamp(1 - Math.abs(tilt) / 0.14, 0, 1);
  const horizontalScore = closenessScore(centerX, 0.5, 0.34);
  const verticalScore = closenessScore(centerY, 0.42, 0.26);
  const centeringScore = clamp(horizontalScore * 0.56 + verticalScore * 0.44, 0, 1);
  const areaScore = clamp(closenessScore(areaRatio, 0.16, 0.14), 0, 1);

  return {
    imageWidth,
    imageHeight,
    box,
    keypoints,
    confidence,
    areaRatio,
    areaScore,
    centerX,
    centerY,
    centeringScore,
    eyeDistanceRatio,
    eyeLineDelta,
    geometryScore,
    tilt,
    tiltScore,
  };
}

function validatePortraitDetections(detections, image) {
  const candidates = detections.filter((detection) => {
    const confidence = detection.categories?.[0]?.score ?? 0;
    return confidence >= 0.55;
  });

  if (!candidates.length) {
    throw new PortraitValidationError(
      "No face detected",
      "Upload one clear portrait with a visible human face before running the score. Objects and product shots stay blocked."
    );
  }

  if (candidates.length > 1) {
    throw new PortraitValidationError(
      "Multiple faces detected",
      "Use a photo with one person only. The app will not score group photos because the feedback gets muddy fast."
    );
  }

  const portrait = derivePortraitMetrics(candidates[0], image);

  if (portrait.box.width < 72 || portrait.box.height < 72 || portrait.areaRatio < 0.045) {
    throw new PortraitValidationError(
      "Face too small in frame",
      "Move closer or crop tighter so the face takes up more of the image. The app needs a readable portrait, not a tiny speck of humanity."
    );
  }

  if (portrait.geometryScore < 0.64) {
    throw new PortraitValidationError(
      "Portrait not reliable enough",
      "The AI found a shape, but not a dependable human portrait. Try a clearer image with the eyes, nose, and mouth visible."
    );
  }

  return portrait;
}

function getCoverLayout(containerWidth, containerHeight, imageWidth, imageHeight) {
  const scale = Math.max(containerWidth / imageWidth, containerHeight / imageHeight);
  const renderWidth = imageWidth * scale;
  const renderHeight = imageHeight * scale;

  return {
    scale,
    offsetX: (containerWidth - renderWidth) / 2,
    offsetY: (containerHeight - renderHeight) / 2,
  };
}

function hideFaceOverlay() {
  elements.faceOverlay.classList.add("hidden");
  elements.faceBox.removeAttribute("style");
  elements.faceLabel.removeAttribute("style");
  elements.faceLabel.textContent = "Portrait detected";
}

function renderFaceOverlay(portrait = state.validation.details?.portrait) {
  if (
    !portrait ||
    !elements.previewPanel.classList.contains("has-image") ||
    !elements.previewFrame.clientWidth ||
    !elements.previewFrame.clientHeight
  ) {
    hideFaceOverlay();
    return;
  }

  const layout = getCoverLayout(
    elements.previewFrame.clientWidth,
    elements.previewFrame.clientHeight,
    portrait.imageWidth,
    portrait.imageHeight
  );

  const left = layout.offsetX + portrait.box.originX * layout.scale;
  const top = layout.offsetY + portrait.box.originY * layout.scale;
  const width = portrait.box.width * layout.scale;
  const height = portrait.box.height * layout.scale;
  const labelLeft = clamp(left, 12, Math.max(12, elements.previewFrame.clientWidth - 220));
  const labelTop = Math.max(12, top - 42);

  elements.faceOverlay.classList.remove("hidden");
  elements.faceBox.style.left = `${left}px`;
  elements.faceBox.style.top = `${top}px`;
  elements.faceBox.style.width = `${width}px`;
  elements.faceBox.style.height = `${height}px`;
  elements.faceLabel.style.left = `${labelLeft}px`;
  elements.faceLabel.style.top = `${labelTop}px`;
  elements.faceLabel.textContent = `Portrait verified • ${Math.round(
    portrait.confidence * 100
  )}% confidence`;
}

async function queuePortraitValidation(file) {
  if (!file) {
    return null;
  }

  const signature = getFileSignature(file);

  if (
    state.validation.status === "valid" &&
    state.validation.fileSignature === signature &&
    state.validation.details
  ) {
    renderFaceOverlay(state.validation.details.portrait);
    return state.validation.details;
  }

  if (state.validation.promise && state.validation.fileSignature === signature) {
    return state.validation.promise;
  }

  updateValidationState({
    status: "loading",
    title: "Checking for a real portrait",
    message:
      "The AI is verifying that this upload contains one clear human face before the score unlocks.",
    details: null,
    fileSignature: signature,
  });

  const promise = (async () => {
    try {
      const [image, detector] = await Promise.all([loadImageFromFile(file), ensureFaceDetectorReady()]);
      const detectionResult = detector.detect(image);
      const detections = Array.isArray(detectionResult?.detections)
        ? detectionResult.detections
        : [];
      const portrait = validatePortraitDetections(detections, image);
      const details = { image, portrait };

      if (!state.file || getFileSignature(state.file) !== signature) {
        return null;
      }

      const confidenceText = `${Math.round(portrait.confidence * 100)}% confidence`;
      const cropHint =
        portrait.areaScore < 0.58
          ? "The portrait is valid, but a tighter crop will make the analysis more precise."
          : "One clear face is locked in. The analysis is ready.";

      updateValidationState({
        status: "valid",
        title: "Portrait verified",
        message: `1 face detected • ${confidenceText}. ${cropHint}`,
        details,
        fileSignature: signature,
      });

      renderFaceOverlay(portrait);
      return details;
    } catch (error) {
      if (!state.file || getFileSignature(state.file) !== signature) {
        return null;
      }

      hideFaceOverlay();

      if (error instanceof PortraitValidationError) {
        updateValidationState({
          status: "invalid",
          title: error.title,
          message: error.message,
          details: null,
          fileSignature: signature,
        });
        return null;
      }

      console.error(error);
      updateValidationState({
        status: "error",
        title: "AI portrait check unavailable",
        message:
          "The face detector could not load. Check your connection and reload the page before analyzing a portrait.",
        details: null,
        fileSignature: signature,
      });
      return null;
    } finally {
      if (state.validation.fileSignature === signature) {
        state.validation.promise = null;
      }
      syncButtons();
    }
  })();

  state.validation.promise = promise;
  syncButtons();
  return promise;
}

function sampleImageMetrics(image) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const maxSide = 260;
  const scale = Math.min(1, maxSide / Math.max(width, height));

  canvas.width = Math.max(48, Math.round(width * scale));
  canvas.height = Math.max(48, Math.round(height * scale));
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixelCount = canvas.width * canvas.height;
  const luminance = new Float32Array(pixelCount);

  let luminanceSum = 0;
  let luminanceSquaredSum = 0;
  let saturationSum = 0;

  for (let index = 0, pixel = 0; index < data.length; index += 4, pixel += 1) {
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const lum = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    const maxChannel = Math.max(red, green, blue);
    const minChannel = Math.min(red, green, blue);
    const saturation = maxChannel === 0 ? 0 : ((maxChannel - minChannel) / maxChannel) * 255;

    luminance[pixel] = lum;
    luminanceSum += lum;
    luminanceSquaredSum += lum * lum;
    saturationSum += saturation;
  }

  const brightness = luminanceSum / pixelCount;
  const contrast = Math.sqrt(
    Math.max(luminanceSquaredSum / pixelCount - brightness * brightness, 0)
  );
  const saturation = saturationSum / pixelCount;

  const centerStartX = Math.floor(canvas.width * 0.25);
  const centerEndX = Math.ceil(canvas.width * 0.75);
  const centerStartY = Math.floor(canvas.height * 0.25);
  const centerEndY = Math.ceil(canvas.height * 0.75);

  let edgeSum = 0;
  let centerEnergy = 0;
  let outerEnergy = 0;

  for (let y = 0; y < canvas.height - 1; y += 1) {
    for (let x = 0; x < canvas.width - 1; x += 1) {
      const pixelIndex = y * canvas.width + x;
      const currentLum = luminance[pixelIndex];
      const rightLum = luminance[pixelIndex + 1];
      const downLum = luminance[pixelIndex + canvas.width];
      const localEdge = (Math.abs(currentLum - rightLum) + Math.abs(currentLum - downLum)) / 2;
      const localEnergy = Math.abs(currentLum - brightness) + localEdge * 0.55;
      const isCenter =
        x >= centerStartX && x <= centerEndX && y >= centerStartY && y <= centerEndY;

      edgeSum += localEdge;
      if (isCenter) {
        centerEnergy += localEnergy;
      } else {
        outerEnergy += localEnergy;
      }
    }
  }

  const denominator = Math.max((canvas.width - 1) * (canvas.height - 1), 1);
  const edgeDensity = edgeSum / (denominator * 255);
  const centerRatioRaw = centerEnergy / Math.max(centerEnergy + outerEnergy, 1);
  const centerRatio = clamp((centerRatioRaw - 0.18) / 0.24, 0, 1);
  const aspectRatio = width / height;
  const aspectScore = clamp(1 - Math.abs(aspectRatio - 0.82) / 0.9, 0, 1);
  const resolutionScore = clamp((Math.min(width, height) - 400) / 1300 + 0.4, 0, 1);

  return {
    width,
    height,
    brightness,
    contrast,
    saturation,
    edgeDensity,
    centerRatioRaw,
    centerRatio,
    aspectRatio,
    aspectScore,
    resolutionScore,
  };
}

function getScoreSummary(score, lighting, composition, portrait) {
  if (score >= 8.7) {
    return translate("score-summary-1");
  }

  if (score >= 7.8) {
    return translate("score-summary-2");
  }

  if (portrait.areaScore < 0.55) {
    return translate("score-summary-3");
  }

  if (portrait.centeringScore < 0.58) {
    return translate("score-summary-4");
  }

  if (lighting < 0.65) {
    return translate("score-summary-5");
  }

  if (composition < 0.65) {
    return translate("score-summary-6");
  }

  return translate("score-summary-7");
}

function getLightingFeedback(metrics, lightingNorm) {
  if (metrics.brightness < 100) {
    return {
      label: translate("lighting-1"),
      text: translate("lighting-1-text"),
    };
  }

  if (metrics.brightness > 192) {
    return {
      label: translate("lighting-2"),
      text: translate("lighting-2-text"),
    };
  }

  if (metrics.contrast < 30) {
    return {
      label: translate("lighting-3"),
      text: translate("lighting-3-text"),
    };
  }
  if (lightingNorm >= 0.82) {
    return {
      label: translate("lighting-4"),
      text: translate("lighting-4-text"),
    };
  }

  return {
    label: translate("lighting-5"),
    text: translate("lighting-5-text"),
  };
}

function getStyleFeedback(metrics, styleNorm, compositionNorm, portrait) {
  if (portrait.areaScore < 0.58) {
    return {
      label: translate("style-1"),
      text: translate("style-1-text"),
    };
  }

  if (styleNorm >= 0.8) {
    return {
      label: translate("style-2"),
      text: translate("style-2-text"),
    };
  }

  if (compositionNorm < 0.55) {
    return {
      label: translate("style-3"),
      text: translate("style-3-text"),
    };
  }

  if (metrics.saturation < 40) {
    return {
      label: translate("style-4"),
      text: translate("style-4-text"),
    };
  }

  return {
    label: translate("style-5"),
    text: translate("style-5-text"),
  };
}

function getPostureFeedback(score, compositionNorm, portrait) {
  if (portrait.tiltScore < 0.66) {
    return {
      label: translate("posture-1"),
      text: translate("posture-1-text"),
    };
  }

  if (compositionNorm < 0.58) {
    return {
      label: translate("posture-2"),
      text: translate("posture-2-text"),
    };
  }

  if (score >= 8.5) {
    return {
      label: translate("posture-3"),
      text: translate("posture-3-text"),
    };
  }

  return {
    label: translate("posture-4"),
    text: translate("posture-4-text"),
  };
}

function getConfidenceFeedback(score, lightingNorm, portrait) {
  if (portrait.centeringScore < 0.6) {
    return {
      label: translate("confidence-1"),
      text: translate("confidence-1-text"),
    };
  }

  if (score >= 8.5) {
    return {
      label: translate("confidence-2"),
      text: translate("confidence-2-text"),
    };
  }

  if (lightingNorm < 0.6) {
    return {
      label: translate("confidence-3"),
      text: translate("confidence-3-text"),
    };
  }

  return {
    label: translate("confidence-4"),
    text: translate("confidence-4-text"),
  };
}

function buildTips(metrics, normalized, portrait) {
  const tips = [];

  if (portrait.areaScore < 0.72) {
    tips.push({
      tagKey: "tip-crop-tag",
      titleKey: "tip-crop-title",
      textKey: "tip-crop-text",
    });
  }

  if (portrait.centeringScore < 0.7) {
    tips.push({
      tagKey: "tip-framing-tag",
      titleKey: "tip-framing-title",
      textKey: "tip-framing-text",
    });
  }

  if (portrait.tiltScore < 0.72) {
    tips.push({
      tagKey: "tip-angle-tag",
      titleKey: "tip-angle-title",
      textKey: "tip-angle-text",
    });
  }

  if (normalized.lighting < 0.72) {
    tips.push({
      tagKey: "tip-lighting-tag",
      titleKey: "tip-lighting-title",
      textKey: "tip-lighting-text",
    });
  }

  if (normalized.clarity < 0.7) {
    tips.push({
      tagKey: "tip-clarity-tag",
      titleKey: "tip-clarity-title",
      textKey: "tip-clarity-text",
    });
  }

  if (normalized.composition < 0.7) {
    tips.push({
      tagKey: "tip-background-tag",
      titleKey: "tip-background-title",
      textKey: "tip-background-text",
    });
  }

  if (normalized.style < 0.7) {
    tips.push({
      tagKey: "tip-styling-tag",
      titleKey: "tip-styling-title",
      textKey: "tip-styling-text",
    });
  }

  tips.push({
    tagKey: "tip-posture-tag",
    titleKey: "tip-posture-title",
    textKey: "tip-posture-text",
  });

  tips.push({
    tagKey: "tip-expression-tag",
    titleKey: "tip-expression-title",
    textKey: "tip-expression-text",
  });

  tips.push({
    tagKey: "tip-consistency-tag",
    titleKey: "tip-consistency-title",
    textKey: "tip-consistency-text",
  });

  return tips.slice(0, 6);
}

function buildPhotoSignalSummary(metrics, portrait) {
  if (!metrics) return "";

  const brightness = metrics.brightness < 100
    ? "photo rather dark"
    : metrics.brightness > 192
      ? "photo rather bright"
      : "brightness mostly balanced";
  const contrast = metrics.contrast < 30
    ? "low contrast"
    : metrics.contrast > 70
      ? "strong contrast"
      : "moderate contrast";
  const saturation = metrics.saturation < 40
    ? "muted colors"
    : metrics.saturation > 95
      ? "very saturated colors"
      : "balanced colors";
  const safePortrait = portrait || {
    centeringScore: 0.75,
    areaScore: 0.75,
    tiltScore: 0.8,
  };
  const framing = safePortrait.centeringScore < 0.58
    ? "subject off-center"
    : "subject fairly centered";
  const distance = safePortrait.areaScore < 0.55
    ? "face/portrait small in frame"
    : "portrait fills the frame reasonably";
  const tilt = safePortrait.tiltScore < 0.66
    ? "noticeable tilt"
    : "camera angle mostly level";

  return `Detected photo signals: ${brightness}, ${contrast}, ${saturation}, ${framing}, ${distance}, ${tilt}. Use these signals and the image itself to write specific, non-generic feedback.`;
}

async function analyzeWithAI(file, metrics = null, portrait = null, attempt = 0, mode = getAnalysisMode()) {
  console.log('Starting AI analysis...');
  // Convert file to base64
  const image = await loadImageFromFile(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const maxSize = 512; // Resize to max 512x512 to reduce tokens
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const resizedDataUrl = canvas.toDataURL(file.type);
  const base64 = resizedDataUrl.split(',')[1];
  console.log('Image resized and converted to base64, length:', base64.length);

  const lang = localStorage.getItem('lang') || 'en';
  const prompts = lang === 'fr' ? [
    'Analysez cette photo de portrait uniquement comme une photographie, sans juger l’apparence de la personne. Évaluez la qualité visuelle pour Instagram : éclairage, exposition, cadrage, netteté, couleurs, contraste, arrière-plan, composition et impact global de l’image. Donnez un score objectif de 0 à 10, trois justifications concises et quatre conseils d’amélioration uniques. Utilisez exactement ce format :\nScore: [number]\nJustifications:\n- Raison 1\n- Raison 2\n- Raison 3\nTips:\n- Amélioration 1\n- Amélioration 2\n- Amélioration 3\n- Amélioration 4',
    'Évaluez cette image comme un photographe professionnel. Ne notez pas la personne, ne jugez pas son visage, son corps ou son attractivité. Notez seulement la qualité de la photo pour une publication sur les réseaux sociaux : lumière, cadrage, netteté, couleur, contraste, décor et lisibilité du sujet. Répondez avec un score de 0 à 10, trois justifications et quatre conseils. Format obligatoire :\nScore: [number]\nJustifications:\n- Raison 1\n- Raison 2\n- Raison 3\nTips:\n- Conseil 1\n- Conseil 2\n- Conseil 3\n- Conseil 4',
    'Faites une critique technique et constructive de cette photo de portrait. Concentrez-vous uniquement sur les paramètres photographiques : luminosité, balance des blancs, contraste, netteté, cadrage, angle, composition et arrière-plan. Donnez un score de qualité photo de 0 à 10, trois raisons et quatre améliorations concrètes. Format obligatoire :\nScore: [number]\nJustifications:\n- Raison 1\n- Raison 2\n- Raison 3\nTips:\n- Conseil 1\n- Conseil 2\n- Conseil 3\n- Conseil 4'
  ] : [
    'Review this portrait strictly as a photograph, without judging the person’s appearance. Assess Instagram-ready photo quality: lighting, exposure, framing, sharpness, colors, contrast, background, composition, and overall image impact. Provide an objective score from 0 to 10, three concise justifications, and four unique improvement tips. Use exactly this format:\nScore: [number]\nJustifications:\n- Reason 1\n- Reason 2\n- Reason 3\nTips:\n- Improvement 1\n- Improvement 2\n- Improvement 3\n- Improvement 4',
    'Evaluate this image as a professional photographer. Do not rate the person, face, body, or attractiveness. Rate only the photo quality for social media: light, framing, clarity, color, contrast, background, and subject readability. Respond with a score from 0 to 10, three justifications, and four tips. Required format:\nScore: [number]\nJustifications:\n- Reason 1\n- Reason 2\n- Reason 3\nTips:\n- Tip 1\n- Tip 2\n- Tip 3\n- Tip 4',
    'Give a technical, constructive critique of this portrait photo. Focus only on photographic parameters: brightness, white balance, contrast, sharpness, framing, angle, composition, and background. Give a photo-quality score from 0 to 10, three reasons, and four concrete improvements. Required format:\nScore: [number]\nJustifications:\n- Reason 1\n- Reason 2\n- Reason 3\nTips:\n- Tip 1\n- Tip 2\n- Tip 3\n- Tip 4'
  ];

  const productPrompt = lang === 'fr'
    ? 'Analysez cette photo comme une photo produit ou objet. Évaluez uniquement la qualité photographique : visibilité du produit, lumière, angle, netteté, couleurs, arrière-plan, composition et potentiel commercial. Donnez un score de qualité photo de 0 à 10, trois raisons et quatre améliorations concrètes. Format obligatoire :\nScore: [number]\nJustifications:\n- Raison 1\n- Raison 2\n- Raison 3\nTips:\n- Conseil 1\n- Conseil 2\n- Conseil 3\n- Conseil 4'
    : 'Analyze this image as a product or object photo. Evaluate only photographic quality: product visibility, lighting, angle, sharpness, colors, background, composition, and commercial presentation. Give a photo-quality score from 0 to 10, three reasons, and four concrete improvements. Required format:\nScore: [number]\nJustifications:\n- Reason 1\n- Reason 2\n- Reason 3\nTips:\n- Tip 1\n- Tip 2\n- Tip 3\n- Tip 4';
  const basePrompt = mode === "product" ? productPrompt : (prompts[attempt] || prompts[0]);
  const prompt = `${basePrompt}

Important: do not reuse generic template phrases. Make every justification and tip specific to this exact uploaded photo. Mention concrete photographic evidence visible in the image, such as whether the image is dark/bright, centered/off-center, close/far, tilted/level, sharp/soft, colorful/muted, busy/clean background, or high/low contrast.
Analysis mode: ${getAnalysisModeLabel(mode)}. ${getAnalysisModePrompt(mode)}
${buildPhotoSignalSummary(metrics, portrait)}`;
  const openAiApiKey = await getOpenAiApiKey();

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${openAiApiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: lang === 'fr'
            ? `Vous êtes un analyste photo professionnel. Évaluez uniquement la qualité photographique et la présentation visuelle de l’image : lumière, cadrage, exposition, couleurs, netteté, arrière-plan et composition. Mode demandé : ${getAnalysisModeLabel(mode)}. Ne jugez jamais l’apparence, l’attractivité, le visage ou le corps d'une personne.`
            : `You are a professional photography analyst. Evaluate only photographic quality and visual presentation: lighting, framing, exposure, colors, sharpness, background, and composition. Requested mode: ${getAnalysisModeLabel(mode)}. Never judge a person's appearance, attractiveness, face, or body.`,
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${file.type};base64,${base64}`
              }
            }
          ]
        }
      ],
      max_tokens: 300
    })
  });

  console.log('API response status:', response.status);
  if (!response.ok) {
    const errorText = await response.text();
    console.error('API error:', errorText);
    throw new Error(`Failed to analyze with AI: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  console.log('API response data:', data);
  const responseText = data.choices?.[0]?.message?.content?.trim();
  if (!responseText) {
    throw new Error('AI returned an empty analysis.');
  }
  console.log('Response text:', responseText);

  // Check for refusal
  const normalizedResponse = responseText.toLowerCase();
  const refusalPatterns = [
    'sorry',
    'cannot',
    'unable',
    'refuse',
    'can\'t help',
    'désolé',
    'desole',
    'je ne peux pas',
    'je ne peux',
    'ne peux pas aider',
    'ne peux pas répondre',
    'je ne suis pas en mesure',
  ];
  if (refusalPatterns.some((pattern) => normalizedResponse.includes(pattern))) {
    if (attempt < 2) {
      console.log('AI refused, trying with different prompt...');
      return analyzeWithAI(file, metrics, portrait, attempt + 1, mode);
    } else {
      throw new Error('AI refused analysis after multiple attempts');
    }
  }

  // Parse the response
  const scoreMatch = responseText.match(/Score\s*:\s*(\d+(?:[\.,]\d+)?)/i);
  const score = scoreMatch ? parseFloat(scoreMatch[1].replace(',', '.')) : null;
  if (score === null || isNaN(score) || score < 0 || score > 10) {
    throw new Error(`Invalid AI score: ${responseText}`);
  }

  const justificationsMatch = responseText.match(/(?:Justifications?|Raisons?)\s*:\s*(.*?)(?:\n\s*(?:Tips?|Conseils?|Améliorations?|Astuces?)\s*:|$)/is);
  const justificationsText = justificationsMatch ? justificationsMatch[1].trim() : '';
  const justifications = justificationsText
    .split('\n')
    .map(line => line.replace(/^[-•*]\s*/, '').replace(/^\d+[\.)]\s*/, '').trim())
    .filter(line => line)
    .slice(0, 3);

  console.log('Parsed justifications:', justifications);

  const tipsMatch = responseText.match(/(?:Tips?|Conseils?|Améliorations?|Astuces?)\s*:\s*(.*)/is);
  const tipsText = tipsMatch ? tipsMatch[1].trim() : '';
  const tips = tipsText
    .split('\n')
    .map(line => line.replace(/^[-•*]\s*/, '').replace(/^\d+[\.)]\s*/, '').trim())
    .filter(line => line)
    .slice(0, 4);

  return { score, justifications, tips };
}

function getLanguageDisplayName(lang) {
  return lang === "fr" ? "French" : "English";
}

async function translateAiTipsToLanguage(analysis, targetLang) {
  if (!analysis || !Array.isArray(analysis.aiTips) || !analysis.aiTips.length) {
    return [];
  }

  if (analysis.aiLanguage === targetLang) {
    return analysis.aiTips;
  }

  const languageName = getLanguageDisplayName(targetLang);
  const prompt = targetLang === "fr"
    ? `Traduisez ces conseils d'amélioration de photo en français. Conservez le même nombre de points, utilisez des phrases courtes et renvoyez chaque conseil sur une ligne sans autre texte.`
    : `Translate these photo improvement tips into English. Keep the same number of items, use short sentences, and return each tip on its own line with no extra commentary.`;

  try {
    const openAiApiKey = await getOpenAiApiKey();
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openAiApiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a translation assistant. Translate the provided list of photo improvement tips into ${languageName}.`,
          },
          {
            role: 'user',
            content: `${prompt}\n\nTips:\n${analysis.aiTips.map((tip) => `- ${tip}`).join('\n')}`,
          },
        ],
        max_tokens: 150,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn('AI tip translation failed:', response.status, errorText);
      return analysis.aiTips;
    }

    const data = await response.json();
    const translatedText = data.choices?.[0]?.message?.content?.trim() || "";
    const translatedTips = translatedText
      .split(/\n+/)
      .map((line) => line.replace(/^-\s*/, '').trim())
      .filter(Boolean);

    if (translatedTips.length) {
      analysis.aiTips = translatedTips;
      analysis.aiLanguage = targetLang;
    }
  } catch (error) {
    console.warn('AI tip translation error:', error);
  }

  return analysis.aiTips;
}

function synthesizeAnalysis(metrics, file, portrait, aiResult, mode = getAnalysisMode()) {
  portrait = portrait || {
    confidence: 0.75,
    areaScore: 0.72,
    centeringScore: metrics.centerRatio || 0.72,
    tiltScore: 0.78,
  };
  const portraitRead = clamp(
    portrait.confidence * 0.36 +
      portrait.areaScore * 0.34 +
      portrait.centeringScore * 0.18 +
      portrait.tiltScore * 0.12,
    0,
    1
  );

  const lighting = clamp(
    closenessScore(metrics.brightness, 142, 88) * 0.72 +
      closenessScore(metrics.contrast, 52, 38) * 0.28,
    0,
    1
  );

  const clarity = clamp(
    clamp((metrics.edgeDensity - 0.02) / 0.1, 0, 1) * 0.65 + metrics.resolutionScore * 0.35,
    0,
    1
  );

  const composition = clamp(
    metrics.aspectScore * 0.16 +
      metrics.centerRatio * 0.12 +
      metrics.resolutionScore * 0.16 +
      portrait.areaScore * 0.28 +
      portrait.centeringScore * 0.18 +
      portrait.tiltScore * 0.1,
    0,
    1
  );

  const style = clamp(
    closenessScore(metrics.saturation, 72, 46) * 0.24 +
      closenessScore(metrics.contrast, 48, 34) * 0.2 +
      metrics.centerRatio * 0.12 +
      metrics.resolutionScore * 0.14 +
      portrait.confidence * 0.18 +
      portrait.areaScore * 0.12,
    0,
    1
  );

  const overall = lighting * 0.28 + clarity * 0.22 + composition * 0.28 + style * 0.22;
  const seed = (file.size + metrics.width + metrics.height) % 97;
  const jitter = (seed / 96 - 0.5) * 0.24;
  const score = aiResult.score; // Use AI score

  const normalized = { lighting, clarity, composition, style, portraitRead };
  const tips = buildTips(metrics, normalized, portrait);
  const summary = getScoreSummary(score, lighting, composition, portrait);

  return {
    score,
    summary,
    primaryTip: translate(tips[0]?.titleKey) || "Refine the setup",
    mode,
    metrics,
    portrait,
    normalized,
    aiJustification: aiResult.justifications,
    aiTips: aiResult.tips,
    aiLanguage: localStorage.getItem('lang') || 'en',
    feedback: {
      lighting: getLightingFeedback(metrics, lighting),
      style: getStyleFeedback(metrics, style, composition, portrait),
      posture: getPostureFeedback(score, composition, portrait),
      confidence: getConfidenceFeedback(score, lighting, portrait),
    },
    tips,
  };
}

async function runAnalysis(file, validatedPortrait, retries = 0, mode = getAnalysisMode()) {
  const image = validatedPortrait?.image || (await loadImageFromFile(file));
  const portrait = validatedPortrait?.portrait || null;

  if (!portrait && mode !== "product") {
    throw new Error("Portrait validation data is missing.");
  }

  const metrics = sampleImageMetrics(image);

  const aiResult = await analyzeWithAI(file, metrics, portrait, 0, mode);
  return synthesizeAnalysis(metrics, file, portrait, aiResult, mode);
}

function renderTips(analysis) {
  const tips = (analysis.tips || []).map((tip) => ({
    tag: translate(tip.tagKey),
    title: translate(tip.titleKey),
    text: translate(tip.textKey),
  }));

  const aiTips = (analysis.aiTips || [])
    .map((text) => text.trim())
    .filter((text, index, all) => text && all.indexOf(text) === index)
    .map((text, index) => ({
      tag: translate("ai-advice-tag"),
      title: `${translate("ai-advice-tag")} ${index + 1}`,
      text,
    }));

  const seen = new Set();
  const uniqueTips = [];

  aiTips.forEach((tip) => {
    const normalized = tip.text.toLowerCase().replace(/\s+/g, " ").trim();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      uniqueTips.push(tip);
    }
  });

  tips.forEach((tip) => {
    const normalized = tip.text.toLowerCase().replace(/\s+/g, " ").trim();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      uniqueTips.push(tip);
    }
  });

  if (!uniqueTips.length) {
    uniqueTips.push({
      tag: translate("advice-tag"),
      title: translate("advice-tag"),
      text: translate("tip-consistency-text"),
    });
  }

  elements.tipsGrid.innerHTML = uniqueTips
    .slice(0, 6)
    .map(
      (tip) => `
        <article class="tip-card">
          <span>${escapeHtml(tip.tag)}</span>
          <strong>${escapeHtml(tip.title)}</strong>
          <p>${escapeHtml(tip.text)}</p>
        </article>
      `
    )
    .join("");
}

function switchTab(tab) {
  // Remove active class from all tabs
  document.querySelectorAll('.results-tab').forEach(btn => btn.classList.remove('active'));
  // Add active to clicked tab
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
  // Hide all pages
  document.querySelectorAll('.results-page').forEach(page => page.classList.remove('active'));
  // Show selected page
  document.getElementById(`${tab}Page`).classList.add('active');
}

async function describeImage(file) {
  const image = await loadImageFromFile(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const maxSize = 512;
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const resizedDataUrl = canvas.toDataURL(file.type);
  const base64 = resizedDataUrl.split(',')[1];
  const openAiApiKey = await getOpenAiApiKey();

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${openAiApiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Describe this image in detail, including subject, composition, lighting, colors, and style. Keep it concise.'
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${file.type};base64,${base64}`
              }
            }
          ]
        }
      ],
      max_tokens: 150
    })
  });

  const data = await response.json();
  return data.choices[0].message.content.trim();
}

async function applyAdvice() {
  const analysis = state.analysis;
  const uploadedFile = state.currentFile || state.file;

  if (!analysis || !uploadedFile) {
    alert('No analysis or tips available.');
    return;
  }

  elements.applyAdviceBtn.disabled = true;
  elements.applyAdviceBtn.textContent = 'Generating...';

  const currentLang = localStorage.getItem('lang') || 'en';
  const tips = [
    ...(analysis.aiTips || []),
    ...(analysis.tips || []).map((tip) => translate(tip.textKey)),
  ].filter(Boolean);
  const tipsText = tips.map((tip, index) => `${index + 1}. ${tip}`).join(' ');
  const analysisMode = analysis.mode || getAnalysisMode();
  const prompt = analysisMode === "product"
    ? (currentLang === 'fr'
      ? `Améliore uniquement les paramètres photographiques de cette photo produit. Applique ces conseils : ${tipsText || "corrige légèrement la luminosité, le contraste, les couleurs, la netteté, l'exposition, la balance des blancs, le cadrage et l'angle si nécessaire"}. Garde le même produit, les mêmes objets et le même décor. Ne remplace rien. Fais une retouche réaliste et subtile : meilleure luminosité, couleurs plus fidèles, contraste propre, netteté naturelle, léger recadrage ou redressement si utile.`
      : `Only improve the photographic parameters of this product photo. Apply these tips: ${tipsText || "lightly correct brightness, contrast, colors, sharpness, exposure, white balance, framing, and angle if needed"}. Keep the same product, objects, and background. Do not replace anything. Make a realistic subtle edit: better lighting, more accurate colors, clean contrast, natural sharpness, and a slight crop or straightening only if useful.`)
    : (currentLang === 'fr'
      ? `Améliore uniquement les paramètres photographiques de cette photo uploadée. Applique ces conseils : ${tipsText || "corrige légèrement la luminosité, le contraste, les couleurs, la netteté, l'exposition, la balance des blancs, le cadrage et l'angle si nécessaire"}. Garde exactement la même personne, la même identité, les traits du visage, les vêtements et le décor. Ne change pas le visage, le corps, l'expression, les objets, ni le style général. Fais une retouche réaliste et subtile : meilleure luminosité, couleurs plus équilibrées, contraste propre, netteté naturelle, léger recadrage ou redressement si utile.`
      : `Only improve the photographic parameters of this uploaded photo. Apply these tips: ${tipsText || "lightly correct brightness, contrast, colors, sharpness, exposure, white balance, framing, and angle if needed"}. Keep exactly the same person, identity, facial features, clothing, and background. Do not change the face, body, expression, objects, or overall style. Make a realistic subtle edit: better lighting, more balanced colors, clean contrast, natural sharpness, and a slight crop or straightening only if useful.`);

  try {
    const openAiApiKey = await getOpenAiApiKey();
    elements.editedImageContainer.classList.add('hidden');
    elements.downloadEditedBtn.classList.add('hidden');
    elements.downloadEditedBtn.removeAttribute('href');

    const formData = new FormData();
    formData.append('model', 'gpt-image-1');
    formData.append('image', uploadedFile, uploadedFile.name || 'uploaded-photo.png');
    formData.append('prompt', prompt);
    formData.append('n', '1');
    formData.append('size', '1024x1024');

    const response = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openAiApiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Image edit failed: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const imageData = data.data?.[0];
    if (!imageData) {
      throw new Error('No edited image returned by the API.');
    }

    let imageUrl = '';
    if (imageData.b64_json) {
      imageUrl = `data:image/png;base64,${imageData.b64_json}`;
    } else if (imageData.url) {
      imageUrl = imageData.url;
    } else {
      throw new Error('Edited image response is missing expected data.');
    }

    elements.beforeImage.src = state.previewUrl || elements.previewImage.src || '';
    elements.editedImage.src = imageUrl;
    elements.editedImageContainer.classList.remove('hidden');
    window.requestAnimationFrame(updateBeforeAfterComparison);
    elements.downloadEditedBtn.href = imageUrl;
    elements.downloadEditedBtn.download = `improved-${uploadedFile.name || 'photo.png'}`;
    elements.downloadEditedBtn.classList.remove('hidden');
  } catch (error) {
    console.error('Error applying advice:', error);
    alert(currentLang === 'fr' ? 'Impossible d’appliquer les conseils. Réessayez.' : 'Failed to apply advice. Please try again.');
  } finally {
    elements.applyAdviceBtn.disabled = false;
    elements.applyAdviceBtn.textContent = currentLang === 'fr' ? 'Appliquer les conseils' : 'Apply advice';
  }
}

function exportCurrentAnalysisPdf() {
  const analysis = state.lastAnalysis;
  if (!analysis) return;

  const tips = [
    ...(analysis.aiTips || []),
    ...(analysis.tips || []).map((tip) => translate(tip.textKey)),
  ].filter(Boolean);
  const observations = analysis.aiJustification || [];
  const originalImage = state.previewUrl || elements.previewImage.src || "";
  const improvedImage = elements.editedImage?.src || "";
  const reportWindow = window.open("", "_blank");
  if (!reportWindow) return;

  reportWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${historyText('exportTitle')}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; margin: 32px; line-height: 1.45; }
          h1 { margin: 0 0 16px; }
          .score { font-size: 42px; font-weight: 800; margin: 12px 0; }
          .photos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 20px 0; }
          img { width: 100%; border-radius: 10px; border: 1px solid #ddd; }
          li { margin: 8px 0; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <button onclick="window.print()">${historyText('exportTitle')}</button>
        <h1>${historyText('exportTitle')}</h1>
        <div class="score">${analysis.score.toFixed(1)} / 10</div>
        <p>${escapeHtml(elements.scoreSummary.textContent || analysis.summary || '')}</p>
        <div class="photos">
          ${originalImage ? `<div><h2>${historyText('originalPhoto')}</h2><img src="${originalImage}" /></div>` : ''}
          ${improvedImage ? `<div><h2>${historyText('improvedPhoto')}</h2><img src="${improvedImage}" /></div>` : ''}
        </div>
        <h2>${getCurrentLang() === 'fr' ? 'Observations' : 'Observations'}</h2>
        <ul>${observations.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        <h2>${getCurrentLang() === 'fr' ? 'Conseils' : 'Tips'}</h2>
        <ul>${tips.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </body>
    </html>
  `);
  reportWindow.document.close();
}

function exportHistoryEntryPdf(entry) {
  if (!entry) return;
  const display = getLocalizedHistoryEntryText(entry);
  const tips = getSessionTips(entry);
  const reportWindow = window.open("", "_blank");
  if (!reportWindow) return;

  reportWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${historyText('exportTitle')}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; margin: 32px; line-height: 1.45; }
          img { width: 100%; max-width: 480px; border-radius: 10px; border: 1px solid #ddd; }
          .score { font-size: 42px; font-weight: 800; margin: 12px 0; }
          li { margin: 8px 0; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <button onclick="window.print()">${historyText('exportTitle')}</button>
        <h1>${historyText('exportTitle')}</h1>
        <p>${escapeHtml(formatDate(entry.createdAt))} • ${escapeHtml(getAnalysisModeLabel(entry.mode || entry.analysisSnapshot?.mode || 'instagram'))}</p>
        ${entry.previewImage || entry.thumbnail ? `<img src="${entry.previewImage || entry.thumbnail}" />` : ''}
        <div class="score">${Number(entry.score || 0).toFixed(1)} / 10</div>
        <h2>${escapeHtml(display.focus)}</h2>
        <p>${escapeHtml(display.summary)}</p>
        ${entry.note ? `<h2>Note</h2><p>${escapeHtml(entry.note)}</p>` : ''}
        <h2>${getCurrentLang() === 'fr' ? 'Conseils' : 'Tips'}</h2>
        <ul>${tips.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </body>
    </html>
  `);
  reportWindow.document.close();
}

function updateBeforeAfterComparison() {
  if (!elements.beforeAfterOverlay || !elements.beforeAfterSlider) return;
  const value = Number(elements.beforeAfterSlider.value || 50);
  elements.beforeAfterOverlay.style.width = `${value}%`;
  if (elements.editedImage && elements.beforeImage) {
    elements.editedImage.style.width = `${elements.beforeImage.getBoundingClientRect().width}px`;
  }
}

function renderResults(analysis) {
  state.analysis = analysis;
  state.lastAnalysis = analysis;
  elements.resultsSection.classList.remove('hidden');
  elements.openChatBtn.classList.remove('hidden');
  elements.scoreRing.style.setProperty('--score', String(analysis.score));
  elements.scoreValue.textContent = analysis.score.toFixed(1);

  const currentSummary = getScoreSummary(
    analysis.score,
    analysis.normalized?.lighting ?? 0,
    analysis.normalized?.composition ?? 0,
    analysis.portrait
  );
  elements.scoreSummary.textContent = currentSummary || 'Analysis complete.';
  elements.scoreBar.style.width = `${analysis.score * 10}%`;

  const currentFeedback = {
    lighting: getLightingFeedback(analysis.metrics, analysis.normalized?.lighting ?? 0),
    style: getStyleFeedback(
      analysis.metrics,
      analysis.normalized?.style ?? 0,
      analysis.normalized?.composition ?? 0,
      analysis.portrait
    ),
    posture: getPostureFeedback(
      analysis.score,
      analysis.normalized?.composition ?? 0,
      analysis.portrait
    ),
    confidence: getConfidenceFeedback(
      analysis.score,
      analysis.normalized?.lighting ?? 0,
      analysis.portrait
    ),
  };

  const aiObservations = (analysis.aiJustification || [])
    .map((text) => text.trim())
    .filter(Boolean);
  const aiTips = (analysis.aiTips || [])
    .map((text) => text.trim())
    .filter(Boolean);

  elements.lightingLabel.textContent = currentFeedback.lighting.label;
  elements.lightingText.textContent = aiObservations[0] || currentFeedback.lighting.text;
  elements.styleLabel.textContent = currentFeedback.style.label;
  elements.styleText.textContent = aiObservations[1] || currentFeedback.style.text;
  elements.postureLabel.textContent = currentFeedback.posture.label;
  elements.postureText.textContent = aiObservations[2] || currentFeedback.posture.text;
  elements.confidenceLabel.textContent = currentFeedback.confidence.label;
  elements.confidenceText.textContent = aiTips[0] || currentFeedback.confidence.text;

  renderTips(analysis);

  const currentLang = localStorage.getItem('lang') || 'en';
  if (analysis.aiLanguage && analysis.aiLanguage !== currentLang) {
    translateAiTipsToLanguage(analysis, currentLang).then(() => {
      if (state.lastAnalysis === analysis) {
        renderTips(analysis);
      }
    });
  }
}

function reRenderResults() {
  if (state.lastAnalysis) {
    renderResults(state.lastAnalysis);
  }
}

// Make it global for HTML script
window.reRenderResults = reRenderResults;

function renderChart(history) {
  if (!history.length) {
    elements.progressChart.innerHTML = "";
    elements.chartEmpty.classList.remove("hidden");
    return;
  }

  elements.chartEmpty.classList.add("hidden");

  const width = 640;
  const height = 260;
  const paddingX = 36;
  const paddingTop = 24;
  const paddingBottom = 30;
  const baseline = height - paddingBottom;
  const drawableHeight = baseline - paddingTop;
  const ordered = [...history].reverse();

  const points = ordered.map((entry, index) => {
    const x =
      ordered.length === 1
        ? width / 2
        : paddingX + (index * (width - paddingX * 2)) / (ordered.length - 1);
    const y = baseline - (entry.score / 10) * drawableHeight;
    return { x, y, score: entry.score, createdAt: entry.createdAt };
  });

  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPath = [
    `M ${points[0].x} ${baseline}`,
    `L ${points[0].x} ${points[0].y}`,
    ...points.slice(1).map((point) => `L ${point.x} ${point.y}`),
    `L ${points[points.length - 1].x} ${baseline}`,
    "Z",
  ].join(" ");

  const gridValues = [2.5, 5, 7.5, 10];
  const gridMarkup = gridValues
    .map((value) => {
      const y = baseline - (value / 10) * drawableHeight;
      return `
        <line class="chart-grid-line" x1="${paddingX}" y1="${y}" x2="${width - paddingX}" y2="${y}" />
        <text class="chart-label" x="8" y="${y + 5}">${value.toFixed(1)}</text>
      `;
    })
    .join("");

  const pointMarkup = points
    .map(
      (point) => `
        <circle class="chart-point" cx="${point.x}" cy="${point.y}" r="6" />
        <text class="chart-label" x="${point.x}" y="${point.y - 14}" text-anchor="middle">${point.score.toFixed(1)}</text>
      `
    )
    .join("");

  elements.progressChart.innerHTML = `
    <defs>
      <linearGradient id="chartLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#ff6f00" />
        <stop offset="100%" stop-color="#ffb066" />
      </linearGradient>
      <linearGradient id="chartAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ff7a00" stop-opacity="0.38" />
        <stop offset="100%" stop-color="#ff7a00" stop-opacity="0.02" />
      </linearGradient>
    </defs>
    ${gridMarkup}
    <path class="chart-area" d="${areaPath}" />
    <polyline class="chart-line" points="${linePoints}" />
    ${pointMarkup}
  `;
}

function getLocalizedHistoryEntryText(entry) {
  const currentLang = getCurrentLang();
  const storedLanguage = entry.language || entry.analysisSnapshot?.aiLanguage || null;
  const shouldLocalizeFromSnapshot = entry.analysisSnapshot && storedLanguage !== currentLang;

  if (!shouldLocalizeFromSnapshot) {
    return {
      focus: entry.focus || historyText('latestFeedback'),
      summary: entry.summary || historyText('savedFeedback'),
    };
  }

  const localSnapshot = {
    ...entry.analysisSnapshot,
    aiTips: [],
    aiJustification: [],
  };

  return {
    focus: getHistoryFocus(localSnapshot),
    summary: getHistorySummary(localSnapshot),
  };
}

function getSessionTips(entry) {
  const snapshot = entry.analysisSnapshot || {};
  const aiTips = snapshot.aiTips || [];
  const localTips = (snapshot.tips || []).map((tip) => translate(tip.textKey));
  return [...aiTips, ...localTips].filter(Boolean).slice(0, 6);
}

function renderSessionDetail(historyId) {
  const entry = getHistory().find((item) => item.id === historyId);
  if (!entry) return;

  const display = getLocalizedHistoryEntryText(entry);
  const mode = entry.mode || entry.analysisSnapshot?.mode || "instagram";
  state.selectedSessionId = entry.id;
  elements.sessionDetailMode.textContent = getAnalysisModeLabel(mode);
  elements.sessionDetailImage.src = entry.previewImage || entry.thumbnail || "";
  elements.sessionDetailDate.textContent = formatDate(entry.createdAt);
  elements.sessionDetailFavorite.classList.toggle("active", Boolean(entry.favorite));
  elements.sessionDetailScore.textContent = Number(entry.score || 0).toFixed(1);
  elements.sessionDetailFocus.textContent = display.focus;
  elements.sessionDetailSummary.textContent = display.summary;
  elements.sessionDetailNote.value = entry.note || "";
  elements.sessionDetailFile.textContent = entry.fileName || historyText('session');
  elements.sessionDetailTips.innerHTML = getSessionTips(entry)
    .map((tip) => `
      <article class="tip-card">
        <span>${escapeHtml(getAnalysisModeLabel(mode))}</span>
        <strong>${escapeHtml(tip)}</strong>
      </article>
    `)
    .join("");
}

function openSessionDetailPage(historyId) {
  if (!state.currentUser) return;
  closeProfilePage();
  closeAdminAccountsPage();
  closeChatboxPage();
  state.sessionDetailPageOpen = true;
  document.body.classList.add('session-detail-page');
  elements.sessionDetailSection.classList.remove('hidden');
  renderSessionDetail(historyId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeSessionDetailPage() {
  state.sessionDetailPageOpen = false;
  state.selectedSessionId = null;
  document.body.classList.remove('session-detail-page');
  elements.sessionDetailSection?.classList.add('hidden');
}

function chatText(key) {
  const labels = {
    en: {
      intro: "Hi, I'm Nikki. Ask me what I think about this photo or how to improve it.",
      offTopic: "Let's stay on this photo. Ask me about the image, the score, the lighting, framing, colors, style, or how to improve it.",
      empty: "Ask Nikki about this photo first.",
      error: "Nikki could not answer right now. Try again.",
    },
    fr: {
      intro: "Salut, moi c'est Nikki. Demande-moi ce que je pense de cette photo ou comment l'améliorer.",
      offTopic: "Restons sur cette photo. Demande-moi plutôt un avis sur l'image, le score, la lumière, le cadrage, les couleurs, le style ou comment l'améliorer.",
      empty: "Pose d'abord une question à Nikki sur cette photo.",
      error: "Nikki ne peut pas répondre pour le moment. Réessaie.",
    },
  };
  const lang = getCurrentLang();
  return labels[lang]?.[key] || labels.en[key] || key;
}

function isPhotoChatTopic(message) {
  const normalized = message.toLowerCase();
  const keywords = [
    "photo", "image", "picture", "score", "lighting", "light", "framing", "crop", "angle",
    "color", "contrast", "sharp", "background", "improve", "better", "advice", "tip",
    "pose", "style", "instagram", "linkedin", "dating", "product", "artistic",
    "aspect", "composition", "brightness", "exposure", "think", "thought", "opinion",
    "lumiere", "lumière", "cadrage", "recadr", "angle", "couleur", "contraste",
    "nettet", "fond", "amelior", "amélior", "conseil", "score", "note", "style",
    "posture", "composition", "exposition", "produit", "portrait", "pense", "avis",
  ];
  return keywords.some((keyword) => normalized.includes(keyword));
}

function isStayEasterEgg(message) {
  const normalized = message
    .trim()
    .toLowerCase()
    .replace(/[“”"'`.,!?;:()[\]{}]/g, "")
    .replace(/\s+/g, " ");
  return normalized === "stay";
}

function getStayEasterEggLines() {
  return "why you don't love meeeee; why you don't love me as i love youuuu. Staaaaayyyyyy.";
}

function getChatAnalysisContext() {
  const analysis = state.lastAnalysis;
  if (!analysis) return "";

  const tips = [
    ...(analysis.aiTips || []),
    ...(analysis.tips || []).map((tip) => translate(tip.textKey)),
  ].filter(Boolean);
  const justifications = analysis.aiJustification || [];
  return [
    `Mode: ${getAnalysisModeLabel(analysis.mode || getAnalysisMode())}`,
    `Score: ${Number(analysis.score || 0).toFixed(1)}/10`,
    `Summary: ${analysis.summary || ""}`,
    `Justifications: ${justifications.join(" | ")}`,
    `Tips: ${tips.join(" | ")}`,
  ].join("\n");
}

function renderChatbox() {
  if (!elements.chatMessages) return;

  const analysis = state.lastAnalysis;
  elements.chatPhoto.src = state.previewUrl || elements.previewImage.src || "";
  elements.chatPhotoScore.textContent = analysis ? `${Number(analysis.score || 0).toFixed(1)} / 10` : "0.0 / 10";
  elements.chatPhotoSummary.textContent = analysis?.summary || "";

  const messages = state.chatMessages.length
    ? state.chatMessages
    : [{ role: "nikki", content: chatText("intro") }];
  elements.chatMessages.innerHTML = messages
    .map((message) => `<div class="chat-message ${message.role === 'user' ? 'user' : 'nikki'}">${escapeHtml(message.content)}</div>`)
    .join("");
  elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

function openChatboxPage() {
  if (!state.lastAnalysis) return;
  closeProfilePage();
  closeAdminAccountsPage();
  closeSessionDetailPage();
  state.chatboxPageOpen = true;
  document.body.classList.add('chatbox-page');
  elements.chatboxSection.classList.remove('hidden');
  renderChatbox();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeChatboxPage() {
  state.chatboxPageOpen = false;
  document.body.classList.remove('chatbox-page');
  elements.chatboxSection?.classList.add('hidden');
  if (elements.chatPhoto) elements.chatPhoto.removeAttribute("src");
  if (elements.chatPhotoScore) elements.chatPhotoScore.textContent = "0.0 / 10";
  if (elements.chatPhotoSummary) elements.chatPhotoSummary.textContent = "";
  if (elements.chatMessages) elements.chatMessages.innerHTML = "";
  if (elements.chatInput) elements.chatInput.value = "";
}

async function sendNikkiMessage() {
  const message = elements.chatInput.value.trim();
  if (!message) {
    elements.chatInput.placeholder = chatText("empty");
    return;
  }

  state.chatMessages.push({ role: "user", content: message });
  elements.chatInput.value = "";

  if (isStayEasterEgg(message)) {
    state.chatMessages.push({ role: "nikki", content: getStayEasterEggLines() });
    renderChatbox();
    return;
  }

  if (!isPhotoChatTopic(message)) {
    state.chatMessages.push({ role: "nikki", content: chatText("offTopic") });
    renderChatbox();
    return;
  }

  renderChatbox();
  elements.chatSendBtn.disabled = true;

  try {
    const currentImageUrl = state.previewUrl || elements.previewImage.src || "";
    const priorMessages = state.chatMessages.slice(-8, -1).map((item) => ({
      role: item.role === "user" ? "user" : "assistant",
      content: item.content,
    }));
    const currentUserContent = currentImageUrl
      ? [
          { type: "text", text: message },
          { type: "image_url", image_url: { url: currentImageUrl } },
        ]
      : message;
    const openAiApiKey = await getOpenAiApiKey();
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openAiApiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: getCurrentLang() === 'fr'
              ? `Tu t'appelles Nikki. Tu discutes uniquement de la photo analysée et de comment l'améliorer. Si l'utilisateur change de sujet, réponds poliment de rester sur la photo. Sois concise, concrète et utile.\n\nContexte de l'analyse:\n${getChatAnalysisContext()}`
              : `Your name is Nikki. You only discuss the analyzed photo and how to improve it. If the user changes topic, politely tell them to stay on the photo. Be concise, concrete, and useful.\n\nAnalysis context:\n${getChatAnalysisContext()}`,
          },
          ...priorMessages,
          {
            role: "user",
            content: currentUserContent,
          },
        ],
        max_tokens: 220,
      }),
    });

    if (!response.ok) {
      throw new Error(`Chat failed: ${response.status}`);
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim() || chatText("error");
    state.chatMessages.push({ role: "nikki", content: answer });
  } catch (error) {
    console.error(error);
    state.chatMessages.push({ role: "nikki", content: chatText("error") });
  } finally {
    elements.chatSendBtn.disabled = false;
    renderChatbox();
  }
}

function getVisibleHistory(history) {
  return state.historyFilter === "favorites"
    ? history.filter((entry) => Boolean(entry.favorite))
    : history;
}

function renderHistoryList(history) {
  const visibleHistory = getVisibleHistory(history);
  elements.historyAllBtn?.classList.toggle("active", state.historyFilter === "all");
  elements.historyFavoritesBtn?.classList.toggle("active", state.historyFilter === "favorites");

  if (!visibleHistory.length) {
    elements.historyList.innerHTML = `
      <article class="history-card">
        <div class="history-score">-</div>
        <div class="history-copy">
          <strong>${state.historyFilter === "favorites" ? historyText('noFavorites') : historyText('noSessions')}</strong>
          <p>${state.historyFilter === "favorites" ? historyText('noFavoritesText') : historyText('noSessionsText')}</p>
        </div>
        <div class="history-thumb history-thumb-empty" aria-hidden="true"></div>
        <div class="history-meta">
          <span>${historyText('status')}</span>
          <strong>${historyText('waiting')}</strong>
        </div>
      </article>
    `;
    return;
  }

  elements.historyList.innerHTML = visibleHistory
    .map((entry) => {
      const display = getLocalizedHistoryEntryText(entry);
      return `
        <article class="history-card ${entry.analysisSnapshot ? 'history-card-clickable' : ''}" data-history-id="${escapeHtml(entry.id)}" tabindex="${entry.analysisSnapshot ? '0' : '-1'}" role="${entry.analysisSnapshot ? 'button' : 'article'}">
          <div class="history-score">${entry.score.toFixed(1)}</div>
          <div class="history-copy">
            <strong>${escapeHtml(display.focus)}</strong>
            <p>${escapeHtml(display.summary)}</p>
            <textarea class="history-note" data-history-note="${escapeHtml(entry.id)}" placeholder="${historyText('notePlaceholder')}">${escapeHtml(entry.note || '')}</textarea>
            <button class="btn btn-tertiary history-note-save" type="button" data-history-note-save="${escapeHtml(entry.id)}">${historyText('saveNote')}</button>
          </div>
          ${
            entry.thumbnail
              ? `<img class="history-thumb" src="${entry.thumbnail}" alt="${historyText('thumbnailAlt')}" loading="lazy" />`
              : `<div class="history-thumb history-thumb-empty" aria-hidden="true"></div>`
          }
          <div class="history-meta">
            <button class="history-favorite ${entry.favorite ? 'active' : ''}" type="button" data-history-favorite="${escapeHtml(entry.id)}" aria-label="${historyText('favorite')}">★</button>
            <button class="btn btn-tertiary history-detail-btn" type="button" data-history-detail="${escapeHtml(entry.id)}">${getCurrentLang() === 'fr' ? 'Détails' : 'Details'}</button>
            <span>${historyText('session')}</span>
            <strong>${escapeHtml(formatDate(entry.createdAt))}</strong>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderAdminAccountHistory(history) {
  if (!history.length) {
    elements.adminAccountHistory.innerHTML = `
      <article class="history-card">
        <div class="history-score">-</div>
        <div class="history-copy">
          <strong>${adminText('noAnalysisTitle')}</strong>
          <p>${adminText('noAnalysisText')}</p>
        </div>
        <div class="history-thumb history-thumb-empty" aria-hidden="true"></div>
        <div class="history-meta">
          <span>${adminText('status')}</span>
          <strong>${adminText('empty')}</strong>
        </div>
      </article>
    `;
    return;
  }

  elements.adminAccountHistory.innerHTML = history
    .map((entry) => {
      const display = getLocalizedHistoryEntryText(entry);
      return `
        <article class="history-card">
        <div class="history-score">${Number(entry.score || 0).toFixed(1)}</div>
        <div class="history-copy">
          <strong>${escapeHtml(display.focus || adminText('savedAnalysis'))}</strong>
          <p>${escapeHtml(display.summary || adminText('savedResult'))}</p>
          ${entry.note ? `<p class="history-note-read">${escapeHtml(entry.note)}</p>` : ''}
        </div>
          ${
            entry.thumbnail
            ? `<img class="history-thumb" src="${entry.thumbnail}" alt="${historyText('thumbnailAlt')}" loading="lazy" />`
            : `<div class="history-thumb history-thumb-empty" aria-hidden="true"></div>`
          }
        <div class="history-meta">
          <span>${escapeHtml(entry.fileName || adminText('session'))}</span>
          <strong>${escapeHtml(formatDate(entry.createdAt))}</strong>
        </div>
      </article>
    `;
    })
    .join("");
}

function renderAdminAccountDetails(account) {
  if (!account) {
    elements.adminSelectedAccountLabel.textContent = adminText('noAccount');
    elements.adminSelectedHistoryCount.textContent = adminText('zeroSessions');
    elements.adminAccountDetails.innerHTML = `<p class="admin-empty-state">${adminText('selectAccount')}</p>`;
    renderAdminAccountHistory([]);
    return;
  }

  const history = getHistoryForIdentifier(account.identifier);
  const average = history.length
    ? roundToOne(history.reduce((sum, entry) => sum + Number(entry.score || 0), 0) / history.length)
    : 0;
  const best = history.length ? Math.max(...history.map((entry) => Number(entry.score || 0))) : 0;

  elements.adminSelectedAccountLabel.textContent = `@${account.identifier}`;
  elements.adminSelectedHistoryCount.textContent = adminText('historyCount', {
    count: history.length,
    plural: history.length > 1 ? 's' : '',
  });
  elements.adminAccountDetails.innerHTML = `
    <dl class="admin-detail-grid">
      <div><dt>${adminText('lastName')}</dt><dd>${escapeHtml(account.lastName || '-')}</dd></div>
      <div><dt>${adminText('firstName')}</dt><dd>${escapeHtml(account.firstName || '-')}</dd></div>
      <div><dt>${adminText('identifier')}</dt><dd>@${escapeHtml(account.identifier)}</dd></div>
      <div><dt>${adminText('lastLoginAt')}</dt><dd>${escapeHtml(account.lastLoginAt ? formatDate(account.lastLoginAt) : adminText('neverLoggedIn'))}</dd></div>
      <div><dt>${adminText('createdAt')}</dt><dd>${escapeHtml(formatDate(account.createdAt))}</dd></div>
      <div><dt>${adminText('analyses')}</dt><dd>${history.length}</dd></div>
      <div><dt>${adminText('averageScore')}</dt><dd>${average.toFixed(1)}</dd></div>
      <div><dt>${adminText('bestScore')}</dt><dd>${Number(best).toFixed(1)}</dd></div>
    </dl>
    <button class="btn btn-danger admin-delete-account-btn" type="button" data-delete-account="${escapeHtml(account.identifier)}">${adminText('deleteAccount')}</button>
  `;
  renderAdminAccountHistory(history);
}

function deleteAccount(identifier) {
  const normalizedIdentifier = normalizeIdentifier(identifier);
  const account = findAccount(normalizedIdentifier);
  if (!account) return;

  const confirmed = window.confirm(adminText('confirmDelete', { identifier: account.identifier }));
  if (!confirmed) return;

  const accounts = getAccounts().filter((item) => item.identifier !== normalizedIdentifier);
  saveAccounts(accounts);
  window.localStorage.removeItem(getHistoryKeyForIdentifier(normalizedIdentifier));
  renderAdminAccountsPanel();
}

function renderAdminSummary(accounts) {
  if (!elements.adminTotalAccounts) return;

  const now = Date.now();
  const recentCutoff = now - 7 * 24 * 60 * 60 * 1000;
  const allHistory = accounts.flatMap((account) => getHistoryForIdentifier(account.identifier));
  const activeAccounts = accounts.filter((account) => Date.parse(account.lastLoginAt || 0) >= recentCutoff);
  const best = allHistory.length ? Math.max(...allHistory.map((entry) => Number(entry.score || 0))) : 0;

  elements.adminTotalAccounts.textContent = String(accounts.length);
  elements.adminTotalAnalyses.textContent = String(allHistory.length);
  elements.adminActiveAccounts.textContent = String(activeAccounts.length);
  elements.adminGlobalBest.textContent = Number(best).toFixed(1);
}

function renderAdminAccountsPanel(selectedIdentifier = null) {
  if (!elements.adminAccountsSection) return;

  const allAccounts = getAccounts();
  renderAdminSummary(allAccounts);
  const search = normalizeIdentifier(elements.adminAccountSearch?.value || "");
  const sortMode = elements.adminAccountSort?.value || "created-desc";
  let accounts = allAccounts.filter((account) => {
    if (!search) return true;
    const haystack = `${account.firstName || ''} ${account.lastName || ''} ${account.identifier || ''}`.toLowerCase();
    return haystack.includes(search);
  });
  elements.adminAccountsSection.classList.toggle('hidden', !state.isAdmin || !state.adminAccountsPageOpen);
  if (!state.isAdmin) return;

  elements.adminAccountCount.textContent = adminText('accountCount', {
    count: accounts.length,
    plural: accounts.length > 1 ? 's' : '',
  });

  if (!accounts.length) {
    elements.adminAccountList.innerHTML = `<p class="admin-empty-state">${adminText('noAccounts')}</p>`;
    renderAdminAccountDetails(null);
    return;
  }

  accounts = accounts.sort((a, b) => {
    const aHistory = getHistoryForIdentifier(a.identifier);
    const bHistory = getHistoryForIdentifier(b.identifier);
    if (sortMode === "login-desc") {
      return Date.parse(b.lastLoginAt || 0) - Date.parse(a.lastLoginAt || 0);
    }
    if (sortMode === "analyses-desc") {
      return bHistory.length - aHistory.length;
    }
    if (sortMode === "best-desc") {
      const aBest = Math.max(0, ...aHistory.map((entry) => Number(entry.score || 0)));
      const bBest = Math.max(0, ...bHistory.map((entry) => Number(entry.score || 0)));
      return bBest - aBest;
    }
    return Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0);
  });

  const selectedAccount = accounts.find((account) => account.identifier === selectedIdentifier) || accounts[0];
  elements.adminAccountList.innerHTML = accounts
    .map((account) => {
      const history = getHistoryForIdentifier(account.identifier);
      const isActive = selectedAccount.identifier === account.identifier;
      return `
        <button class="admin-account-item ${isActive ? 'active' : ''}" type="button" data-account-id="${escapeHtml(account.identifier)}">
          <span>${escapeHtml(account.firstName)} ${escapeHtml(account.lastName)}</span>
          <strong>@${escapeHtml(account.identifier)}</strong>
          <em>${adminText('analysisCount', { count: history.length, plural: history.length > 1 ? 's' : '' })}</em>
        </button>
      `;
    })
    .join("");

  renderAdminAccountDetails(selectedAccount);
}

function openAdminAccountsPage() {
  if (!state.isAdmin) return;

  state.adminAccountsPageOpen = true;
  closeProfilePage();
  closeSessionDetailPage();
  closeChatboxPage();
  document.body.classList.add('admin-accounts-page');
  elements.adminAccountsSection.classList.remove('hidden');
  elements.adminAccountsNav.classList.add('active');
  renderAdminAccountsPanel();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.renderAdminAccountsPanel = renderAdminAccountsPanel;

function closeAdminAccountsPage() {
  state.adminAccountsPageOpen = false;
  document.body.classList.remove('admin-accounts-page');
  elements.adminAccountsSection.classList.add('hidden');
  elements.adminAccountsNav.classList.remove('active');
}

function renderDashboard() {
  const history = getHistory();
  const scoreValues = history.map((entry) => Number(entry.score)).filter(Number.isFinite);
  const average = scoreValues.length
    ? roundToOne(scoreValues.reduce((sum, value) => sum + value, 0) / scoreValues.length)
    : 0;
  const best = scoreValues.length ? Math.max(...scoreValues) : 0;

  elements.avgScore.textContent = average.toFixed(1);
  elements.bestScore.textContent = best.toFixed(1);
  elements.sessionCount.textContent = String(history.length);

  renderChart(history);
  renderHistoryList(history);
  renderProfile();
  if (state.adminAccountsPageOpen) renderAdminAccountsPanel();
  if (state.sessionDetailPageOpen && state.selectedSessionId) renderSessionDetail(state.selectedSessionId);
}

window.renderDashboard = renderDashboard;

function openHistorySession(historyId) {
  const entry = getHistory().find((item) => item.id === historyId);
  if (!entry || !entry.analysisSnapshot) {
    window.alert(historyText('olderSessionMissing'));
    return;
  }

  const previewImage = entry.previewImage || entry.thumbnail;
  if (previewImage) {
    state.file = null;
    state.currentFile = null;
    state.previewUrl = previewImage;
    elements.photoInput.value = "";
    elements.previewImage.src = previewImage;
    elements.previewImage.alt = entry.fileName
      ? `Preview of ${entry.fileName}`
      : historyText('previewAlt');
    elements.emptyPreview.classList.add("hidden");
    elements.previewPanel.classList.add("has-image");
    elements.fileMeta.textContent = entry.fileName
      ? `${entry.fileName} • ${formatDate(entry.createdAt)}`
      : `${historyText('restoredFileMeta')} • ${formatDate(entry.createdAt)}`;
    hideFaceOverlay();
    updateValidationState({
      status: "valid",
      title: historyText('restoredTitle'),
      message: historyText('restoredMessage'),
      details: null,
      fileSignature: "",
      promise: null,
    });
  }

  renderResults(entry.analysisSnapshot);
  elements.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleHistoryListActivation(event) {
  const detailButton = event.target.closest('[data-history-detail]');
  if (detailButton) {
    openSessionDetailPage(detailButton.dataset.historyDetail);
    return;
  }

  const favoriteButton = event.target.closest('[data-history-favorite]');
  if (favoriteButton) {
    const historyId = favoriteButton.dataset.historyFavorite;
    const entry = getHistory().find((item) => item.id === historyId);
    updateHistoryEntry(historyId, { favorite: !entry?.favorite });
    return;
  }

  const noteSaveButton = event.target.closest('[data-history-note-save]');
  if (noteSaveButton) {
    const historyId = noteSaveButton.dataset.historyNoteSave;
    const noteInput = [...elements.historyList.querySelectorAll('[data-history-note]')]
      .find((input) => input.dataset.historyNote === historyId);
    updateHistoryEntry(historyId, { note: noteInput?.value.trim() || "" });
    return;
  }

  if (event.target.closest('textarea, button, input, select')) return;

  const card = event.target.closest('.history-card[data-history-id]');
  if (!card) return;

  openHistorySession(card.dataset.historyId);
}

function handleHistoryListKeydown(event) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (event.target.closest('textarea, button, input, select')) return;

  const card = event.target.closest('.history-card[data-history-id]');
  if (!card) return;

  event.preventDefault();
  openHistorySession(card.dataset.historyId);
}

async function analyzeCurrentFile() {
  if (!state.file || state.isAnalyzing) {
    return;
  }

  const mode = getAnalysisMode();
  const validatedPortrait = mode === "product" ? null : await queuePortraitValidation(state.file);

  if (mode !== "product" && !validatedPortrait) {
    if (state.validation.status === "invalid" || state.validation.status === "error") {
      window.alert(state.validation.message);
    }
    return;
  }

  setLoading(true, {
    title: getCurrentLang() === 'fr' ? `Analyse ${getAnalysisModeLabel(mode)}` : `Analyzing ${getAnalysisModeLabel(mode)}`,
    message: getCurrentLang() === 'fr'
      ? "Analyse de la lumière, du cadrage, des couleurs, de la netteté et de la présentation visuelle."
      : "Reviewing lighting, framing, colors, sharpness, and overall visual presentation.",
  });

  try {
    await new Promise((resolve) => window.setTimeout(resolve, 900));
    const analysis = await runAnalysis(state.file, validatedPortrait, 0, mode);
    state.chatMessages = [];
    renderResults(analysis);
    await addHistoryEntry(analysis, state.file);
    elements.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    console.error(error);
    const currentLang = localStorage.getItem('lang') || 'en';
    window.alert(
      currentLang === 'fr'
        ? `L'analyse a échoué : ${error.message}`
        : `Analysis failed: ${error.message}`
    );
  } finally {
    setLoading(false);
  }
}

function bindEvents() {
  elements.photoInput.addEventListener("change", (event) => {
    const [file] = event.target.files || [];
    if (file) {
      handleSelectedFile(file);
    }
  });

  elements.previewImage.addEventListener("load", () => {
    if (state.validation.status === "valid") {
      renderFaceOverlay(state.validation.details?.portrait);
    }
  });

  window.addEventListener("resize", () => {
    if (state.validation.status === "valid") {
      renderFaceOverlay(state.validation.details?.portrait);
    }
  });

  elements.analyzeBtn.addEventListener("click", analyzeCurrentFile);
  elements.resetBtn.addEventListener("click", clearPreview);
  elements.clearHistoryBtn.addEventListener("click", clearHistory);
  elements.analysisModeSelect.value = getAnalysisMode();
  elements.analysisModeSelect.addEventListener("change", () => {
    state.analysisMode = elements.analysisModeSelect.value;
    localStorage.setItem('analysisMode', state.analysisMode);
    resetResultsState();
    if (state.file && getAnalysisMode() === "product") {
      updateValidationState({
        status: "valid",
        title: getCurrentLang() === 'fr' ? "Mode produit prêt" : "Product mode ready",
        message: getCurrentLang() === 'fr'
          ? "La validation portrait est ignorée pour analyser un produit ou un objet."
          : "Portrait validation is skipped for product or object analysis.",
        details: null,
        fileSignature: getFileSignature(state.file),
        promise: null,
      });
      hideFaceOverlay();
    } else if (state.file) {
      queuePortraitValidation(state.file);
    }
  });
  elements.historyList.addEventListener("click", handleHistoryListActivation);
  elements.historyList.addEventListener("keydown", handleHistoryListKeydown);
  elements.historyAllBtn?.addEventListener("click", () => {
    state.historyFilter = "all";
    renderDashboard();
  });
  elements.historyFavoritesBtn?.addEventListener("click", () => {
    state.historyFilter = "favorites";
    renderDashboard();
  });
  elements.profilePasswordBtn?.addEventListener("click", changeCurrentUserPassword);
  elements.profileNav?.addEventListener("click", (event) => {
    event.preventDefault();
    openProfilePage();
  });
  elements.sessionDetailFavorite?.addEventListener("click", () => {
    if (!state.selectedSessionId) return;
    const entry = getHistory().find((item) => item.id === state.selectedSessionId);
    updateHistoryEntry(state.selectedSessionId, { favorite: !entry?.favorite });
    renderSessionDetail(state.selectedSessionId);
  });
  elements.sessionDetailSaveNote?.addEventListener("click", () => {
    if (!state.selectedSessionId) return;
    updateHistoryEntry(state.selectedSessionId, { note: elements.sessionDetailNote.value.trim() });
    renderSessionDetail(state.selectedSessionId);
  });
  elements.sessionDetailExport?.addEventListener("click", () => {
    if (!state.selectedSessionId) return;
    exportHistoryEntryPdf(getHistory().find((item) => item.id === state.selectedSessionId));
  });
  elements.sessionDetailRestore?.addEventListener("click", () => {
    if (!state.selectedSessionId) return;
    const sessionId = state.selectedSessionId;
    closeSessionDetailPage();
    openHistorySession(sessionId);
  });
  elements.sessionDetailBack?.addEventListener("click", () => {
    closeSessionDetailPage();
    document.getElementById('dashboard')?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  elements.openChatBtn?.addEventListener("click", openChatboxPage);
  elements.chatSendBtn?.addEventListener("click", sendNikkiMessage);
  elements.chatInput?.addEventListener("keypress", (event) => {
    if (event.key === "Enter") sendNikkiMessage();
  });
  elements.chatBackBtn?.addEventListener("click", () => {
    closeChatboxPage();
    elements.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  elements.adminAccountList.addEventListener("click", (event) => {
    const accountButton = event.target.closest('[data-account-id]');
    if (!accountButton) return;

    renderAdminAccountsPanel(accountButton.dataset.accountId);
  });
  elements.adminAccountSearch?.addEventListener("input", () => renderAdminAccountsPanel());
  elements.adminAccountSort?.addEventListener("change", () => renderAdminAccountsPanel());
  elements.adminAccountDetails.addEventListener("click", (event) => {
    const deleteButton = event.target.closest('[data-delete-account]');
    if (!deleteButton) return;

    deleteAccount(deleteButton.dataset.deleteAccount);
  });
  elements.adminAccountsNav.addEventListener("click", (event) => {
    event.preventDefault();
    openAdminAccountsPage();
  });
  document.querySelectorAll('.site-nav a:not(#adminAccountsNav):not(#profileNav)').forEach((link) => {
    link.addEventListener("click", () => {
      closeAdminAccountsPage();
      closeProfilePage();
      closeSessionDetailPage();
      closeChatboxPage();
    });
  });
  elements.profileBtn.addEventListener("click", () => openAuthModal('login'));
  elements.authClose.addEventListener("click", closeAuthModal);
  elements.authCancel.addEventListener("click", closeAuthModal);
  elements.authSubmit.addEventListener("click", handleAuthSubmit);
  elements.accountLogoutBtn.addEventListener("click", handleAccountLogout);
  elements.authTabs.addEventListener("click", (event) => {
    const tab = event.target.closest('[data-auth-mode]');
    if (!tab) return;

    switchAuthMode(tab.dataset.authMode);
  });
  elements.loginPassword.addEventListener("keypress", (event) => {
    if (event.key === "Enter") handleLogin();
  });
  elements.signupPassword.addEventListener("keypress", (event) => {
    if (event.key === "Enter") handleSignup();
  });

  // Tab navigation
  elements.resultsNav.addEventListener("click", (event) => {
    if (event.target.classList.contains("results-tab")) {
      const tab = event.target.dataset.tab;
      switchTab(tab);
    }
  });

  // Apply advice button
  elements.applyAdviceBtn.addEventListener("click", applyAdvice);
  elements.exportPdfBtn?.addEventListener("click", exportCurrentAnalysisPdf);
  elements.beforeAfterSlider?.addEventListener("input", () => {
    updateBeforeAfterComparison();
  });
  window.addEventListener("resize", updateBeforeAfterComparison);

  attachDragAndDrop();

  // Admin events
  elements.adminResetBtn.addEventListener("click", handleAdminReset);
  elements.adminLogoutBtn.addEventListener("click", handleAdminLogout);
  
  // Button edit modal events
  elements.buttonEditClose.addEventListener("click", closeButtonEditModal);
  elements.buttonEditCancel.addEventListener("click", closeButtonEditModal);
  elements.buttonEditSave.addEventListener("click", saveButtonEdit);
  
}

function openButtonEditModal(btn) {
  state.editingButton = btn;
  const btnId = btn.id || `btn-${Math.random().toString(36).slice(2)}`;
  if (!btn.id) btn.id = btnId;
  
  const btnStyles = state.buttonStyles[btnId] || {};
  
  elements.buttonEditName.value = btnStyles.name || getButtonLabel(btn);
  elements.buttonEditColor.value = btnStyles.color || '#ff7a00';
  elements.buttonEditVisible.checked = btnStyles.visible !== false;
  // set location select to current parent
  const LOCATION_MAP = {
    'site-nav': '.site-nav',
    'header-controls': '.header-controls',
    'hero-actions': '.hero-actions',
    'upload-actions': '.upload-actions',
    'results-nav': '.results-nav',
    'dashboard': '#dashboard'
  };

  let currentLocationKey = 'site-nav';
  for (const [key, selector] of Object.entries(LOCATION_MAP)) {
    const parent = btn.closest(selector);
    if (parent) {
      currentLocationKey = key;
      break;
    }
  }
  if (elements.buttonEditLocation) elements.buttonEditLocation.value = btnStyles.location || currentLocationKey;
  
  elements.buttonEditModal.classList.remove('hidden');
  elements.buttonEditName.focus();
}

function closeButtonEditModal() {
  elements.buttonEditModal.classList.add('hidden');
  state.editingButton = null;
}

function saveButtonEdit() {
  if (!state.editingButton) return;
  
  const btn = state.editingButton;
  const btnId = btn.id;
  const newName = elements.buttonEditName.value.trim();
  const newColor = elements.buttonEditColor.value;
  const isVisible = elements.buttonEditVisible.checked;
  const newLocation = elements.buttonEditLocation ? elements.buttonEditLocation.value : null;
  const wasFreelyPositioned = Boolean(state.buttonStyles[btnId]?.freePosition);
  
  if (!newName) {
    alert('Button name cannot be empty.');
    return;
  }
  
  setButtonLabel(btn, newName);
  btn.style.backgroundColor = newColor;
  btn.style.color = getContrastColor(newColor);
  
  if (!state.buttonStyles[btnId]) {
    state.buttonStyles[btnId] = {};
  }
  
  state.buttonStyles[btnId].name = newName;
  state.buttonStyles[btnId].color = newColor;
  state.buttonStyles[btnId].visible = isVisible;
  if (newLocation && !wasFreelyPositioned) {
    state.buttonStyles[btnId].location = newLocation;
    delete state.buttonStyles[btnId].freePosition;
  }

  // move the button in the DOM if location changed
  const LOCATION_MAP = {
    'site-nav': '.site-nav',
    'header-controls': '.header-controls',
    'hero-actions': '.hero-actions',
    'upload-actions': '.upload-actions',
    'results-nav': '.results-nav',
    'dashboard': '#dashboard'
  };
  if (newLocation && LOCATION_MAP[newLocation] && !wasFreelyPositioned) {
    const target = document.querySelector(LOCATION_MAP[newLocation]);
    if (target && btn.parentElement !== target) {
      target.appendChild(btn);
    }
    clearButtonFreePosition(btn);
  }
  applyButtonVisibility(btn, isVisible);
  
  localStorage.setItem('buttonStyles', JSON.stringify(state.buttonStyles));
  
  closeButtonEditModal();
}

function getContrastColor(hexColor) {
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 155 ? '#000000' : '#ffffff';
}

function createSettingsButton(btn) {
  const settingsBtn = document.createElement('button');
  settingsBtn.className = 'btn-settings';
  settingsBtn.textContent = '⋯';
  settingsBtn.type = 'button';
  settingsBtn.setAttribute('aria-label', 'Button settings');
  settingsBtn.setAttribute('title', 'Button settings');
  settingsBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openButtonEditModal(btn);
  });
  return settingsBtn;
}

function getButtonLabel(btn) {
  const clone = btn.cloneNode(true);
  clone.querySelectorAll('.btn-settings').forEach((settingsBtn) => settingsBtn.remove());
  return clone.textContent.trim();
}

function setButtonLabel(btn, label) {
  const settingsBtn = btn.querySelector('.btn-settings');
  if (settingsBtn) settingsBtn.remove();

  btn.textContent = label;
  btn.dataset.adminCustomName = 'true';

  if (settingsBtn) {
    btn.appendChild(settingsBtn);
  }
}

function applyButtonVisibility(btn, isVisible) {
  btn.classList.toggle('admin-button-hidden', !isVisible && state.isAdmin);
  btn.style.display = isVisible || state.isAdmin ? '' : 'none';
}

function applyButtonFreePosition(btn, freePosition) {
  if (!freePosition) return;

  if (btn.parentElement !== document.body) {
    document.body.appendChild(btn);
  }

  btn.style.position = 'absolute';
  btn.style.left = `${freePosition.left}px`;
  btn.style.top = `${freePosition.top}px`;
  btn.style.margin = '0';
  btn.style.zIndex = '80';
  btn.style.overflow = 'visible';
}

function getButtonDocumentRect(btn) {
  const rect = btn.getBoundingClientRect();
  return {
    left: rect.left + window.scrollX,
    top: rect.top + window.scrollY,
    right: rect.right + window.scrollX,
    bottom: rect.bottom + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

function getEditableAdminButtons() {
  return Array.from(document.querySelectorAll('button, a.btn')).filter((btn) => (
    btn.id &&
    !btn.closest('.modal') &&
    !btn.id.includes('admin') &&
    !btn.id.includes('lang') &&
    btn.style.display !== 'none'
  ));
}

function getTextCollisionRects() {
  const textSelectors = 'h1, h2, h3, h4, p, span, strong, label, li, small';
  return Array.from(document.querySelectorAll(textSelectors))
    .filter((el) => (
      el.textContent.trim() &&
      !el.closest('button, a.btn, .modal, .loading-overlay, .hidden')
    ))
    .map((el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        Number(style.opacity) === 0 ||
        rect.width < 4 ||
        rect.height < 4
      ) {
        return null;
      }

      return {
        left: rect.left + window.scrollX,
        top: rect.top + window.scrollY,
        right: rect.right + window.scrollX,
        bottom: rect.bottom + window.scrollY,
        width: rect.width,
        height: rect.height,
      };
    })
    .filter(Boolean);
}

function ensureButtonHasFreePosition(btn) {
  const rect = getButtonDocumentRect(btn);
  applyButtonFreePosition(btn, { left: rect.left, top: rect.top });
  return rect;
}

function persistButtonFreePosition(btn) {
  if (!btn.id) return;

  if (!state.buttonStyles[btn.id]) state.buttonStyles[btn.id] = {};
  state.buttonStyles[btn.id].freePosition = {
    left: parseFloat(btn.style.left) || 0,
    top: parseFloat(btn.style.top) || 0,
  };
  delete state.buttonStyles[btn.id].location;
}

function rectsOverlap(first, second) {
  return !(
    first.right <= second.left ||
    first.left >= second.right ||
    first.bottom <= second.top ||
    first.top >= second.bottom
  );
}

function pushButtonAwayFromRect(btn, sourceRect, movementX, movementY) {
  const rect = ensureButtonHasFreePosition(btn);
  const gap = 12;
  const overlapLeft = sourceRect.right - rect.left;
  const overlapRight = rect.right - sourceRect.left;
  const overlapTop = sourceRect.bottom - rect.top;
  const overlapBottom = rect.bottom - sourceRect.top;
  let nextLeft = rect.left;
  let nextTop = rect.top;

  if (Math.abs(movementX) >= Math.abs(movementY)) {
    nextLeft += movementX >= 0 ? overlapLeft + gap : -(overlapRight + gap);
  } else {
    nextTop += movementY >= 0 ? overlapTop + gap : -(overlapBottom + gap);
  }

  const maxLeft = Math.max(document.documentElement.scrollWidth - rect.width, 0);
  const maxTop = Math.max(document.documentElement.scrollHeight - rect.height, 0);
  nextLeft = clamp(nextLeft, 0, maxLeft);
  nextTop = clamp(nextTop, 0, maxTop);

  btn.style.left = `${nextLeft}px`;
  btn.style.top = `${nextTop}px`;
  persistButtonFreePosition(btn);
}

function resolveTextCollisions(btn, movementX, movementY) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const buttonRect = getButtonDocumentRect(btn);
    const textRect = getTextCollisionRects().find((rect) => rectsOverlap(buttonRect, rect));
    if (!textRect) return;

    pushButtonAwayFromRect(btn, textRect, movementX, movementY);
  }
}

function resolveButtonCollisions(sourceBtn, movementX, movementY, depth = 0) {
  if (depth > 6) return;

  const sourceRect = getButtonDocumentRect(sourceBtn);
  const collidingButtons = getEditableAdminButtons().filter((btn) => (
    btn !== sourceBtn && rectsOverlap(sourceRect, getButtonDocumentRect(btn))
  ));

  collidingButtons.forEach((btn) => {
    pushButtonAwayFromRect(btn, sourceRect, movementX, movementY);
    resolveTextCollisions(btn, movementX, movementY);
    resolveButtonCollisions(btn, movementX, movementY, depth + 1);
  });
}

function clearButtonFreePosition(btn) {
  btn.style.position = '';
  btn.style.left = '';
  btn.style.top = '';
  btn.style.margin = '';
  btn.style.zIndex = '';
}

function bindButtonDrag(btn) {
  if (btn.dataset.adminDragBound === 'true') return;
  btn.dataset.adminDragBound = 'true';

  btn.addEventListener('pointerdown', (event) => {
    if (!state.isAdmin || event.button !== 0 || event.target.closest('.btn-settings')) return;

    const rect = btn.getBoundingClientRect();
    state.buttonDrag = {
      btn,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      lastClientX: event.clientX,
      lastClientY: event.clientY,
      moved: false,
    };

    document.addEventListener('pointermove', handleButtonDragMove);
    document.addEventListener('pointerup', handleButtonDragEnd, { once: true });
  });

  btn.addEventListener('click', (event) => {
    if (btn.dataset.adminJustDragged !== 'true') return;

    event.preventDefault();
    event.stopImmediatePropagation();
    delete btn.dataset.adminJustDragged;
  }, true);
}

function handleButtonDragMove(event) {
  const drag = state.buttonDrag;
  if (!drag) return;

  const deltaX = event.clientX - drag.startX;
  const deltaY = event.clientY - drag.startY;
  if (!drag.moved && Math.hypot(deltaX, deltaY) < 4) return;

  event.preventDefault();

  const { btn } = drag;
  if (!drag.moved) {
    drag.moved = true;
    btn.classList.add('admin-button-dragging');
    if (btn.parentElement !== document.body) {
      document.body.appendChild(btn);
    }
  }

  btn.style.position = 'absolute';
  btn.style.left = `${window.scrollX + event.clientX - drag.offsetX}px`;
  btn.style.top = `${window.scrollY + event.clientY - drag.offsetY}px`;
  btn.style.margin = '0';
  btn.style.zIndex = '1000';
  btn.style.overflow = 'visible';
  resolveTextCollisions(
    btn,
    event.clientX - drag.lastClientX || deltaX,
    event.clientY - drag.lastClientY || deltaY
  );
  resolveButtonCollisions(
    btn,
    event.clientX - drag.lastClientX || deltaX,
    event.clientY - drag.lastClientY || deltaY
  );
  resolveTextCollisions(
    btn,
    event.clientX - drag.lastClientX || deltaX,
    event.clientY - drag.lastClientY || deltaY
  );
  drag.lastClientX = event.clientX;
  drag.lastClientY = event.clientY;
}

function handleButtonDragEnd() {
  const drag = state.buttonDrag;
  document.removeEventListener('pointermove', handleButtonDragMove);
  state.buttonDrag = null;

  if (!drag || !drag.moved) return;

  const { btn } = drag;
  const btnId = btn.id || `btn-${Math.random().toString(36).slice(2)}`;
  if (!btn.id) btn.id = btnId;

  btn.classList.remove('admin-button-dragging');
  btn.dataset.adminJustDragged = 'true';
  btn.style.zIndex = '80';

  if (!state.buttonStyles[btnId]) state.buttonStyles[btnId] = {};
  persistButtonFreePosition(btn);
  localStorage.setItem('buttonStyles', JSON.stringify(state.buttonStyles));
}

function captureOriginalButtonState() {
  const allButtons = document.querySelectorAll('button, a.btn');
  let editableIndex = 0;
  allButtons.forEach((btn) => {
    if (btn.closest('.modal') || btn.id.includes('admin') || btn.id.includes('lang')) return;

    if (!btn.id) {
      let generatedId = `editable-btn-${editableIndex}`;
      while (document.getElementById(generatedId)) {
        editableIndex += 1;
        generatedId = `editable-btn-${editableIndex}`;
      }
      btn.id = generatedId;
    }

    state.originalButtons.set(btn.id, {
      parent: btn.parentElement,
      nextSibling: btn.nextSibling,
      html: btn.innerHTML,
    });
    editableIndex += 1;
  });
}

function restoreOriginalButtonState(btn) {
  const original = btn.id ? state.originalButtons.get(btn.id) : null;
  if (!original) return;

  const settingsBtn = btn.querySelector('.btn-settings');
  if (settingsBtn) settingsBtn.remove();

  if (original.parent && btn.parentElement !== original.parent) {
    if (original.nextSibling && original.nextSibling.parentElement === original.parent) {
      original.parent.insertBefore(btn, original.nextSibling);
    } else {
      original.parent.appendChild(btn);
    }
  }

  btn.innerHTML = original.html;
}

function handleAdminLogout() {
  const wasAdminAccount = state.currentUser?.isAdmin;
  state.isAdmin = false;
  localStorage.setItem('isAdmin', 'false');
  if (wasAdminAccount) setCurrentUser(null);
  document.body.classList.remove('admin-mode');
  elements.adminBar.classList.add('hidden');
  updateAdminMode();
}

function handleAdminReset() {
  state.hiddenButtons = {};
  state.buttonStyles = {};
  localStorage.setItem('hiddenButtons', JSON.stringify(state.hiddenButtons));
  localStorage.setItem('buttonStyles', JSON.stringify(state.buttonStyles));
  
  const allButtons = document.querySelectorAll('button, a.btn');
  allButtons.forEach(btn => {
    restoreOriginalButtonState(btn);
    btn.style.display = '';
    btn.style.backgroundColor = '';
    btn.style.color = '';
    btn.style.cursor = '';
    btn.style.position = '';
    btn.style.left = '';
    btn.style.top = '';
    btn.style.margin = '';
    btn.style.zIndex = '';
    btn.style.overflow = '';
    btn.classList.remove('admin-button-dragging');
    btn.classList.remove('admin-button-hidden');
    delete btn.dataset.adminCustomName;
  });

  const currentLang = localStorage.getItem('lang') || 'en';
  if (window.setLanguage) {
    window.setLanguage(currentLang);
  } else {
    makeButtonsToggleable();
  }
  
  alert(currentLang === 'fr' 
    ? 'Page réinitialisée. Tous les boutons sont visibles et à leur état par défaut.' 
    : 'Page reset. All buttons are now visible and in their default state.');
}

function updateAdminMode() {
  if (state.isAdmin) {
    document.body.classList.add('admin-mode');
    elements.adminBar.classList.remove('hidden');
    elements.adminAccountsNav.classList.remove('hidden');
    elements.adminAccountsSection.classList.toggle('hidden', !state.adminAccountsPageOpen);
    makeButtonsToggleable();
    if (state.adminAccountsPageOpen) renderAdminAccountsPanel();
  } else {
    document.body.classList.remove('admin-mode');
    closeAdminAccountsPage();
    elements.adminBar.classList.add('hidden');
    elements.adminAccountsNav.classList.add('hidden');
    removeButtonToggleability();
  }
}

function makeButtonsToggleable() {
  const allButtons = document.querySelectorAll('button, a.btn');
  allButtons.forEach(btn => {
    if (btn.closest('.modal') || btn.id.includes('admin') || btn.id.includes('lang') || btn.id.includes('profile')) return;
    
    btn.style.cursor = 'grab';
    if (!btn.style.position || btn.style.position === 'static') {
      btn.style.position = 'relative';
    }
    btn.style.overflow = 'visible';

    const btnId = btn.id || `btn-${Math.random().toString(36).slice(2)}`;
    if (!btn.id) btn.id = btnId;

    if (!btn.querySelector('.btn-settings')) {
      const settingsBtn = createSettingsButton(btn);
      btn.appendChild(settingsBtn);
    }
    
    const btnStyles = state.buttonStyles[btnId];
    if (btnStyles) {
      if (btnStyles.name) setButtonLabel(btn, btnStyles.name);
      if (btnStyles.color) {
        btn.style.backgroundColor = btnStyles.color;
        btn.style.color = getContrastColor(btnStyles.color);
      }
      if (btnStyles.freePosition) applyButtonFreePosition(btn, btnStyles.freePosition);
      applyButtonVisibility(btn, btnStyles.visible !== false);
    }

    bindButtonDrag(btn);
  });
}

function removeButtonToggleability() {
  const allButtons = document.querySelectorAll('button, a.btn');
  allButtons.forEach(btn => {
    btn.style.cursor = '';
    const settingsBtn = btn.querySelector('.btn-settings');
    if (settingsBtn) settingsBtn.remove();

    const btnStyles = btn.id ? state.buttonStyles[btn.id] : null;
    btn.classList.remove('admin-button-hidden');
    btn.classList.remove('admin-button-dragging');
    if (btnStyles) {
      if (btnStyles.freePosition) {
        applyButtonFreePosition(btn, btnStyles.freePosition);
      } else {
        clearButtonFreePosition(btn);
        btn.style.overflow = '';
      }
      btn.style.display = btnStyles.visible === false ? 'none' : '';
    } else {
      clearButtonFreePosition(btn);
      btn.style.overflow = '';
    }
  });
}

window.applyButtonAdminCustomizations = () => {
  const editableButtons = document.querySelectorAll('button, a.btn');
  editableButtons.forEach((btn) => {
    if (!btn.id) return;

    const btnStyles = state.buttonStyles[btn.id];
    if (!btnStyles) return;

    if (btnStyles.name) setButtonLabel(btn, btnStyles.name);
    if (btnStyles.color) {
      btn.style.backgroundColor = btnStyles.color;
      btn.style.color = getContrastColor(btnStyles.color);
    }
    if (btnStyles.freePosition) applyButtonFreePosition(btn, btnStyles.freePosition);
    applyButtonVisibility(btn, btnStyles.visible !== false);
  });

  if (state.isAdmin) makeButtonsToggleable();
};

function init() {
  captureOriginalButtonState();
  restoreCurrentUser();
  bindEvents();
  renderDashboard();
  clearPreview();
  
  if (state.isAdmin) {
    updateAdminMode();
  }
}

init();
