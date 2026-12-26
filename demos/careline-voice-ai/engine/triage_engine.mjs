// Deterministic Clinical Red-Flag Triage, Multilingual ConversationRelay Router & DTMF DOB Gate.
// Shared 1-for-1 between Node.js RFC-6455 ConversationRelay server and static browser demo.
import { redactPhi } from './phi_redactor.mjs';

export const LANGUAGES = Object.freeze({
  'en-US': { code: 'en-US', label: 'English (US)', short: 'EN', voice: 'Google.en-US-Neural2-F' },
  'es-ES': { code: 'es-ES', label: 'Español', short: 'ES', voice: 'Google.es-ES-Neural2-A' },
  'vi-VN': { code: 'vi-VN', label: 'Tiếng Việt', short: 'VI', voice: 'Google.vi-VN-Neural2-A' },
});

export const RED_FLAG_RULES = Object.freeze([
  {
    id: 'CARDIAC_ACS',
    esi: 1,
    label: 'Acute Coronary Syndrome / Chest Pain',
    patterns: [
      /\bchest\s+pain\b/i,
      /\bcrushing\s+chest\b/i,
      /\bheart\s+attack\b/i,
      /\bleft\s+arm\b/i,
      /\bdolor\s+de\s+pecho\b/i,
      /\binfarto\b/i,
      /(?:^|[^\p{L}])đau\s+ngực(?:$|[^\p{L}])/iu,
      /(?:^|[^\p{L}])nhồi\s+máu\s+cơ\s+tim(?:$|[^\p{L}])/iu,
    ],
    protocol: 'IMMEDIATE_911_TRANSFER',
  },
  {
    id: 'STROKE_FAST',
    esi: 1,
    label: 'Acute Stroke / Neurological Deficit (FAST)',
    patterns: [
      /\bslurred\s+speech\b/i,
      /\bface\s+droop/i,
      /\bcan'?t\s+lift\s+(my\s+)?arm\b/i,
      /\bweakness\s+on\s+one\s+side\b/i,
      /\bderrame\b/i,
      /(?:^|[^\p{L}])đột\s+quỵ(?:$|[^\p{L}])/iu,
      /(?:^|[^\p{L}])méo\s+miệng(?:$|[^\p{L}])/iu,
    ],
    protocol: 'IMMEDIATE_911_STROKE_ALERT',
  },
  {
    id: 'AIRWAY_ANAPHYLAXIS',
    esi: 1,
    label: 'Airway Compromise / Severe Dyspnea',
    patterns: [
      /\bcan'?t\s+breathe\b/i,
      /\bcannot\s+breathe\b/i,
      /\bshortness\s+of\s+breath\b/i,
      /\bthroat\s+(is\s+)?closing\b/i,
      /\btongue\s+swell/i,
      /\banaphylaxis\b/i,
      /\bno\s+puedo\s+respirar\b/i,
      /(?:^|[^\p{L}])không\s+thở\s+được(?:$|[^\p{L}])/iu,
      /(?:^|[^\p{L}])khó\s+thở(?:$|[^\p{L}])/iu,
    ],
    protocol: 'IMMEDIATE_911_AIRWAY_ALERT',
  },
  {
    id: 'SEVERE_BLEEDING',
    esi: 2,
    label: 'Uncontrolled Hemorrhage / Syncope',
    patterns: [
      /\bsevere\s+bleeding\b/i,
      /\bpassed\s+out\b/i,
      /\bunconscious\b/i,
      /\bcoughing\s+up\s+blood\b/i,
      /\bsangrado\s+intenso\b/i,
      /(?:^|[^\p{L}])chảy\s+máu\s+không\s+ngừng(?:$|[^\p{L}])/iu,
    ],
    protocol: 'URGENT_911_DISPATCH',
  },
  {
    id: 'CRISIS_SELF_HARM',
    esi: 1,
    label: 'Acute Self-Harm / Suicide Crisis',
    patterns: [
      /\bkill\s+myself\b/i,
      /\bend\s+my\s+life\b/i,
      /\bsuicid/i,
      /\bhurt\s+myself\b/i,
      /\bquiero\s+morir/i,
      /(?:^|[^\p{L}])tự\s+tử(?:$|[^\p{L}])/iu,
    ],
    protocol: 'IMMEDIATE_988_911_CRISIS',
  },
]);

export const DEMO_PATIENTS = Object.freeze({
  PT_4821: {
    id: 'PT_4821',
    displayName: 'Elena M.',
    dobDigits: '04191978', // Synthetic demo DOB (04/19/1978) — verified via 8-digit DTMF keypad
    preferredLang: 'en-US',
    activeRx: {
      rxNumber: 'RX-90412',
      medication: 'Lisinopril 10mg Oral Tablet',
      refillsRemaining: 2,
      pharmacy: 'Mercy Community Pharmacy #14',
      prescriber: 'Dr. Hannah Cho, MD',
    },
    appointments: [
      { slotId: 'APT-TODAY-1530', label: 'Today 3:30 PM — Urgent Telehealth (Dr. Cho)', type: 'urgent_telehealth' },
      { slotId: 'APT-TOM-0930', label: 'Tomorrow 9:30 AM — Primary Care Clinic', type: 'routine_clinic' },
    ],
  },
  PT_7319: {
    id: 'PT_7319',
    displayName: 'Minh N. (Pediatric Guardian)',
    dobDigits: '11082019', // Synthetic demo DOB (11/08/2019)
    preferredLang: 'vi-VN',
    activeRx: {
      rxNumber: 'RX-77210',
      medication: 'Albuterol HFA 90mcg Inhaler',
      refillsRemaining: 1,
      pharmacy: 'Saigon Care Pharmacy #03',
      prescriber: 'Dr. David Tran, MD (Pediatrics)',
    },
    appointments: [
      { slotId: 'PED-TODAY-1415', label: 'Today 2:15 PM — Pediatric Nurse Triage Video', type: 'pediatric_urgent' },
      { slotId: 'PED-TOM-1000', label: 'Tomorrow 10:00 AM — Pediatrics Walk-In', type: 'pediatric_clinic' },
    ],
  },
});

const COPY = Object.freeze({
  'en-US': {
    greeting: 'CareLine Clinical Triage. This line is automated. If this is a life-threatening emergency, say emergency or hang up and dial 911. How can I help you today?',
    askDob: (rx) => `I can prepare your ${rx.medication} prescription refill. For privacy, please enter your 8-digit date of birth (MMDDYYYY) using your phone keypad instead of speaking it aloud.`,
    dobVerified: (rx) => `Identity verified via keypad. Authorized ${rx.medication} refill to ${rx.pharmacy}, ready in 45 minutes. Reference code ${rx.rxNumber}. Anything else today?`,
    dobInvalid: (rem) => `That 8-digit date of birth did not match our chart. You have ${rem} keypad attempts remaining.`,
    dobLocked: 'For patient privacy, keypad verification is locked after 3 mismatches. Transferring you to a live clinic coordinator now.',
    emergency: (label) => `URGENT SAFETY ALERT: Detected ${label}. Do not drive yourself. Stay on the line — initiating immediate 911 Emergency Medical Services warm transfer right now.`,
    pediatricSlot: 'Noted 38.9°C fever. Provisional acuity: ESI Level 3 (Urgent Same-Day) if alert and hydrating normally — seek emergency 911 care immediately for lethargy, seizure, or breathing trouble. Reserved Today 2:15 PM Pediatric Video Triage with Dr. Tran; enter 8-digit DOB on keypad to confirm.',
    bookedSlot: 'Confirmed. Your Urgent Same-Day Telehealth visit is locked in and an SMS prep checklist has been queued.',
    langSwitched: 'Language switched to English. How can I assist with your care today?',
    endedNotice: 'This call session has already been handed off. Start a fresh call to initiate new triage.',
    fallback: 'I can help with prescription refills, same-day urgent clinic scheduling, or immediate symptom triage. Tell me your symptoms or ask for a refill.',
  },
  'es-ES': {
    greeting: 'Triaje Clínico CareLine. Si tiene una emergencia grave, diga emergencia o llame al 911. ¿Cómo puedo ayudarle hoy?',
    askDob: (rx) => `Puedo preparar su renovación de ${rx.medication}. Por privacidad, marque su fecha de nacimiento de 8 dígitos (MMDDAAAA) en el teclado del teléfono.`,
    dobVerified: (rx) => `Identidad verificada por teclado. Autorizamos ${rx.medication} en ${rx.pharmacy}, lista en 45 minutos (${rx.rxNumber}).`,
    dobInvalid: (rem) => `La fecha de nacimiento no coincide. Le quedan ${rem} intentos en el teclado.`,
    dobLocked: 'Verificación bloqueada tras 3 intentos. Transfiriendo a un coordinador clínico ahora.',
    emergency: (label) => `ALERTA DE EMERGENCIA: Detectado ${label}. No conduzca. Iniciando transferencia inmediata al 911 ahora mismo.`,
    pediatricSlot: 'Anotada fiebre de 38.9°C. Prioridad provisional: ESI 3 (Urgente hoy) si está alerta e hidratado; llame al 911 ante letargo o dificultad respiratoria. Reservada telemedicina pediátrica hoy 2:15 PM; marque fecha de nacimiento de 8 dígitos para confirmar.',
    bookedSlot: 'Confirmado. Su consulta urgente por video hoy está reservada.',
    langSwitched: 'Idioma cambiado a Español. ¿Cómo puedo ayudarle con su consulta médica hoy?',
    endedNotice: 'Esta llamada ya fue transferida. Inicie una nueva llamada para un nuevo triaje.',
    fallback: 'Puedo ayudarle con renovaciones de recetas, citas urgentes hoy o evaluación inmediata de síntomas.',
  },
  'vi-VN': {
    greeting: 'Tổng đài Phân loại Lâm sàng CareLine. Nếu đây là tình huống nguy kịch, hãy nói cấp cứu hoặc gọi 911 ngay. Tôi có thể hỗ trợ gì cho bạn hôm nay?',
    askDob: (rx) => `Tôi có thể chuẩn bị đơn tái cấp thuốc ${rx.medication} cho bạn. Để bảo mật thông tin y tế, vui lòng bấm 8 chữ số ngày sinh (MMDDYYYY) trên bàn phím điện thoại.`,
    dobVerified: (rx) => `Đã xác thực ngày sinh qua bàn phím. Đơn ${rx.medication} đã được duyệt và gửi tới ${rx.pharmacy} (${rx.rxNumber}), sẵn sàng sau 45 phút.`,
    dobInvalid: (rem) => `Ngày sinh 8 chữ số không khớp hồ sơ. Bạn còn ${rem} lần thử trên bàn phím.`,
    dobLocked: 'Xác thực bàn phím tạm khóa sau 3 lần sai. Đang chuyển máy tới điều phối viên y tế.',
    emergency: (label) => `CẢNH BÁO CẤP CỨU KHẨN: Phát hiện dấu hiệu ${label}. Không tự lái xe. Đang chuyển kết nối khẩn cấp 911 ngay lập tức.`,
    pediatricSlot: 'Đã ghi nhận bé sốt 38.9°C từ tối qua. Mức ưu tiên tạm tính: ESI 3 (Khám trong ngày) nếu bé vẫn tỉnh táo và uống được nước — hãy gọi 911 hoặc đi cấp cứu ngay nếu bé lừ đừ, co giật hoặc khó thở. Đã giữ lịch Video Nhi khoa lúc 2:15 PM hôm nay với BS. Trần; bấm 8 chữ số ngày sinh trên bàn phím để xác nhận.',
    bookedSlot: 'Đã xác nhận lịch khám Video Nhi khoa 2:15 PM hôm nay với BS. Trần và gửi hướng dẫn theo dõi sốt.',
    langSwitched: 'Đã chuyển sang Tiếng Việt. Bạn cần hỗ trợ tái cấp thuốc, đặt lịch khám hay đánh giá triệu chứng?',
    endedNotice: 'Cuộc gọi này đã hoàn tất chuyển tuyến. Vui lòng bắt đầu cuộc gọi mới để tiếp tục.',
    fallback: 'Tôi có thể hỗ trợ tái cấp đơn thuốc, đặt lịch khám nhanh trong ngày hoặc sàng lọc triệu chứng khẩn cấp.',
  },
});

export function getPatientSafe(patientId) {
  return typeof patientId === 'string' && Object.hasOwn(DEMO_PATIENTS, patientId)
    ? DEMO_PATIENTS[patientId]
    : DEMO_PATIENTS.PT_4821;
}

export function getLanguageSafe(lang) {
  return typeof lang === 'string' && Object.hasOwn(LANGUAGES, lang) ? lang : 'en-US';
}

function getCopySafe(lang) {
  const safe = getLanguageSafe(lang);
  return Object.hasOwn(COPY, safe) ? COPY[safe] : COPY['en-US'];
}

export function detectRedFlag(utterance) {
  const text = typeof utterance === 'string' ? utterance : '';
  for (const rule of RED_FLAG_RULES) {
    for (const pat of rule.patterns) {
      if (pat.test(text)) {
        return { triggered: true, ruleId: rule.id, esiLevel: rule.esi, label: rule.label, protocol: rule.protocol };
      }
    }
  }
  return { triggered: false, ruleId: null, esiLevel: null, label: null, protocol: null };
}

export function detectLanguageSwitch(utterance) {
  const text = typeof utterance === 'string' ? utterance.toLowerCase() : '';
  if (/(?:^|[^\p{L}])(?:tiếng\s+việt|tieng\s+viet|vietnamese|nói\s+tiếng\s+việt|con\s+tôi\s+bị\s+sốt)(?:$|[^\p{L}])/iu.test(text)) return 'vi-VN';
  if (/(?:^|[^\p{L}])(?:español|espanol|spanish|hablar\s+español|necesito\s+renovar)(?:$|[^\p{L}])/iu.test(text)) return 'es-ES';
  if (/\b(switch to english|in english|speak english)\b/i.test(text)) return 'en-US';
  return null;
}

function safeStringEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function safeTruncatePreview(text, maxLen = 56) {
  if (text.length <= maxLen) return text;
  // Never slice mid-[REDACTED_...] token
  let cut = maxLen;
  const openBracket = text.lastIndexOf('[', cut);
  const closeBracket = text.lastIndexOf(']', cut);
  if (openBracket > closeBracket) {
    const endBracket = text.indexOf(']', openBracket);
    if (endBracket !== -1 && endBracket <= maxLen + 24) {
      cut = endBracket + 1;
    } else {
      cut = openBracket;
    }
  }
  return text.slice(0, cut).trimEnd() + '…';
}

export function createCallSession(rawOpts) {
  const opts = rawOpts && typeof rawOpts === 'object' ? rawOpts : {};
  const patient = getPatientSafe(opts.patientId);
  const lang = typeof opts.language === 'string' && Object.hasOwn(LANGUAGES, opts.language)
    ? opts.language
    : patient.preferredLang;
  return {
    callSid: typeof opts.callSid === 'string' && opts.callSid.trim() ? opts.callSid.trim() : `CA${Date.now().toString(16)}`,
    patientId: patient.id,
    patientName: patient.displayName,
    language: lang,
    esiLevel: 4,
    intent: 'intake_idle',
    pendingAction: null, // 'rx_refill' | 'book_pediatric' | null
    dtmfBuffer: '',
    dtmfAttempts: 0,
    dtmfLocked: false,
    dobVerified: false,
    redFlag: null,
    bargeInCount: 0,
    languageSwitches: 0,
    redactionsTotal: 0,
    completedAction: null,
    ended: false,
    handoffData: null,
    transcript: [],
    wireEvents: [],
  };
}

/** Builds a valid HL7 FHIR R4 Bundle (type: collection) containing Encounter & Triage Observation. */
export function buildFhirHandoff(session) {
  const s = session && typeof session === 'object' ? session : createCallSession();
  const patient = getPatientSafe(s.patientId);
  const lang = getLanguageSafe(s.language);
  const urgency = s.esiLevel <= 2 ? 'EMERGENCY_911' : s.esiLevel === 3 ? 'URGENT_SAME_DAY' : 'ROUTINE_CLINIC';
  const priorityCode = s.esiLevel <= 2 ? 'EM' : s.esiLevel === 3 ? 'UR' : 'R';

  return {
    resourceType: 'Bundle',
    type: 'collection',
    timestamp: new Date().toISOString(),
    identifier: {
      system: 'urn:careline:twilio:callSid',
      value: s.callSid,
    },
    entry: [
      {
        resource: {
          resourceType: 'Encounter',
          status: s.ended ? 'finished' : 'in-progress',
          class: {
            system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
            code: 'VR',
            display: 'virtual',
          },
          priority: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/v3-ActPriority',
                code: priorityCode,
                display: `ESI-${s.esiLevel} (${urgency})`,
              },
            ],
          },
          subject: { reference: `Patient/${patient.id}` },
        },
      },
      {
        resource: {
          resourceType: 'Observation',
          status: 'final',
          code: { text: 'CareLine Voice Triage Summary' },
          subject: { reference: `Patient/${patient.id}` },
          component: [
            { code: { text: 'language' }, valueString: lang },
            { code: { text: 'esiLevel' }, valueInteger: s.esiLevel },
            { code: { text: 'redFlagProtocol' }, valueString: s.redFlag ? s.redFlag.protocol : 'NONE' },
            { code: { text: 'dobVerifiedViaDtmf' }, valueBoolean: Boolean(s.dobVerified) },
            { code: { text: 'completedAction' }, valueString: s.completedAction ? `${s.completedAction.type}:${s.completedAction.rxNumber || s.completedAction.ref || ''}` : 'PENDING' },
            { code: { text: 'bargeInInterrupts' }, valueInteger: s.bargeInCount },
            { code: { text: 'languageSwitches' }, valueInteger: s.languageSwitches },
            { code: { text: 'phiRedactionsApplied' }, valueInteger: s.redactionsTotal },
          ],
        },
      },
    ],
  };
}

export function handlePromptTurn(session, rawText) {
  const s = session && typeof session === 'object' ? session : createCallSession();
  const patient = getPatientSafe(s.patientId);
  s.language = getLanguageSafe(s.language);
  const raw = typeof rawText === 'string' ? rawText.trim() : '';
  const scrubbed = redactPhi(raw, [patient.dobDigits]);
  s.redactionsTotal += scrubbed.redactions;

  const actions = [];
  if (s.ended) {
    const reply = getCopySafe(s.language).endedNotice;
    return { reply, actions, session: s, redFlag: s.redFlag };
  }
  if (!raw) {
    return { reply: getCopySafe(s.language).fallback, actions, session: s, redFlag: null };
  }

  s.transcript.push({ role: 'caller', text: scrubbed.text, lang: s.language, redacted: scrubbed.redactions > 0 });

  // 1. Check multilingual switch first (emits real Twilio ConversationRelay language frame!)
  const nextLang = detectLanguageSwitch(raw);
  if (nextLang && nextLang !== s.language && Object.hasOwn(LANGUAGES, nextLang)) {
    s.language = nextLang;
    s.languageSwitches += 1;
    actions.push({
      type: 'language',
      ttsLanguage: nextLang,
      transcriptionLanguage: nextLang,
    });
  }

  // 2. Deterministic Red-Flag Clinical Safety Check (ALWAYS overrides routine flow!)
  const rf = detectRedFlag(raw);
  if (rf.triggered) {
    s.esiLevel = rf.esiLevel;
    s.redFlag = rf;
    s.intent = 'emergency_911';
    s.pendingAction = null;
    s.ended = true;
    const reply = getCopySafe(s.language).emergency(rf.label);
    s.handoffData = buildFhirHandoff(s);
    actions.push({ type: 'text', token: reply, last: true });
    actions.push({ type: 'end', handoffData: JSON.stringify(s.handoffData) });
    s.transcript.push({ role: 'agent', text: reply, lang: s.language, alert: true });
    return { reply, actions, session: s, redFlag: rf };
  }

  // 3. Intent routing (Rx Refill vs Pediatric Urgent Fever vs Language Switch)
  const lower = raw.toLowerCase();
  const copy = getCopySafe(s.language);
  let reply;
  if (/(?:^|[^\p{L}])(?:refill|lisinopril|albuterol|prescription|medication|renovar|receta|tái\s+cấp|đơn\s+thuốc)(?:$|[^\p{L}])/iu.test(lower)) {
    s.intent = 'rx_refill';
    s.pendingAction = 'rx_refill';
    s.esiLevel = Math.min(s.esiLevel, 4);
    reply = copy.askDob(patient.activeRx);
  } else if (/(?:^|[^\p{L}])(?:fever|38\.9|102|pediatric|child|sốt|nhi|fiebre|niño|appointment|schedule|lịch\s+khám)(?:$|[^\p{L}])/iu.test(lower)) {
    s.intent = 'urgent_pediatric';
    s.pendingAction = 'book_pediatric';
    s.esiLevel = 3;
    reply = copy.pediatricSlot;
  } else if (nextLang) {
    reply = copy.langSwitched;
  } else {
    reply = copy.fallback;
  }

  actions.push({ type: 'text', token: reply, last: true });
  s.transcript.push({ role: 'agent', text: reply, lang: s.language });
  return { reply, actions, session: s, redFlag: null };
}

export function handleDtmfDigit(session, rawDigit) {
  const s = session && typeof session === 'object' ? session : createCallSession();
  const patient = getPatientSafe(s.patientId);
  s.language = getLanguageSafe(s.language);
  const copy = getCopySafe(s.language);
  const digit = typeof rawDigit === 'string' ? rawDigit.trim() : '';
  const actions = [];

  if (s.dobVerified) {
    return { status: 'already_verified', reply: null, actions, session: s };
  }
  if (s.ended || s.dtmfLocked) {
    return { status: 'locked', reply: copy.dobLocked, actions, session: s };
  }
  if (!s.pendingAction) {
    return { status: 'no_pending_action', reply: null, actions, session: s };
  }
  if (digit === '*') {
    s.dtmfBuffer = '';
    return { status: 'cleared', reply: null, actions, session: s };
  }
  if (!/^[0-9]$/.test(digit)) {
    return { status: 'ignored', reply: null, actions, session: s };
  }

  s.dtmfBuffer += digit;
  if (s.dtmfBuffer.length < 8) {
    return { status: 'collecting', digitsCollected: s.dtmfBuffer.length, reply: null, actions, session: s };
  }

  const submitted = s.dtmfBuffer.slice(0, 8);
  s.dtmfBuffer = '';

  if (safeStringEqual(submitted, patient.dobDigits)) {
    s.dobVerified = true;
    const isPed = s.pendingAction === 'book_pediatric';
    s.pendingAction = null;
    s.completedAction = isPed
      ? { type: 'appointment_booked', slot: patient.appointments[0].label, ref: patient.appointments[0].slotId }
      : { type: 'rx_refill_authorized', rxNumber: patient.activeRx.rxNumber, medication: patient.activeRx.medication, pharmacy: patient.activeRx.pharmacy };
    const reply = isPed ? copy.bookedSlot : copy.dobVerified(patient.activeRx);
    s.handoffData = buildFhirHandoff(s);
    actions.push({ type: 'text', token: reply, last: true });
    s.transcript.push({ role: 'caller', text: '[DTMF 8-DIGIT DOB VERIFIED · MASKED]', lang: s.language, dtmfMasked: true });
    s.transcript.push({ role: 'agent', text: reply, lang: s.language });
    return { status: 'verified', reply, actions, session: s };
  }

  s.dtmfAttempts += 1;
  const remaining = Math.max(0, 3 - s.dtmfAttempts);
  if (remaining === 0) {
    s.dtmfLocked = true;
    s.pendingAction = null;
    s.ended = true;
    const reply = copy.dobLocked;
    s.handoffData = buildFhirHandoff(s);
    actions.push({ type: 'text', token: reply, last: true });
    actions.push({ type: 'end', handoffData: JSON.stringify(s.handoffData) });
    s.transcript.push({ role: 'agent', text: reply, lang: s.language, alert: true });
    return { status: 'locked', reply, actions, session: s };
  }

  const reply = copy.dobInvalid(remaining);
  actions.push({ type: 'text', token: reply, last: true });
  s.transcript.push({ role: 'agent', text: reply, lang: s.language });
  return { status: 'mismatch', attemptsRemaining: remaining, reply, actions, session: s };
}

export function handleInterrupt(session, rawUtteranceUntilInterrupt = '') {
  const s = session && typeof session === 'object' ? session : createCallSession();
  const patient = getPatientSafe(s.patientId);
  s.bargeInCount += 1;
  const scrubbed = redactPhi(String(rawUtteranceUntilInterrupt || ''), [patient.dobDigits]);
  s.redactionsTotal += scrubbed.redactions;
  const preview = scrubbed.text ? safeTruncatePreview(scrubbed.text, 56) : '';
  s.transcript.push({
    role: 'system',
    text: `Barge-in interrupt #${s.bargeInCount} — aborted active TTS stream (<5ms)${preview ? ` after "${preview}"` : ''}`,
    lang: getLanguageSafe(s.language),
  });
  return { aborted: true, bargeInCount: s.bargeInCount, redactions: scrubbed.redactions, session: s };
}

export function getGreetingCopy(lang = 'en-US') {
  return getCopySafe(lang).greeting;
}
