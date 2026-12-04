export const WATER_PARAMETERS = [
  {
    code: 'ARSENIC',
    category: 'toxic',
    name: { en: 'Arsenic (as As)', bn: 'আর্সেনিক (As)' },
    acceptableLimit: '0.01 mg/L',
    permissibleLimit: { en: 'No relaxation', bn: 'কোনো ছাড় নেই' },
    detectableBySenses: false,
    summary: {
      en: 'Naturally occurring toxic metalloid found in alluvial aquifers across several West Bengal districts. Colourless, odourless, and tasteless.',
      bn: 'পশ্চিমবঙ্গের বিভিন্ন জেলার পলিমাটির ভূগর্ভস্থ জলে প্রাকৃতিকভাবে পাওয়া যায় এমন একটি বিষাক্ত উপাদান। এটি বর্ণহীন, গন্ধহীন ও স্বাদহীন।',
    },
    healthNote: {
      en: 'Long-term exposure above BIS limits is linked to skin lesions, vascular disease, and increased cancer risk. Only laboratory testing or validated field screening can detect it.',
      bn: 'বিআইএস (BIS) সীমার বেশি মাত্রায় দীর্ঘমেয়াদী ব্যবহারে চর্মরোগ ও অন্যান্য গুরুতর স্বাস্থ্যঝুঁকি দেখা দিতে পারে। কেবল ল্যাবরেটরি পরীক্ষা বা বৈধ ফিল্ড স্ক্রিনিংয়ের মাধ্যমেই এটি শনাক্ত করা যায়।',
    },
  },
  {
    code: 'IRON',
    category: 'chemical',
    name: { en: 'Iron (as Fe)', bn: 'আয়রন / লৌহ (Fe)' },
    acceptableLimit: '0.3 mg/L (1.0 mg/L per BIS Amendment)',
    permissibleLimit: { en: 'No relaxation', bn: 'কোনো ছাড় নেই' },
    detectableBySenses: false,
    summary: {
      en: 'Commonly elevated in groundwater across West Bengal. May cause reddish-brown staining, metallic taste, and turbidity after exposure to air.',
      bn: 'পশ্চিমবঙ্গের ভূগর্ভস্থ জলে প্রায়ই বেশি মাত্রায় পাওয়া যায়। বাতাসের সংস্পর্শে এলে জল লালচে-বাদামী রঙের হতে পারে এবং ধাতব স্বাদ বা দাগ সৃষ্টি করতে পারে।',
    },
    healthNote: {
      en: 'Primarily affects aesthetic quality, plumbing, and acceptability of water, though high iron can co-occur with other groundwater contaminants that require lab testing.',
      bn: 'এটি মূলত জলের স্বাদ, রঙ ও ব্যবহারযোগ্যতাকে প্রভাবিত করে, তবে উচ্চ আয়রনের সাথে অন্যান্য ভূগর্ভস্থ দূষকও থাকতে পারে যার জন্য ল্যাব পরীক্ষা প্রয়োজন।',
    },
  },
  {
    code: 'FLUORIDE',
    category: 'chemical',
    name: { en: 'Fluoride (as F)', bn: 'ফ্লোরাইড (F)' },
    acceptableLimit: '1.0 mg/L',
    permissibleLimit: { en: '1.5 mg/L', bn: '1.5 mg/L' },
    detectableBySenses: false,
    summary: {
      en: 'Geogenic mineral found in elevated concentrations in parts of western West Bengal such as Bankura, Purulia, and Birbhum. Cannot be seen or tasted.',
      bn: 'বাঁকুড়া, পুরুলিয়া ও বীরভূমের মতো পশ্চিমবঙ্গের পশ্চিমাঞ্চলের কিছু অংশে ভূতাত্ত্বিক কারণে বেশি মাত্রায় পাওয়া যায়। এটি চোখে দেখা বা স্বাদে বোঝা যায় না।',
    },
    healthNote: {
      en: 'Excessive intake over time can cause dental fluorosis (mottled teeth) and skeletal fluorosis affecting bones and joints.',
      bn: 'দীর্ঘদিন অতিরিক্ত মাত্রায় গ্রহণের ফলে দাঁতের ফ্লোরোসিস এবং হাড় ও অস্থিসন্ধির (স্কেলিটাল ফ্লোরোসিস) ক্ষতি হতে পারে।',
    },
  },
  {
    code: 'NITRATE',
    category: 'chemical',
    name: { en: 'Nitrate (as NO3)', bn: 'নাইট্রেট (NO3)' },
    acceptableLimit: '45 mg/L',
    permissibleLimit: { en: 'No relaxation', bn: 'কোনো ছাড় নেই' },
    detectableBySenses: false,
    summary: {
      en: 'Enters groundwater from agricultural runoff, fertilizers, septic tanks, or poor sanitation near shallow wells. Colourless and tasteless.',
      bn: 'কৃষিজমির সার, সেপটিক ট্যাঙ্ক বা অগভীর নলকূপের আশেপাশের অপরিচ্ছন্নতা থেকে ভূগর্ভস্থ জলে মিশতে পারে। এটি বর্ণহীন ও স্বাদহীন।',
    },
    healthNote: {
      en: 'Elevated nitrate poses a specific risk to infants (methemoglobinemia / reduced oxygen transport in blood).',
      bn: 'অতিরিক্ত নাইট্রেট বিশেষত শিশুদের রক্তে অক্সিজেন পরিবহনের ক্ষমতা কমিয়ে দিতে পারে।',
    },
  },
  {
    code: 'PH',
    category: 'physical',
    name: { en: 'pH Value', bn: 'পিএইচ (pH) মাত্রা' },
    acceptableLimit: '6.5 – 8.5',
    permissibleLimit: { en: 'No relaxation', bn: 'কোনো ছাড় নেই' },
    detectableBySenses: false,
    summary: {
      en: 'Measures whether water is acidic (< 7) or alkaline (> 7). Affects pipe corrosion and the effectiveness of disinfection.',
      bn: 'জল অম্লীয় (< 7) না ক্ষারীয় (> 7) তা নির্দেশ করে। এটি পাইপের ক্ষয় এবং জীবাণুমুক্তকরণ প্রক্রিয়ার কার্যকারিতাকে প্রভাবিত করে।',
    },
    healthNote: {
      en: 'Water outside the 6.5–8.5 range can corrode metal pipes (leaching metals) or cause scale buildup and bitter taste.',
      bn: '6.5–8.5 সীমার বাইরের জল ধাতব পাইপ ক্ষয় করতে পারে অথবা জলে তিক্ত স্বাদ সৃষ্টি করতে পারে।',
    },
  },
  {
    code: 'TDS',
    category: 'physical',
    name: { en: 'Total Dissolved Solids (TDS)', bn: 'মোট দ্রবীভূত কঠিন পদার্থ (TDS)' },
    acceptableLimit: '500 mg/L',
    permissibleLimit: { en: '2000 mg/L', bn: '2000 mg/L' },
    detectableBySenses: false,
    summary: {
      en: 'Total concentration of dissolved inorganic salts and minerals in water. Often elevated in coastal blocks of South 24 Parganas and Purba Medinipur.',
      bn: 'জলে দ্রবীভূত অজৈব লবণ ও খনিজের মোট পরিমাণ। দক্ষিণ ২৪ পরগনা ও পূর্ব মেদিনীপুরের উপকূলীয় ব্লকগুলোতে প্রায়ই বেশি থাকে।',
    },
    healthNote: {
      en: 'High TDS affects palatability and gastrointestinal comfort, though low TDS alone does not rule out toxic trace elements like Arsenic.',
      bn: 'উচ্চ TDS জলের স্বাদ নষ্ট করে, তবে কম TDS মানেই আর্সেনিকের মতো বিষাক্ত উপাদান নেই—তা নয়।',
    },
  },
  {
    code: 'MICROBIOLOGICAL',
    category: 'microbiological',
    name: { en: 'Microbiological Testing (E. coli / Thermotolerant Coliform)', bn: 'অণুজীব পরীক্ষা (E. coli / কলিফর্ম)' },
    acceptableLimit: 'Not detectable in any 100 mL sample',
    permissibleLimit: { en: 'No relaxation', bn: 'কোনো ছাড় নেই' },
    detectableBySenses: false,
    summary: {
      en: 'Indicates whether water has been contaminated by faecal matter from humans or animals, especially after flooding or around damaged well platforms.',
      bn: 'মানুষ বা প্রাণীর মল দ্বারা জল দূষিত হয়েছে কি না তা নির্দেশ করে, বিশেষত বন্যা বা ক্ষতিগ্রস্ত নলকূপের চাতালের আশেপাশে।',
    },
    healthNote: {
      en: 'Contaminated water can cause acute diarrhoeal diseases, cholera, and typhoid. Clear-looking water can still contain harmful bacteria.',
      bn: 'জীবাণুযুক্ত জলের কারণে ডায়রিয়া, কলেরা ও টাইফয়েডের মতো রোগ হতে পারে। পরিষ্কার দেখতে জলেও ক্ষতিকর জীবাণু থাকতে পারে।',
    },
  },
];
