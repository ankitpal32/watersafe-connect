import enErrors from '../locales/en/errors.json' with { type: 'json' };
import enHelp from '../locales/en/help.json' with { type: 'json' };
import enOffline from '../locales/en/offline.json' with { type: 'json' };
import bnErrors from '../locales/bn/errors.json' with { type: 'json' };
import bnHelp from '../locales/bn/help.json' with { type: 'json' };
import bnOffline from '../locales/bn/offline.json' with { type: 'json' };

export const translations = {
  en: {
    brand: {
      name: 'WaterSafe Connect',
      tagline: 'Verified drinking-water information and source traceability for communities.',
    },
    nav: {
      home: 'Home',
      sources: 'Explore Sources',
      map: 'Water Map',
      learn: 'Understand Results',
      laboratories: 'Laboratories',
      about: 'About',
      exploreCta: 'Explore',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      badge: 'Public Environmental Information Platform • West Bengal',
      title: 'Know Your Water. Understand the Evidence.',
      description:
        'Explore documented drinking-water quality information, understand laboratory results and discover the information available about water sources across West Bengal.',
      primaryBtn: 'Explore Water Sources',
      secondaryBtn: 'Understand Water Quality',
    },
    search: {
      heading: 'Search Documented Water Sources',
      sourceLabel: 'Water source ID or keyword',
      sourcePlaceholder: 'e.g., WSC-WB-NAD-001 or school tube well',
      districtLabel: 'District',
      allDistricts: 'All Districts (West Bengal)',
      locationLabel: 'Village or locality',
      locationPlaceholder: 'e.g., Krishnanagar, Block II',
      submitBtn: 'Find Water Information',
      resetBtn: 'Reset Filters',
    },
    home: {
      noticeTitle: 'Important Scientific Notice',
      noticeText:
        'WaterSafe Connect is a public-information platform, not a water-testing device or safety certification authority. It never labels an untested source as safe or treats outdated results as current proof.',
      howItWorksTitle: 'How WaterSafe Works',
      howItWorksSubtitle:
        'A transparent three-step approach to reviewing documented water-quality records without guesswork.',
      steps: [
        {
          number: '01',
          title: 'Find a documented water source',
          description:
            'Search by district, village, locality, or source identifier to see whether public records exist for a drinking-water point.',
        },
        {
          number: '02',
          title: 'Explore available testing records',
          description:
            'Review sample collection dates, measurement units, testing laboratories, and original report references.',
        },
        {
          number: '03',
          title: 'Understand the results and their limitations',
          description:
            'Compare reported values against BIS IS 10500:2012 limits while checking whether records are recent, historical, or incomplete.',
        },
      ],
      exploreTitle: 'What You Can Explore',
      exploreSubtitle:
        'Core public-information modules built around source traceability and scientific clarity.',
      features: [
        {
          title: 'Water Source Information',
          description:
            'View administrative location, source type, operational status, and clear separation from hydrogeological monitoring stations.',
          linkLabel: 'Browse Sources',
          to: '/sources',
        },
        {
          title: 'Laboratory Testing History',
          description:
            'Inspect chronological test records with exact sample collection dates to account for seasonal groundwater variation.',
          linkLabel: 'View Source Layout',
          to: '/sources',
        },
        {
          title: 'Understand Water Quality',
          description:
            'Learn what Arsenic, Iron, Fluoride, Nitrate, pH, TDS, and microbiological tests mean under BIS IS 10500:2012.',
          linkLabel: 'Read Standards Guide',
          to: '/learn',
        },
        {
          title: 'Find Testing Laboratories',
          description:
            'Locate reference information for public and accredited water-testing laboratories across West Bengal.',
          linkLabel: 'Open Lab Directory',
          to: '/laboratories',
        },
      ],
      dataSourcesTitle: 'Our Data Sources',
      dataSourcesSubtitle:
        'WaterSafe Connect is designed to organize and reference publicly available scientific and government drinking-water information. Listing a reference framework does not imply an official partnership or live API connection.',
      dataSourcesList: [
        {
          abbr: 'CGWB',
          name: 'Central Ground Water Board',
          note: 'Hydrogeological monitoring station records (kept strictly separate from public drinking-water taps).',
        },
        {
          abbr: 'WB PHED',
          name: 'West Bengal Public Health Engineering Department',
          note: 'Public drinking-water supply and district/sub-divisional laboratory reference context.',
        },
        {
          abbr: 'JJM',
          name: 'Jal Jeevan Mission',
          note: 'Public rural water-supply documentation and functional household/community source context.',
        },
        {
          abbr: 'BIS',
          name: 'Bureau of Indian Standards (IS 10500:2012)',
          note: 'National Indian drinking-water quality specification used for acceptable and permissible limit comparisons.',
        },
        {
          abbr: 'WHO',
          name: 'World Health Organization',
          note: 'International drinking-water quality guidelines referenced for health-risk explanations.',
        },
        {
          abbr: 'NWDP / India-WRIS',
          name: 'National Water Data Portal',
          note: 'Publicly accessible hydrological and water-resource reference datasets.',
        },
      ],
      transparencyTitle: 'Data Transparency & Scientific Integrity',
      transparencySubtitle:
        'Every record on this platform is structured around provenance, explicit uncertainty, and honest limitations.',
      transparencyItems: [
        {
          title: 'Original Source References',
          description: 'Every dataset and report displays its issuing agency, portal, or laboratory origin.',
        },
        {
          title: 'Laboratory Report Provenance',
          description: 'Distinguishes official records, verified lab documents, field screening kits, and community observations.',
        },
        {
          title: 'Sample Collection Dates',
          description: 'Preserves the exact date water was collected—never obscured by upload or publication dates.',
        },
        {
          title: 'Verification Status',
          description: 'Separates human-verified laboratory documents from pending or unverified community submissions.',
        },
        {
          title: 'Historical Records',
          description: 'Preserves older tests for trend awareness while clearly flagging outdated results.',
        },
        {
          title: 'Limitations of Test Results',
          description: 'Clearly states that a past passing result does not certify current water safety.',
        },
      ],
      ctaTitle: 'Explore Documented Water-Quality Information',
      ctaDescription:
        'Review BIS IS 10500:2012 parameter explanations, inspect the source discovery interface, or learn how WaterSafe Connect enforces scientific reliability.',
      ctaPrimary: 'Explore Sources',
      ctaSecondary: 'Learn About Results',
    },
    sourcesPage: {
      title: 'Explore Drinking-Water Sources',
      subtitle:
        'Search documented public drinking-water sources across West Bengal. Public drinking-water points are always kept separate from CGWB aquifer monitoring stations.',
      emptyTitle: 'Verified source records have not yet been connected',
      emptyDescription:
        'No live database or verified drinking-water source dataset is connected in this frontend foundation stage. Fake or placeholder water-quality records are intentionally omitted.',
      supportedSourcesHeading: 'Data sources planned for integration:',
      supportedSources: [
        'Publicly documented West Bengal PHED & Jal Jeevan Mission source records',
        'Verified laboratory test reports (PDF/document-backed) with original sample dates',
        'CGWB hydrogeological monitoring stations (displayed on a separate layer)',
      ],
      activeFiltersLabel: 'Submitted search criteria:',
    },
    sourceDetailPage: {
      breadcrumb: 'Back to Explore Sources',
      title: 'Water Source Record',
      notFoundTitle: 'Source record not found',
      notFoundDescription:
        'No verified source record matches this identifier because the backend database is not connected yet. WaterSafe Connect never generates example measurements for missing sources.',
      sections: {
        sourceId: 'Source ID',
        sourceType: 'Source Type',
        location: 'Administrative Location',
        coordinates: 'Coordinates',
        latestTest: 'Latest Test Record',
        testingHistory: 'Testing History',
        labInfo: 'Laboratory Information',
        originalReports: 'Original Reports & Provenance',
        verificationStatus: 'Verification Status',
      },
      reservedLabel: 'Reserved section — awaiting verified record',
    },
    learnPage: {
      title: 'Understand Water-Quality Results',
      subtitle:
        'A plain-language scientific guide to key drinking-water parameters referenced in BIS IS 10500:2012.',
      sensoryWarningTitle: 'Why Appearance, Smell, and Taste Are Not Enough',
      sensoryWarningText:
        'Clear, odourless, and pleasant-tasting water can still contain dangerous concentrations of Arsenic, Fluoride, Nitrate, or disease-causing bacteria. Conversely, harmless minerals can affect taste or colour. Only accredited laboratory testing—or validated field screening where appropriate—can measure chemical and microbiological parameters.',
      acceptableLabel: 'BIS Acceptable Limit',
      permissibleLabel: 'Permissible Limit (no alternate source)',
      healthNoteLabel: 'Health & Practical Context',
    },
    labsPage: {
      title: 'Water-Testing Laboratory Directory',
      subtitle:
        'Reference directory for public PHED and NABL-accredited water-testing laboratories serving districts in West Bengal.',
      emptyTitle: 'Verified laboratory directory has not yet been imported',
      emptyDescription:
        'To protect accuracy, WaterSafe Connect does not display invented laboratory addresses, phone numbers, or testing schedules. Verified PHED and NABL-accredited facility records will appear here once imported.',
      guidanceTitle: 'What information will be included:',
      guidanceItems: [
        'Laboratory name and accreditation type (PHED State/District/Sub-divisional or NABL)',
        'District and verified physical address',
        'Publicly listed contact details and parameters tested',
      ],
    },
    aboutPage: {
      title: 'About WaterSafe Connect',
      subtitle:
        'A transparent, bilingual public-information initiative for drinking-water quality literacy and source traceability in West Bengal.',
      missionTitle: 'Our Mission',
      missionText:
        'WaterSafe Connect helps residents, schools, community organisations, researchers, and local administrators locate documented drinking-water quality records and understand what laboratory parameters mean under Indian Standards (BIS IS 10500:2012).',
      limitationsTitle: 'What We Never Claim',
      limitationsList: [
        'We do not test water or predict Arsenic or bacterial levels from photographs, colour, smell, or taste.',
        'We never label an untested water source as "safe".',
        'We never treat an outdated passing test as proof of current safety.',
        'We do not claim official government endorsement or invent live government APIs.',
      ],
      usersTitle: 'Intended Users',
      usersList: [
        'Rural households and public tube-well users',
        'Village residents, schools, and community organisations',
        'Water-testing laboratories and environmental researchers',
        'Local administrators and data verifiers',
      ],
      commitmentTitle: 'Commitment to Verified Information',
      commitmentText:
        'Every record on the platform is designed to preserve original sample collection dates, exact measurement units, laboratory references, and an auditable verification trail.',
    },
    notFoundPage: {
      code: '404',
      title: 'Page Not Found',
      description: 'The page or water-source route you requested does not exist or may have moved.',
      backHome: 'Return to Homepage',
      exploreSources: 'Explore Water Sources',
    },
    footer: {
      navigationHeading: 'Platform Navigation',
      reliabilityHeading: 'Data Reliability & Scientific Disclaimer',
      reliabilityText:
        'This platform displays documented public-information records only. It is not a water-quality detection tool and does not certify water safety. Always verify current water quality through an accredited laboratory.',
      referencesHeading: 'Public Scientific & Data References',
      referencesNote:
        'Referenced standards and frameworks (BIS IS 10500, WHO, CGWB, WB PHED, Jal Jeevan Mission, National Water Data Portal) are cited for public educational context and do not imply official partnership.',
      copyright: '© 2026 WaterSafe Connect. Public-interest environmental information foundation.',
      reportMapIssue: 'Report map issue on OpenStreetMap',
    },
    qrPublic: {
      badge: 'Public Water-Source Information Page',
      safetyNoticeTitle: 'Important Water-Quality Information',
      safetyNoticeText:
        'WaterSafe Connect provides access to documented water-quality information. A QR code or registered source record does not certify that the water is currently safe to drink.',
      noApprovedTests: 'No approved laboratory testing records are currently available.',
      noApprovedTestsNote:
        'The absence of an approved laboratory record does not establish whether this source has or has not passed testing.',
      latestTestHeading: 'Latest Available Laboratory Testing Information',
      parametersHeading: 'Parameter-Wise Water-Quality Results',
      historyHeading: 'Chronological Testing History',
      labHeading: 'Verified Laboratory Information',
      sourceHistoryHeading: 'Source Administrative Record',
      inactiveTitle: 'Inactive QR Code',
      notFoundTitle: 'Public Source Code Not Found',
      notFoundText: 'This QR identifier does not match an active public WaterSafe Connect record.',
      labelScanHeading: 'SCAN TO VIEW WATER SOURCE INFORMATION',
      labelScanSub: 'Explore documented testing records and available source information.',
      labelDisclaimer:
        'WaterSafe Connect is an independent information platform. QR identification does not certify water safety.',
    },
    community: {
      reportTitle: 'Report a Water-Source Observation',
      reportSubtitle:
        'Submit a physical, informational, or sensory observation about a public drinking-water source for moderation review. Community observations are not laboratory results or official government complaints.',
      testingTitle: 'Water-Testing Assistance & Official WQMIS Pathway',
      testingSubtitle:
        'Find verified testing laboratories, follow the official Jal Jeevan Mission WQMIS testing pathway, or ask WaterSafe Connect for guidance.',
      openWqmisBtn: 'Open Official WQMIS',
      trackTitle: 'Track Your WaterSafe Submission',
      trackSubtitle:
        'Check the WaterSafe status of your community observation or testing enquiry using your case reference and private tracking token.',
      guidelinesTitle: 'Community Reporting & Privacy Guidelines',
    },
    offline: enOffline,
    errors: enErrors,
    help: enHelp,
    mapPreview: {
      title: 'Pilot Map Viewport: Nadia, West Bengal',
      description:
        'Explore the interactive OpenStreetMap foundation. Source-level markers and laboratory records will appear only after official or document-backed verification.',
      openMapBtn: 'Open Water Map',
    },
    map: {
      pageTitle: 'Interactive Water Quality Map',
      pageSubtitle:
        'Explore geographical layers for public drinking-water sources, CGWB groundwater monitoring stations, and water-testing laboratories.',
      mapRegionLabel: 'Interactive map of West Bengal centred on Nadia district pilot region',
      pilotFocusLabel: 'Pilot research focus: Nadia, West Bengal.',
      locationDisclaimer:
        'Geographical location alone does not establish drinking-water safety. Water quality must be assessed using appropriate testing.',
      noConnectedRecordsBanner:
        'No verified geographical records are currently connected to this layer.',
      loadingMap: 'Loading interactive map…',
      tileErrorTitle: 'Map tiles could not be loaded',
      tileErrorDescription:
        'OpenStreetMap tiles may be temporarily unavailable or blocked by your network.',
      retryTiles: 'Retry',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetView: 'Reset to initial Nadia view',
      osmUptimeNote: 'Base map powered by OpenStreetMap (public tile service; no production uptime guarantee).',
      reportMapIssue: 'Report map issue',
      legendTitle: 'Map Legend',
      layerSwitcherTitle: 'Map Layers & Data Origin',
      toggleLayer: 'Toggle layer visibility',
      dataConnected: 'Connected',
      dataNotConnected: 'Data not connected',
      featureCount: 'Records',
      filtersTitle: 'Filter Map Records',
      categoryLabel: 'Source category',
      allCategories: 'All categories',
      categories: {
        publicTubeWell: 'Public Tube Well',
        pipedStandpost: 'Piped Standpost',
        treatmentPlant: 'Water Treatment Plant',
        schoolTap: 'School / AWC Tap',
      },
      verificationLabel: 'Verification status',
      allStatuses: 'All statuses',
      statuses: {
        verified: 'Verified Document',
        officialRecord: 'Official Record',
        pending: 'Pending Verification',
      },
      infoPanelTitle: 'Selected Record',
      infoPanelEmpty: 'Select any mapped marker to inspect its metadata, coordinates, and provenance.',
      closeInfoPanel: 'Close details panel',
      noTestRecorded: 'No laboratory test recorded',
      viewSourceDetails: 'View full source record',
      stationIdLabel: 'Station ID',
      agencyLabel: 'Agency',
      dataOriginLabel: 'Original Data Source',
      labNameLabel: 'Laboratory Name',
      labAddressLabel: 'Documented Address',
      cgwbPopupNote: 'CGWB groundwater monitoring station (not a public drinking-water tap)',
      viewModeMap: 'Map & Discovery View',
      viewModeList: 'List View',
      layers: {
        publicSources: {
          label: 'Public drinking-water sources',
          origin: 'Target: WB PHED / Verified public records',
        },
        monitoringStations: {
          label: 'CGWB monitoring stations',
          origin: 'Target: CGWB observation wells (separate layer)',
        },
        laboratories: {
          label: 'Water-testing laboratories',
          origin: 'Target: Verified PHED / NABL lab coordinates',
        },
        boundaries: {
          label: 'Administrative boundaries',
          origin: 'Target: Sourced GeoJSON FeatureCollection',
        },
      },
    },
  },
  bn: {
    brand: {
      name: 'WaterSafe Connect',
      tagline: 'সম্প্রদায়ের জন্য যাচাইকৃত পানীয় জলের তথ্য ও উৎসের সন্ধানযোগ্যতা।',
    },
    nav: {
      home: 'হোম',
      sources: 'উৎস খুঁজুন',
      map: 'জলের মানচিত্র',
      learn: 'ফলাফল বুঝুন',
      laboratories: 'ল্যাবরেটরি',
      about: 'পরিচিতি',
      exploreCta: 'অনুসন্ধান',
      openMenu: 'নেভিগেশন মেনু খুলুন',
      closeMenu: 'নেভিগেশন মেনু বন্ধ করুন',
    },
    hero: {
      badge: 'জনস্বাস্থ্য ও পরিবেশ তথ্য প্ল্যাটফর্ম • পশ্চিমবঙ্গ',
      title: 'আপনার জল জানুন। তথ্যপ্রমাণ বুঝুন।',
      description:
        'পশ্চিমবঙ্গের নথিভুক্ত পানীয় জলের গুণমান সংক্রান্ত তথ্য অনুসন্ধান করুন, ল্যাবরেটরি পরীক্ষার ফলাফল বুঝুন এবং জলের উৎস সম্পর্কে প্রাপ্ত তথ্য জানুন।',
      primaryBtn: 'জলের উৎস খুঁজুন',
      secondaryBtn: 'জলের গুণমান বুঝুন',
    },
    search: {
      heading: 'নথিভুক্ত জলের উৎস অনুসন্ধান করুন',
      sourceLabel: 'জলের উৎসের আইডি বা কীওয়ার্ড',
      sourcePlaceholder: 'যেমন: WSC-WB-NAD-001 বা স্কুলের নলকূপ',
      districtLabel: 'জেলা',
      allDistricts: 'সকল জেলা (পশ্চিমবঙ্গ)',
      locationLabel: 'গ্রাম বা এলাকা',
      locationPlaceholder: 'যেমন: কৃষ্ণনগর, ব্লক ২',
      submitBtn: 'জলের তথ্য খুঁজুন',
      resetBtn: 'ফিল্টার রিসেট করুন',
    },
    home: {
      noticeTitle: 'গুরুত্বপূর্ণ বৈজ্ঞানিক সতর্কবার্তা',
      noticeText:
        'WaterSafe Connect একটি জনতথ্য প্ল্যাটফর্ম, এটি জল পরীক্ষার যন্ত্র বা নিরাপত্তা সনদ প্রদানকারী সংস্থা নয়। পরীক্ষাবিহীন কোনো উৎসকে কখনোই নিরাপদ বলা হয় না এবং পুরনো ফলাফলকে বর্তমান নিরাপত্তার প্রমাণ হিসেবে ধরা হয় না।',
      howItWorksTitle: 'WaterSafe কীভাবে কাজ করে',
      howItWorksSubtitle:
        'অনুমানের পরিবর্তে নথিভুক্ত জলের গুণমান যাচাইয়ের একটি স্বচ্ছ তিন-ধাপের পদ্ধতি।',
      steps: [
        {
          number: '০১',
          title: 'নথিভুক্ত জলের উৎস খুঁজুন',
          description:
            'কোনো পানীয় জলের উৎসের সরকারি বা ল্যাব রেকর্ড আছে কি না তা দেখতে জেলা, গ্রাম, এলাকা বা উৎস আইডি দিয়ে খুঁজুন।',
        },
        {
          number: '০২',
          title: 'উপলব্ধ পরীক্ষার রেকর্ড দেখুন',
          description:
            'নমুনা সংগ্রহের তারিখ, পরিমাপের একক, পরীক্ষাকারী ল্যাবরেটরি এবং মূল রিপোর্টের তথ্যসূত্র পর্যালোচনা করুন।',
        },
        {
          number: '০৩',
          title: 'ফলাফল ও সীমাবদ্ধতা বুঝুন',
          description:
            'BIS IS 10500:2012 মানদণ্ডের সাথে ফলাফল তুলনা করুন এবং তথ্যটি সাম্প্রতিক না পুরনো তা যাচাই করুন।',
        },
      ],
      exploreTitle: 'আপনি যা যা দেখতে পারবেন',
      exploreSubtitle:
        'উৎসের সন্ধানযোগ্যতা এবং বৈজ্ঞানিক স্বচ্ছতার ওপর ভিত্তি করে তৈরি মূল তথ্য মডিউলসমূহ।',
      features: [
        {
          title: 'জলের উৎসের তথ্য',
          description:
            'প্রশাসনিক অবস্থান, উৎসের ধরন, কার্যকারিতা এবং ভূগর্ভস্থ পর্যবেক্ষণ কেন্দ্র থেকে স্পষ্ট পৃথকীকরণ দেখুন।',
          linkLabel: 'উৎস দেখুন',
          to: '/sources',
        },
        {
          title: 'ল্যাবরেটরি পরীক্ষার ইতিহাস',
          description:
            'ঋতুভেদে ভূগর্ভস্থ জলের পরিবর্তন বুঝতে নমুনা সংগ্রহের সঠিক তারিখসহ ধারাবাহিক পরীক্ষার রেকর্ড দেখুন।',
          linkLabel: 'উৎস কাঠামো দেখুন',
          to: '/sources',
        },
        {
          title: 'জলের গুণমান বুঝুন',
          description:
            'BIS IS 10500:2012 অনুযায়ী আর্সেনিক, আয়রন, ফ্লোরাইড, নাইট্রেট, pH, TDS এবং জীবাণু পরীক্ষার অর্থ জানুন।',
          linkLabel: 'মানদণ্ড নির্দেশিকা পড়ুন',
          to: '/learn',
        },
        {
          title: 'পরীক্ষাকারী ল্যাবরেটরি খুঁজুন',
          description:
            'পশ্চিমবঙ্গের সরকারি ও স্বীকৃত জল-পরীক্ষা ল্যাবরেটরির তথ্যসূত্র খুঁজুন।',
          linkLabel: 'ল্যাব ডিরেক্টরি খুলুন',
          to: '/laboratories',
        },
      ],
      dataSourcesTitle: 'আমাদের তথ্যের উৎসসমূহ',
      dataSourcesSubtitle:
        'WaterSafe Connect জনসাধারণের জন্য উন্মুক্ত বৈজ্ঞানিক ও সরকারি পানীয় জলের তথ্য সুসংগঠিত করার জন্য নির্মিত। কোনো তথ্যসূত্র উল্লেখ করার অর্থ আনুষ্ঠানিক অংশীদারিত্ব বা সরাসরি API সংযোগ নয়।',
      dataSourcesList: [
        {
          abbr: 'CGWB',
          name: 'কেন্দ্রীয় ভূগর্ভস্থ জল পর্ষদ (CGWB)',
          note: 'ভূগর্ভস্থ জলস্তর পর্যবেক্ষণ কেন্দ্রের তথ্য (সাধারণ পানীয় জলের নলকূপ থেকে সম্পূর্ণ আলাদা রাখা হয়)।',
        },
        {
          abbr: 'WB PHED',
          name: 'পশ্চিমবঙ্গ জনস্বাস্থ্য কারিগরি দপ্তর (PHED)',
          note: 'জনস্বাস্থ্য পানীয় জল সরবরাহ এবং জেলা ও মহকুমা স্তরের ল্যাবরেটরি তথ্যসূত্র।',
        },
        {
          abbr: 'JJM',
          name: 'জল জীবন মিশন',
          note: 'গ্রামীণ পানীয় জল সরবরাহ ও উৎসের নথিভুক্ত তথ্য।',
        },
        {
          abbr: 'BIS',
          name: 'ভারতীয় মানক ব্যুরো (IS 10500:2012)',
          note: 'পানীয় জলের গ্রহণযোগ্য ও অনুমোদিত সীমা তুলনার জাতীয় ভারতীয় মানদণ্ড।',
        },
        {
          abbr: 'WHO',
          name: 'বিশ্ব স্বাস্থ্য সংস্থা',
          note: 'স্বাস্থ্যঝুঁকি ব্যাখ্যার জন্য আন্তর্জাতিক পানীয় জল নির্দেশিকা।',
        },
        {
          abbr: 'NWDP / India-WRIS',
          name: 'ন্যাশনাল ওয়াটার ডেটা পোর্টাল',
          note: 'জনসাধারণের জন্য উন্মুক্ত জলসম্পদ বিষয়ক তথ্যভাণ্ডার।',
        },
      ],
      transparencyTitle: 'তথ্যের স্বচ্ছতা ও বৈজ্ঞানিক নির্ভরযোগ্যতা',
      transparencySubtitle:
        'এই প্ল্যাটফর্মের প্রতিটি তথ্য মূল উৎস, সুস্পষ্ট অনিশ্চয়তা এবং সীমাবদ্ধতার উল্লেখসহ সাজানো।',
      transparencyItems: [
        {
          title: 'মূল উৎসের তথ্যসূত্র',
          description: 'প্রতিটি তথ্য ও রিপোর্টে প্রকাশকারী সংস্থা বা ল্যাবরেটরির নাম প্রদর্শিত হয়।',
        },
        {
          title: 'রিপোর্টের নির্ভরযোগ্যতা',
          description: 'সরকারি রেকর্ড, যাচাইকৃত ল্যাব নথি, ফিল্ড স্ক্রিনিং ও স্থানীয় পর্যবেক্ষণকে আলাদাভাবে চিহ্নিত করা হয়।',
        },
        {
          title: 'নমুনা সংগ্রহের তারিখ',
          description: 'আপলোডের তারিখের আড়ালে নমুনা সংগ্রহের আসল তারিখ কখনোই গোপন করা হয় না।',
        },
        {
          title: 'যাচাইকরণ অবস্থা',
          description: 'মানব-যাচাইকৃত ল্যাব নথি এবং অপেক্ষমাণ বা অযাচাইকৃত তথ্যের মধ্যে স্পষ্ট পার্থক্য থাকে।',
        },
        {
          title: 'পুরনো ও ঐতিহাসিক রেকর্ড',
          description: 'পূর্ববর্তী প্রবণতা বোঝার জন্য পুরনো রেকর্ড রাখা হয় এবং মেয়াদোত্তীর্ণ ফলাফল স্পষ্টভাবে চিহ্নিত করা হয়।',
        },
        {
          title: 'পরীক্ষার ফলাফলের সীমাবদ্ধতা',
          description: 'অতীতের ভালো ফলাফল বর্তমান সময়ের জল নিরাপদ হওয়ার প্রমাণ নয়—তা স্পষ্টভাবে জানানো হয়।',
        },
      ],
      ctaTitle: 'নথিভুক্ত জলের গুণমানের তথ্য দেখুন',
      ctaDescription:
        'BIS IS 10500:2012 মানদণ্ডের ব্যাখ্যা পড়ুন, উৎস অনুসন্ধান ব্যবস্থা দেখুন অথবা আমাদের তথ্য নির্ভরযোগ্যতা নীতি জানুন।',
      ctaPrimary: 'উৎস খুঁজুন',
      ctaSecondary: 'ফলাফল বুঝুন',
    },
    sourcesPage: {
      title: 'পানীয় জলের উৎস অনুসন্ধান',
      subtitle:
        'পশ্চিমবঙ্গের নথিভুক্ত পানীয় জলের উৎস খুঁজুন। জনসাধারণের পানীয় জলের উৎস এবং CGWB পর্যবেক্ষণ কেন্দ্র সর্বদা আলাদা রাখা হয়।',
      emptyTitle: 'যাচাইকৃত উৎসের তথ্য এখনো সংযুক্ত করা হয়নি',
      emptyDescription:
        'এই প্রাথমিক ফ্রন্টএন্ড ধাপে কোনো লাইভ ডেটাবেস বা যাচাইকৃত উৎসের তথ্য সংযুক্ত নেই। কোনো কাল্পনিক বা ভুয়া জল-পরীক্ষার তথ্য ইচ্ছাকৃতভাবেই দেখানো হয়নি।',
      supportedSourcesHeading: 'যে তথ্যসূত্রগুলো সংযুক্ত করার পরিকল্পনা রয়েছে:',
      supportedSources: [
        'নথিভুক্ত পশ্চিমবঙ্গ PHED ও জল জীবন মিশনের উৎসের তথ্য',
        'নমুনা সংগ্রহের তারিখসহ যাচাইকৃত ল্যাবরেটরি রিপোর্ট (PDF/নথি)',
        'CGWB ভূগর্ভস্থ পর্যবেক্ষণ কেন্দ্র (পৃথক মানচিত্র স্তরে প্রদর্শিত)',
      ],
      activeFiltersLabel: 'প্রদত্ত অনুসন্ধান শর্ত:',
    },
    sourceDetailPage: {
      breadcrumb: 'উৎস অনুসন্ধানে ফিরে যান',
      title: 'জলের উৎসের বিবরণ',
      notFoundTitle: 'উৎসের রেকর্ড পাওয়া যায়নি',
      notFoundDescription:
        'ব্যাকএন্ড ডেটাবেস এখনো সংযুক্ত না থাকায় এই আইডির বিপরীতে কোনো যাচাইকৃত রেকর্ড পাওয়া যায়নি। WaterSafe Connect কখনোই কাল্পনিক তথ্য তৈরি করে না।',
      sections: {
        sourceId: 'উৎস আইডি',
        sourceType: 'উৎসের ধরন',
        location: 'প্রশাসনিক অবস্থান',
        coordinates: 'ভৌগোলিক স্থানাঙ্ক',
        latestTest: 'সর্বশেষ পরীক্ষার রেকর্ড',
        testingHistory: 'পরীক্ষার ইতিহাস',
        labInfo: 'ল্যাবরেটরির তথ্য',
        originalReports: 'মূল রিপোর্ট ও তথ্যসূত্র',
        verificationStatus: 'যাচাইকরণ অবস্থা',
      },
      reservedLabel: 'সংরক্ষিত অংশ — যাচাইকৃত রেকর্ডের অপেক্ষায়',
    },
    learnPage: {
      title: 'জলের গুণমানের ফলাফল বুঝুন',
      subtitle:
        'BIS IS 10500:2012 মানদণ্ডে উল্লিখিত পানীয় জলের প্রধান উপাদানসমূহের সহজ বৈজ্ঞানিক ব্যাখ্যা।',
      sensoryWarningTitle: 'কেন শুধু রঙ, গন্ধ বা স্বাদ যথেষ্ট নয়',
      sensoryWarningText:
        'স্বচ্ছ, গন্ধহীন ও সুস্বাদু জলেও বিপজ্জনক মাত্রায় আর্সেনিক, ফ্লোরাইড, নাইট্রেট বা ক্ষতিকর জীবাণু থাকতে পারে। কেবল স্বীকৃত ল্যাবরেটরি পরীক্ষা বা বৈধ ফিল্ড স্ক্রিনিংয়ের মাধ্যমেই রাসায়নিক ও জীবাণুগত অবস্থা নিশ্চিত করা সম্ভব।',
      acceptableLabel: 'BIS গ্রহণযোগ্য সীমা',
      permissibleLabel: 'অনুমোদিত সীমা (বিকল্প উৎস না থাকলে)',
      healthNoteLabel: 'স্বাস্থ্য ও ব্যবহারিক তথ্য',
    },
    labsPage: {
      title: 'জল-পরীক্ষা ল্যাবরেটরি ডিরেক্টরি',
      subtitle:
        'পশ্চিমবঙ্গের বিভিন্ন জেলায় অবস্থিত সরকারি PHED এবং NABL-স্বীকৃত জল-পরীক্ষা ল্যাবরেটরির তথ্যসূত্র।',
      emptyTitle: 'যাচাইকৃত ল্যাবরেটরির তালিকা এখনো সংযুক্ত হয়নি',
      emptyDescription:
        'সঠিকতা বজায় রাখতে WaterSafe Connect কখনোই কাল্পনিক ঠিকানা বা ফোন নম্বর প্রদর্শন করে না। যাচাইকৃত PHED ও NABL-স্বীকৃত ল্যাবরেটরির তথ্য সংযুক্ত হলে এখানে দেখা যাবে।',
      guidanceTitle: 'যে তথ্যসমূহ অন্তর্ভুক্ত থাকবে:',
      guidanceItems: [
        'ল্যাবরেটরির নাম ও স্বীকৃতির ধরন (PHED রাজ্য/জেলা/মহকুমা বা NABL)',
        'জেলা ও যাচাইকৃত ঠিকানা',
        'জনসাধারণের জন্য উন্মুক্ত যোগাযোগের তথ্য ও পরীক্ষিত উপাদানসমূহ',
      ],
    },
    aboutPage: {
      title: 'WaterSafe Connect পরিচিতি',
      subtitle:
        'পশ্চিমবঙ্গের পানীয় জলের গুণমান সচেতনতা এবং উৎসের সন্ধানযোগ্যতার জন্য একটি স্বচ্ছ দ্বিভাষিক জনতথ্য উদ্যোগ।',
      missionTitle: 'আমাদের লক্ষ্য',
      missionText:
        'WaterSafe Connect সাধারণ মানুষ, বিদ্যালয়, সামাজিক সংস্থা, গবেষক এবং স্থানীয় প্রশাসকদের নথিভুক্ত পানীয় জলের তথ্য খুঁজে পেতে এবং ভারতীয় মানদণ্ড (BIS IS 10500:2012) অনুযায়ী ল্যাবরেটরি পরীক্ষার ফলাফল বুঝতে সহায়তা করে।',
      limitationsTitle: 'আমরা যা কখনোই দাবি করি না',
      limitationsList: [
        'আমরা জল পরীক্ষা করি না এবং ছবি, রঙ, গন্ধ বা স্বাদ দেখে আর্সেনিক বা জীবাণুর মাত্রা অনুমান করি না।',
        'পরীক্ষাবিহীন কোনো জলের উৎসকে কখনোই "নিরাপদ" ঘোষণা করা হয় না।',
        'পুরনো কোনো ভালো ফলাফলকে বর্তমান সময়ের নিরাপত্তার প্রমাণ হিসেবে ধরা হয় না।',
        'আমরা কোনো সরকারি অনুমোদন বা কাল্পনিক সরকারি API সংযোগের দাবি করি না।',
      ],
      usersTitle: 'সম্ভাব্য ব্যবহারকারী',
      usersList: [
        'গ্রামীণ পরিবার ও সরকারি নলকূপ ব্যবহারকারী',
        'এলাকাবাসী, বিদ্যালয় ও সামাজিক সংগঠন',
        'জল-পরীক্ষা ল্যাবরেটরি ও পরিবেশ গবেষক',
        'স্থানীয় প্রশাসক ও তথ্য যাচাইকারী',
      ],
      commitmentTitle: 'যাচাইকৃত তথ্যের প্রতি অঙ্গীকার',
      commitmentText:
        'প্ল্যাটফর্মের প্রতিটি রেকর্ডে নমুনা সংগ্রহের আসল তারিখ, সঠিক পরিমাপের একক, ল্যাবরেটরির তথ্যসূত্র এবং যাচাইযোগ্য ইতিহাস সংরক্ষণ করা হয়।',
    },
    notFoundPage: {
      code: '৪০৪',
      title: 'পৃষ্ঠাটি পাওয়া যায়নি',
      description: 'আপনি যে পৃষ্ঠাটি খুঁজছেন তা পাওয়া যায়নি বা সরানো হয়েছে।',
      backHome: 'হোমপেজে ফিরে যান',
      exploreSources: 'জলের উৎস খুঁজুন',
    },
    footer: {
      navigationHeading: 'প্ল্যাটফর্ম নেভিগেশন',
      reliabilityHeading: 'তথ্যের নির্ভরযোগ্যতা ও বৈজ্ঞানিক সতর্কতা',
      reliabilityText:
        'এই প্ল্যাটফর্মটি কেবল নথিভুক্ত জনতথ্য প্রদর্শন করে। এটি কোনো জল পরীক্ষার যন্ত্র নয় এবং জলের নিরাপত্তা সনদ দেয় না। বর্তমান জলের গুণমান জানতে সর্বদা স্বীকৃত ল্যাবরেটরিতে পরীক্ষা করুন।',
      referencesHeading: 'বৈজ্ঞানিক ও জনতথ্য সূত্র',
      referencesNote:
        'উল্লিখিত মানদণ্ড ও সংস্থাসমূহ (BIS IS 10500, WHO, CGWB, WB PHED, জল জীবন মিশন, ন্যাশনাল ওয়াটার ডেটা পোর্টাল) কেবল শিক্ষামূলক তথ্যসূত্র হিসেবে ব্যবহৃত হয়েছে; এটি কোনো আনুষ্ঠানিক অংশীদারিত্ব নির্দেশ করে না।',
      copyright: '© ২০২৬ WaterSafe Connect। জনস্বার্থে পরিবেশ তথ্য ভিত্তি।',
      reportMapIssue: 'OpenStreetMap-এ মানচিত্রের ত্রুটি জানান',
    },
    qrPublic: {
      badge: 'জনসাধারণের জন্য পানীয় জলের উৎসের তথ্য পৃষ্ঠা',
      safetyNoticeTitle: 'গুরুত্বপূর্ণ জলের গুণমান সংক্রান্ত তথ্য',
      safetyNoticeText:
        'WaterSafe Connect নথিভুক্ত জলের গুণমানের তথ্য প্রদান করে। কোনো QR কোড বা নিবন্ধিত উৎসের রেকর্ড জল বর্তমানে পান করার জন্য নিরাপদ—তা প্রমাণ করে না।',
      noApprovedTests: 'বর্তমানে কোনো অনুমোদিত ল্যাবরেটরি পরীক্ষার রেকর্ড উপলব্ধ নেই।',
      noApprovedTestsNote:
        'রেকর্ড না থাকার অর্থ এই নয় যে উৎসটি পরীক্ষায় উত্তীর্ণ হয়েছে বা ব্যর্থ হয়েছে।',
      latestTestHeading: 'সর্বশেষ উপলব্ধ ল্যাবরেটরি পরীক্ষার তথ্য',
      parametersHeading: 'উপাদানভিত্তিক জলের গুণমানের ফলাফল',
      historyHeading: 'ধারাবাহিক পরীক্ষার ইতিহাস',
      labHeading: 'যাচাইকৃত ল্যাবরেটরির তথ্য',
      sourceHistoryHeading: 'উৎসের প্রশাসনিক রেকর্ড',
      inactiveTitle: 'নিষ্ক্রিয় QR কোড',
      notFoundTitle: 'উৎসের কোড পাওয়া যায়নি',
      notFoundText: 'এই QR কোডটি কোনো সক্রিয় WaterSafe Connect রেকর্ডের সাথে যুক্ত নয়।',
      labelScanHeading: 'জলের উৎসের তথ্য দেখতে স্ক্যান করুন',
      labelScanSub: 'নথিভুক্ত পরীক্ষার রেকর্ড ও উৎসের তথ্য দেখুন।',
      labelDisclaimer:
        'WaterSafe Connect একটি স্বাধীন জনতথ্য প্ল্যাটফর্ম। QR চিহ্নিতকরণ জলের নিরাপত্তা সনদ দেয় না।',
    },
    community: {
      reportTitle: 'জলের উৎস সংক্রান্ত পর্যবেক্ষণ জানান',
      reportSubtitle:
        'জনসাধারণের পানীয় জলের উৎস সম্পর্কে কোনো যান্ত্রিক, তথ্যগত বা দৃশ্যমান সমস্যা পর্যালোচনার জন্য জমা দিন। স্থানীয় পর্যবেক্ষণ ল্যাবরেটরি পরীক্ষা বা সরকারি অভিযোগের বিকল্প নয়।',
      testingTitle: 'জল-পরীক্ষা সহায়তা ও সরকারি WQMIS পথনির্দেশ',
      testingSubtitle:
        'যাচাইকৃত ল্যাবরেটরি খুঁজুন, জল জীবন মিশনের সরকারি WQMIS পোর্টালের মাধ্যমে জল পরীক্ষার ধাপগুলো জানুন, অথবা WaterSafe-এর সহায়তা চান।',
      openWqmisBtn: 'সরকারি WQMIS খুলুন',
      trackTitle: 'আপনার WaterSafe আবেদন ট্র্যাক করুন',
      trackSubtitle:
        'আপনার কেস রেফারেন্স এবং ব্যক্তিগত ট্র্যাকিং টোকেন ব্যবহার করে আপনার আবেদনের বর্তমান অবস্থা দেখুন।',
      guidelinesTitle: 'কমিউনিটি রিপোর্টিং ও গোপনীয়তা নির্দেশিকা',
    },
    offline: bnOffline,
    errors: bnErrors,
    help: bnHelp,
    mapPreview: {
      title: 'পাইলট মানচিত্র এলাকা: নদীয়া, পশ্চিমবঙ্গ',
      description:
        'OpenStreetMap ভিত্তিক ইন্টারেক্টিভ মানচিত্র দেখুন। যাচাইকৃত সরকারি বা নথিভুক্ত তথ্য যুক্ত হলেই কেবল উৎসের চিহ্ন প্রদর্শিত হবে।',
      openMapBtn: 'জলের মানচিত্র দেখুন',
    },
    map: {
      pageTitle: 'ইন্টারেক্টিভ জলের গুণমান মানচিত্র',
      pageSubtitle:
        'জনসাধারণের পানীয় জলের উৎস, CGWB ভূগর্ভস্থ পর্যবেক্ষণ কেন্দ্র এবং জল-পরীক্ষা ল্যাবরেটরির পৃথক মানচিত্র স্তর দেখুন।',
      mapRegionLabel: 'নদীয়া জেলার পাইলট অঞ্চলে কেন্দ্রিত পশ্চিমবঙ্গের ইন্টারেক্টিভ মানচিত্র',
      pilotFocusLabel: 'পাইলট গবেষণা অঞ্চল: নদীয়া, পশ্চিমবঙ্গ।',
      locationDisclaimer:
        'শুধুমাত্র ভৌগোলিক অবস্থান পানীয় জলের নিরাপত্তা প্রমাণ করে না। জলের গুণমান উপযুক্ত পরীক্ষার মাধ্যমেই যাচাই করতে হবে।',
      noConnectedRecordsBanner:
        'এই স্তরে এখনো কোনো যাচাইকৃত ভৌগোলিক তথ্য সংযুক্ত করা হয়নি।',
      loadingMap: 'মানচিত্র লোড হচ্ছে…',
      tileErrorTitle: 'মানচিত্রের টাইল লোড করা যায়নি',
      tileErrorDescription:
        'OpenStreetMap টাইল সাময়িকভাবে অনুপলব্ধ থাকতে পারে বা নেটওয়ার্কে বাধা থাকতে পারে।',
      retryTiles: 'আবার চেষ্টা করুন',
      zoomIn: 'জুম ইন',
      zoomOut: 'জুম আউট',
      resetView: 'নদীয়ার প্রাথমিক দৃশ্যে ফিরুন',
      osmUptimeNote: 'OpenStreetMap ভিত্তিক মানচিত্র (উন্মুক্ত টাইল সেবা; প্রোডাকশন আপটাইমের নিশ্চয়তা নেই)।',
      reportMapIssue: 'মানচিত্রের ত্রুটি জানান',
      legendTitle: 'মানচিত্র নির্দেশিকা',
      layerSwitcherTitle: 'মানচিত্র স্তর ও তথ্যের উৎস',
      toggleLayer: 'স্তর প্রদর্শন পরিবর্তন করুন',
      dataConnected: 'সংযুক্ত',
      dataNotConnected: 'তথ্য সংযুক্ত নয়',
      featureCount: 'রেকর্ড',
      filtersTitle: 'মানচিত্রের তথ্য ফিল্টার করুন',
      categoryLabel: 'উৎসের ধরন',
      allCategories: 'সকল ধরন',
      categories: {
        publicTubeWell: 'সরকারি নলকূপ',
        pipedStandpost: 'পাইপলাইনের ট্যাপ',
        treatmentPlant: 'জল পরিশোধন কেন্দ্র',
        schoolTap: 'বিদ্যালয় / অঙ্গনওয়াড়ি ট্যাপ',
      },
      verificationLabel: 'যাচাইকরণ অবস্থা',
      allStatuses: 'সকল অবস্থা',
      statuses: {
        verified: 'যাচাইকৃত নথি',
        officialRecord: 'সরকারি রেকর্ড',
        pending: 'যাচাইয়ের অপেক্ষায়',
      },
      infoPanelTitle: 'নির্বাচিত রেকর্ড',
      infoPanelEmpty: 'বিবরণ, স্থানাঙ্ক ও তথ্যের উৎস দেখতে মানচিত্রের যেকোনো চিহ্নে ক্লিক করুন।',
      closeInfoPanel: 'বিবরণ বন্ধ করুন',
      noTestRecorded: 'কোনো ল্যাব পরীক্ষা নথিভুক্ত নেই',
      viewSourceDetails: 'সম্পূর্ণ উৎসের বিবরণ দেখুন',
      stationIdLabel: 'স্টেশন আইডি',
      agencyLabel: 'সংস্থা',
      dataOriginLabel: 'মূল তথ্যের উৎস',
      labNameLabel: 'ল্যাবরেটরির নাম',
      labAddressLabel: 'নথিভুক্ত ঠিকানা',
      cgwbPopupNote: 'CGWB ভূগর্ভস্থ জল পর্যবেক্ষণ কেন্দ্র (সাধারণ পানীয় জলের ট্যাপ নয়)',
      viewModeMap: 'মানচিত্র ও অনুসন্ধান দৃশ্য',
      viewModeList: 'তালিকা দৃশ্য',
      layers: {
        publicSources: {
          label: 'জনসাধারণের পানীয় জলের উৎস',
          origin: 'লক্ষ্য: WB PHED / যাচাইকৃত জনতথ্য',
        },
        monitoringStations: {
          label: 'CGWB পর্যবেক্ষণ কেন্দ্র',
          origin: 'লক্ষ্য: CGWB পর্যবেক্ষণ কূপ (পৃথক স্তর)',
        },
        laboratories: {
          label: 'জল-পরীক্ষা ল্যাবরেটরি',
          origin: 'লক্ষ্য: যাচাইকৃত PHED / NABL ল্যাব অবস্থান',
        },
        boundaries: {
          label: 'প্রশাসনিক সীমানা',
          origin: 'লক্ষ্য: উৎসভিত্তিক GeoJSON সীমানা',
        },
      },
    },
  },
};
