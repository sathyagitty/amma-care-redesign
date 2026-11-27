/* Single source of truth for the patient summary used by: emergency QR, doctor share, EMT view.
   In production this would come from the backend and the QR would carry a short-lived signed link. */
const PATIENT = {
  name: 'Kamala S.', age: 64, sex: 'Female', blood: 'B+',
  allergies: ['Sulfa drugs (sulfonamides)'],
  conditions: ['Type 2 diabetes', 'High blood pressure'],
  meds: [
    { name: 'Metformin 1000 mg', when: 'After dinner', why: 'Diabetes', last: 'Yesterday 8:41 PM' },
    { name: 'Amlodipine 5 mg', when: 'After lunch', why: 'Blood pressure', last: 'Today 1:01 PM' },
    { name: 'Atorvastatin 10 mg', when: 'At night', why: 'Cholesterol', last: 'Yesterday 9:30 PM' },
    { name: 'Vitamin D3', when: 'After breakfast', why: 'Supplement', last: 'Today 8:12 AM' },
  ],
  vitals: { bp: '134/82', pulse: 76, at: 'Today 8:05 AM' },
  labs: [
    { name: 'HbA1c', value: '7.4%', date: '26 Nov', trend: 'down from 7.9%' },
    { name: 'LDL', value: '128 mg/dL', date: '26 Nov', trend: 'up from 116' },
    { name: 'Creatinine', value: '1.0 mg/dL', date: '26 Nov', trend: 'steady' },
  ],
  doctors: [
    { name: 'Dr. Meera Rao', role: 'Endocrinologist (main)', phone: '+91 98450 11223' },
    { name: 'Dr. S. Iyer', role: 'Cardiologist', phone: '+91 98450 44556' },
  ],
  contacts: [
    { name: 'Priya', rel: 'Daughter', phone: '+91 98765 43210' },
    { name: 'Arjun', rel: 'Son', phone: '+91 98765 01234' },
  ],
  language: 'Tamil, some English',
};

const SUMMARY_URL = 'https://sathyagitty.github.io/amma-care-redesign/screens/24-emergency-summary.html';

/* Offline-readable text: any phone camera shows this even with no internet. URL gives the full page. */
function emergencyQRText(p = PATIENT) {
  // Kept short so the code stays large and easy to scan; the link has everything else.
  return [
    'MEDICAL ID: ' + p.name + ' ' + p.age + p.sex[0] + ' ' + p.blood,
    'ALLERGY: SULFA DRUGS',
    'DX: T2 diabetes, high blood pressure',
    'RX: ' + p.meds.slice(0, 3).map(m => m.name.replace(' mg', 'mg')).join(', '),
    'CALL: ' + p.contacts[0].name + ' ' + p.contacts[0].phone,
    SUMMARY_URL,
  ].join('\n');
}

function doctorShareText(p = PATIENT) {
  return [
    'Patient summary - ' + p.name + ', ' + p.age + ' ' + p.sex,
    'Allergies: ' + p.allergies.join(', '),
    'Conditions: ' + p.conditions.join(', '),
    'Current medicines:',
    ...p.meds.map(m => '- ' + m.name + ', ' + m.when.toLowerCase() + ' (' + m.why + ')'),
    'Latest labs (' + p.labs[0].date + '): ' + p.labs.map(l => l.name + ' ' + l.value).join(', '),
    'Home BP: ' + p.vitals.bp,
    'Main doctor: ' + p.doctors[0].name + ', ' + p.doctors[0].phone,
    'Full summary: ' + SUMMARY_URL + '?for=doctor',
  ].join('\n');
}

/* Renders a QR code as inline SVG into el (needs ../vendor/qrcode.js). */
function renderQR(el, text, size = 200, ecl = 'L') {
  const qr = qrcode(0, ecl);
  qr.addData(unescape(encodeURIComponent(text)), 'Byte'); // UTF-8 safe
  qr.make();
  const n = qr.getModuleCount(), q = 4, cell = size / (n + q * 2);
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
    if (qr.isDark(r, c)) d += `M${(c + q) * cell},${(r + q) * cell}h${cell}v${cell}h-${cell}z`;
  el.innerHTML = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="QR code with medical details" style="display:block;stroke:none">
    <rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#111215"/></svg>`;
}
