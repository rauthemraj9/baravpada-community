/* Baravpada site — shared, static English/Marathi translations.
   No AI calls: every visible string is translated locally and instantly.
   Default language is Marathi (bp_lang fallback = "mr"). */
(function () {
  'use strict';

  var LANG_KEY = 'bp_lang';

  /* Each entry: [English, Marathi] */
  var STR = {
    /* ---------- shared ---------- */
    langSwitch: ["मराठी", "इंग्रजी"],
    langEnglish: ["English", "इंग्रजी"],
    langMarathi: ["Marathi", "मराठी"],

    /* ---------- index.html ---------- */
    indexDocTitle: ["Baravpada — Village Community & Stories", "बारवपाडा — गाव समुदाय व गोष्टी"],

    /* ---------- index.html : navbar ---------- */
    brandMark: ["B", "बा"],
    navHome: ["Home", "मुख्यपृष्ठ"],
    navUpdates: ["Updates", "अपडेट्स"],
    navPlaces: ["Key Places", "महत्त्वाची ठिकाणे"],
    adminBtn: ["⚙ Admin", "⚙ अॅडमिन"],
    toggleTheme: ["Toggle theme", "थीम बदला"],

    /* ---------- index.html : hero & sections ---------- */
    ctaChat: ["Open Anonymous Chat", "निनावी चॅट उघडा"],
    ctaPlaces: ["Explore Key Places", "महत्त्वाची ठिकाणे पहा"],
    latestAlerts: ["Latest Around the Village", "गावातील ताज्या गोष्टी"],

    hubEyebrow: ["Explore More", "अधिक पहा"],
    hubTitle: ["Village Pages", "गावातील पाने"],
    hubSub: ["Open dedicated pages in the same tab so the home page stays fast and clean.", "मुख्य पृष्ठ आणि इतर पाने वेगवान राहण्यासाठी ही पाने त्याच टॅबमध्ये उघडा."],
    hubContactsTitle: ["Contacts", "संपर्क"],
    hubContactsSub: ["Important villagers & numbers", "महत्त्वाचे गावकरी व फोन नंबर"],
    hubYouthTitle: ["Village Youth Photos", "गावातील युवकांचे फोटो"],
    hubYouthSub: ["Events, sports & group memories", "कार्यक्रम, खेळ व गट आठवणी"],
    hubSchoolTitle: ["Z.P. School Gallery", "जि.प. शाळा गॅलरी"],
    hubSchoolSub: ["Campus, activities & photos", "परिसर, उपक्रम व फोटो"],
    hubFarmersTitle: ["Farmers Page", "शेतकरी पान"],
    hubFarmersSub: ["Crops, tips & local farming info", "पिके, टिप्स व स्थानिक शेती माहिती"],

    updEyebrow: ["Community Board", "समुदाय बोर्ड"],
    updTitle: ["Stories & Updates", "बातम्या व अपडेट्स"],
    updSub: ["Everyday happenings, water & power notes, events, and updates shared by villagers.", "गावातील दैनंदिन घडामोडी, पाणी-वीज माहिती, कार्यक्रम आणि गावकऱ्यांनी शेअर केलेले अपडेट्स."],

    plcEyebrow: ["Gallery", "गॅलरी"],
    plcTitle: ["Key Places of Baravpada", "बारवपाड्याची महत्त्वाची ठिकाणे"],
    plcSub: ["Tap any card to view it fullscreen. Upload real village photos anytime from the Admin panel.", "पूर्ण स्क्रीनवर पाहण्यासाठी कोणतेही कार्ड दाबा. अॅडमिन पॅनेलमधून कधीही गावाचे खरे फोटो अपलोड करा."],

    fabLabel: ["Anonymous Chat", "निनावी चॅट"],
    fabTitle: ["Open Baravpada Anonymous Chat", "बारवपाडा निनावी चॅट उघडा"],
    fabAria: ["Open Chat", "चॅट उघडा"],
    chatDrawerTitle: ["💬 Baravpada Anonymous Chat", "💬 बारवपाडा निनावी चॅट"],
    openFullScreenTitle: ["Open full screen", "पूर्ण स्क्रीनमध्ये उघडा"],
    fullBtn: ["Full", "पूर्ण"],
    chatFrameTitle: ["Baravpada Community Chat", "बारवपाडा समुदाय चॅट"],
    photoAlt: ["Baravpada photo", "बारवपाडाचा फोटो"],
    devCredit: ["dev-Hemraj raut", "डेव्ह-हेमराज राउत"],
    lightboxCloseAria: ["Close fullscreen", "पूर्ण स्क्रीन बंद करा"],

    /* ---------- index.html : Hemraj helper ---------- */
    hemrajTitle: ["👨‍💻 hemraj chatbot", "👨‍💻 हेमराज चॅटबॉट"],
    hemrajFabTitle: ["hemraj chatbot", "हेमराज चॅटबॉट"],
    hemrajGreeting: [
      "Hello! I am Hemraj. How do you like the Baravpada website? Tell me what new features or changes you want!",
      "नमस्कार! मी हेमराज. बारवपाडाची ही वेबसाइट तुम्हाला कशी वाटली? यात कोणती नवीन वैशिष्ट्ये किंवा बदल हवे आहेत, तुमचे मत नक्की सांगा!"
    ],
    hemrajPlaceholder: ["Write your suggestion or opinion...", "तुमची सूचना किंवा मत लिहा..."],
    hemrajSend: ["Send", "पाठवा"],
    hemrajFallback: [
      "Thanks! Your feedback is valuable for improving the website.",
      "धन्यवाद! वेबसाइट अधिक चांगली करण्यासाठी तुमची सूचना महत्त्वाची आहे."
    ],

    /* ---------- index.html : admin modal ---------- */
    adminTitle: ["⚙ Site Admin Control Center", "⚙ साइट अॅडमिन कंट्रोल सेंटर"],
    adminClose: ["✕ Close", "✕ बंद करा"],
    adminPinText: ["Enter Admin / Moderator PIN to manage the site.", "साइट व्यवस्थापित करण्यासाठी अॅडमिन / मॉडरेटर पिन टाका."],
    adminPinLabel: ["Admin / Moderator PIN", "अॅडमिन / मॉडरेटर पिन"],
    adminPinPh: ["Enter PIN", "पिन टाका"],
    adminUnlock: ["Unlock Admin", "अॅडमिन अनलॉक करा"],

    tabHero: ["Branding & Hero", "ब्रँडिंग व मुख्य भाग"],
    tabStats: ["Stats", "आकडेवारी"],
    tabUpdates: ["Updates", "अपडेट्स"],
    tabPlaces: ["Key Places", "महत्त्वाची ठिकाणे"],
    tabHemraj: ["Hemraj Chats", "हेमराज चॅट्स"],
    tabBackup: ["Backup", "बॅकअप"],

    lblBrand: ["Brand / Village Name", "ब्रँड / गावाचे नाव"],
    lblBrandMr: ["Brand / Village Name (Marathi)", "ब्रँड / गावाचे नाव (मराठी)"],
    lblAccent: ["Accent Color", "अॅक्सेंट रंग"],
    lblBadge: ["Hero Badge Text", "मुख्य भाग बॅज मजकूर"],
    lblBadgeMr: ["Hero Badge Text (Marathi)", "मुख्य भाग बॅज मजकूर (मराठी)"],
    lblHeroTitle: ["Hero Headline", "मुख्य शीर्षक"],
    lblHeroTitleMr: ["Hero Headline (Marathi)", "मुख्य शीर्षक (मराठी)"],
    lblHeroTagline: ["Hero Subtitle", "मुख्य उपशीर्षक"],
    lblHeroTaglineMr: ["Hero Subtitle (Marathi)", "मुख्य उपशीर्षक (मराठी)"],
    lblFooter: ["Footer Message", "फूटर संदेश"],
    lblFooterMr: ["Footer Message (Marathi)", "फूटर संदेश (मराठी)"],
    lblHeroImg: ["Hero Background Image URL (https://...)", "मुख्य भाग पार्श्वभूमी फोटोची लिंक (https://...)"],
    btnSaveHero: ["Save Branding & Hero", "ब्रँडिंग व मुख्य भाग सेव्ह करा"],
    btnSaveStats: ["Save Stats", "आकडेवारी सेव्ह करा"],

    lblTitle: ["Title", "शीर्षक"],
    lblTitleMr: ["Title (Marathi)", "शीर्षक (मराठी)"],
    lblTag: ["Tag", "टॅग"],
    lblDesc: ["Description", "वर्णन"],
    lblDescMr: ["Description (Marathi)", "वर्णन (मराठी)"],
    phUpdateTitle: ["e.g. Morning Water Timing", "उदा. सकाळची पाणी वेळ"],
    phUpdateTitleMr: ["e.g. Morning Water Timing", "उदा. सकाळची पाणी वेळ"],
    phUpdateText: ["Write update for villagers & visitors...", "गावकरी व पाहुण्यांसाठी अपडेट लिहा..."],
    phUpdateTextMr: ["Write update in Marathi...", "मराठीत अपडेट लिहा..."],
    btnAddUpdate: ["+ Add Update", "+ अपडेट जोडा"],
    tagWater: ["Water", "पाणी"],
    tagElectricity: ["Electricity", "वीज"],
    tagEvent: ["Event", "कार्यक्रम"],
    tagStory: ["Story", "गोष्ट"],
    tagNotice: ["Notice", "सूचना"],

    lblPlaceName: ["Place Name", "ठिकाणाचे नाव"],
    lblPlaceNameMr: ["Place Name (Marathi)", "ठिकाणाचे नाव (मराठी)"],
    lblCategory: ["Category", "श्रेणी"],
    lblCategoryMr: ["Category (Marathi)", "श्रेणी (मराठी)"],
    phPlaceName: ["e.g. Village Lake", "उदा. गावातील तलाव"],
    phPlaceNameMr: ["Write place name in Marathi...", "ठिकाणाचे नाव मराठीत लिहा..."],
    phPlaceCategory: ["e.g. Nature / Landmark", "उदा. निसर्ग / खूण"],
    phPlaceCategoryMr: ["Write category in Marathi...", "श्रेणी मराठीत लिहा..."],
    phPlaceDesc: ["Short story about this place...", "या ठिकाणाबद्दल थोडक्यात माहिती..."],
    phPlaceDescMr: ["Write description in Marathi...", "वर्णन मराठीत लिहा..."],
    lblPhotoUrl: ["Photo URL (https://...)", "फोटोची लिंक (https://...)"],
    btnAddPlace: ["+ Add Place", "+ ठिकाण जोडा"],

    btnDownloadLogs: ["⬇ Download All (.txt)", "⬇ सर्व डाउनलोड करा (मजकूर फाइल)"],
    btnRefreshLogs: ["↻ Refresh", "↻ रिफ्रेश"],
    btnClearLogs: ["Clear All", "सर्व साफ करा"],

    backupDesc: ["Export your site content as a JSON backup, import a saved backup, or reset to defaults.", "तुमच्या साइटचा मजकूर बॅकअप फाइल म्हणून एक्सपोर्ट करा, सेव्ह केलेला बॅकअप इम्पोर्ट करा किंवा डिफॉल्टवर रीसेट करा."],
    btnExport: ["⬇ Export JSON", "⬇ बॅकअप एक्सपोर्ट करा"],
    btnImport: ["⬆ Import JSON", "⬆ बॅकअप इम्पोर्ट करा"],
    btnReset: ["↺ Reset Defaults", "↺ डिफॉल्टवर रीसेट करा"],

    statValueLbl: ["Stat {n} Value", "आकडा {n} मूल्य"],
    statLabelLbl: ["Stat {n} Label", "आकडा {n} लेबल"],
    btnDelete: ["Delete", "हटवा"],

    logUnable: ["Unable to load chat logs.", "चॅट लॉग लोड करता आले नाहीत."],
    logNoLogs: ["No Hemraj chatbot logs yet.", "अजून हेमराज चॅटबॉटचे लॉग नाहीत."],
    logOffline: ["Offline or API unavailable.", "ऑफलाइन किंवा सेवा उपलब्ध नाही."],
    logUser: ["User:", "वापरकर्ता:"],
    logHemraj: ["Hemraj:", "हेमराज:"],

    alertIncorrectPin: ["Incorrect PIN.", "चुकीचा पिन."],
    alertSaved: ["Saved!", "सेव्ह झाले!"],
    alertStatsUpdated: ["Stats updated!", "आकडेवारी अपडेट झाली!"],
    alertNoChatsDownload: ["No chats to download.", "डाउनलोड करण्यासाठी चॅट्स नाहीत."],
    confirmDeleteLogs: ["Delete all saved Hemraj chat logs from server?", "सर्व्हरवरील सेव्ह केलेले सर्व हेमराज चॅट लॉग हटवायचे?"],
    alertBackupImported: ["Backup imported!", "बॅकअप इम्पोर्ट झाला!"],
    alertInvalidJson: ["Invalid JSON file.", "अवैध बॅकअप फाइल."],
    confirmReset: ["Reset all site content to defaults?", "साइटचा सर्व मजकूर डिफॉल्टवर रीसेट करायचा?"],
    alertSaveLivePrefix: ["Could not save live: ", "लाईव्ह सेव्ह करता आले नाही: "],
    alertSaveUnreachable: ["Could not reach /api/site to save live. Check your internet or Cloudflare deploy.", "लाईव्ह सेव्ह करण्यासाठी सर्व्हरपर्यंत पोहोचता आले नाही. इंटरनेट कनेक्शन किंवा साइट डिप्लॉय तपासा."],

    /* ---------- chat.html ---------- */
    chatDocTitle: ["Baravpada Community", "बारवपाडा समुदाय"],
    appTitle: ["Baravpada Community", "बारवपाडा समुदाय"],
    anon: ["Anonymous", "निनावी"],
    searchPlaceholder: ["Search or start new chat", "चॅट शोधा किंवा नवीन चॅट सुरू करा"],
    filterAll: ["All", "सर्व"],
    filterUnread: ["Unread", "न वाचलेले"],
    sidebarFooter: ["By villagers, for villagers • Anonymous posting", "गावकऱ्यांसाठी, गावकऱ्यांकडून • निनावी पोस्टिंग"],
    inputPlaceholder: ["Type a message anonymously...", "येथे निनावी संदेश लिहा..."],
    emptyState: ["No messages here yet. Start the conversation anonymously below.", "येथे अजून कोणतेही संदेश नाहीत. खाली निनावी संवाद सुरू करा."],
    today: ["Today", "आज"],
    yesterday: ["Yesterday", "काल"],
    del: ["Delete", "हटवा"],
    confirmDel: ["Delete this message?", "हा संदेश हटवायचा का?"],
    confirmClear: ["Clear ALL messages in this room?", "या खोलीतील सर्व संदेश हटवायचे?"],
    settings: ["Settings", "सेटिंग्ज"],
    langLabel: ["Language", "भाषा"],
    fontLabel: ["Chat Font Size", "अक्षरांचा आकार"],
    fontSmall: ["S", "लहान"],
    fontMedium: ["M", "मध्यम"],
    fontLarge: ["L", "मोठा"],
    fontXLarge: ["XL", "खूप मोठा"],
    themeLabel: ["Theme", "थीम"],
    light: ["Light", "लाईट"],
    dark: ["Dark", "डार्क"],
    done: ["Done", "पूर्ण"],
    modTitle: ["Moderator Panel", "मॉडरेटर पॅनेल"],
    pinPlaceholder: ["Enter Moderator PIN", "मॉडरेटर पिन टाका"],
    cancel: ["Cancel", "रद्द करा"],
    unlock: ["Unlock", "अनलॉक करा"],
    modStatus: ["Unlocked. You can delete any message, clear a room, or post an official alert.", "अनलॉक झाले. तुम्ही कोणताही संदेश हटवू शकता, खोली साफ करू शकता किंवा अधिकृत सूचना पोस्ट करू शकता."],
    alertTitlePh: ["Alert title (e.g. Water Supply Update)", "सूचनेचे शीर्षक (उदा. पाणी पुरवठा अपडेट)"],
    alertBodyPh: ["Type alert message for villagers...", "गावकऱ्यांसाठी सूचना संदेश लिहा..."],
    clearRoom: ["Clear Room", "खोली साफ करा"],
    lock: ["Lock", "लॉक करा"],
    close: ["Close", "बंद करा"],
    postAlert: ["Post Alert", "सूचना पोस्ट करा"],

    topicGeneralTitle: ["General", "सामान्य गप्पा"],
    topicGeneralSub: ["Daily village talk & anonymous help", "दैनंदिन गावातील गप्पा व निनावी मदत"],
    topicWaterTitle: ["Water & Roads", "पाणी व रस्ते"],
    topicWaterSub: ["Water supply, taps & road updates", "पाणी पुरवठा, नळ व रस्त्यांचे अपडेट्स"],
    topicElectricityTitle: ["Electricity", "वीज"],
    topicElectricitySub: ["Power cuts & streetlight reports", "वीज कपात व स्ट्रीटलाईट तक्रारी"],
    topicAlertsTitle: ["Alerts", "सूचना"],
    topicAlertsSub: ["Official moderator announcements", "अधिकृत मॉडरेटर घोषणा"],

    liveLabel: ["Live", "लाईव्ह"],
    attrToggleTheme: ["Toggle light / dark theme", "लाईट / डार्क थीम बदला"],
    attrToggleThemeAria: ["Toggle theme", "थीम बदला"],
    attrNotifications: ["Turn on notifications", "सूचना सुरू करा"],
    attrAlertsAria: ["Alerts", "सूचना"],
    attrModPanel: ["Moderator panel", "मॉडरेटर पॅनेल"],
    attrBackChats: ["Back to chats", "चॅट यादीकडे परत जा"],
    attrBack: ["Back", "मागे"],
    attrEmoji: ["Emoji (coming soon)", "इमोजी (लवकरच येणार)"],
    attrEmojiAria: ["Emoji", "इमोजी"],
    attrAttach: ["Attach (text-only room)", "अटॅच (फक्त मजकूर खोली)"],
    attrAttachAria: ["Attach", "अटॅच"],
    attrSend: ["Send message", "संदेश पाठवा"],
    attrSendAria: ["Send", "पाठवा"],
    attrSent: ["Sent", "पाठवले"],

    communityAlert: ["Community Alert", "समुदाय सूचना"],
    villagerPrefix: ["Villager #", "गावकरी #"],
    avatarBrand: ["BC", "बा"],
    avatarGeneral: ["G", "स"],
    avatarWater: ["W", "पा"],
    avatarElectricity: ["E", "वी"],
    avatarAlerts: ["!", "!"],

    profanityError: [
      "Abusive or bad language is not allowed. Your message was automatically removed.",
      "अश्लील किंवा शिवीगाळ असलेला संदेश परवानगी नाही. हा संदेश आपोआप हटवला गेला आहे."
    ],
    wrongPinClear: ["Wrong PIN or failed to clear room.", "चुकीचा पिन किंवा खोली साफ करता आली नाही."],
    wrongPinAlert: ["Wrong PIN or failed to post alert.", "चुकीचा पिन किंवा सूचना पोस्ट करता आली नाही."],
    notifUnsupported: ["Notifications are not supported on this browser.", "या ब्राउझरमध्ये सूचना समर्थित नाहीत."],
    notifAllow: ["Please allow notifications in browser settings.", "कृपया ब्राउझर सेटिंग्जमध्ये सूचनांना परवानगी द्या."],
    notifVapid: ["Alerts enabled in browser. Add your VAPID public key to enable background push.", "ब्राउझरमध्ये सूचना सुरू झाल्या. पार्श्वभूमी सूचनांसाठी तुमची व्हॅपिड सार्वजनिक की जोडा."],

    /* ---------- farmers.html ---------- */
    farmDocTitle: ["Farmers Page — Baravpada", "शेतकरी पान — बारवपाडा"],
    backHome: ["← Home", "← मुख्यपृष्ठ"],
    farmHeader: ["🌾 Baravpada Farmers", "🌾 बारवपाडा शेतकरी"],
    farmH1: ["Farmers Corner", "शेतकऱ्यांचा कोपरा"],
    farmSub: ["Simple template page for crops, seasonal tips, market rates, and farming updates.", "पिके, हंगामी टिप्स, बाजारभाव आणि शेतीविषयक अपडेट्ससाठी सोपे पान."],
    farmCard1Title: ["🌧️ Seasonal Crop Tips", "🌧️ हंगामी पीक टिप्स"],
    farmCard1Text: ["Add paddy, nagli, and vegetable farming tips for Baravpada farmers.", "बारवपाड्यातील शेतकऱ्यांसाठी भात, नाचणी आणि भाजीपाला शेतीच्या टिप्स जोडा."],
    farmCard2Title: ["💧 Water & Irrigation", "💧 पाणी व ठिबक सिंचन"],
    farmCard2Text: ["Share drip irrigation, well levels, and monsoon guidance here.", "ठिबक सिंचन, विहिरींची पातळी आणि पावसाळ्याविषयीचे मार्गदर्शन येथे शेअर करा."],
    farmCard3Title: ["🛒 Local Market Rates", "🛒 स्थानिक बाजारभाव"],
    farmCard3Text: ["Add Peint & Nashik mandi prices and updates later.", "पेठ व नाशिक बाजार समितीचे दर आणि अपडेट्स नंतर येथे जोडा."],
    farmCard4Title: ["🌱 Seeds & Fertilizer", "🌱 बियाणे व खते"],
    farmCard4Text: ["List helpful agri centers, schemes, and soil testing reminders.", "उपयुक्त कृषी केंद्रे, सरकारी योजना आणि माती परीक्षणाच्या आठवणी येथे नोंदवा."],

    /* ---------- contacts.html ---------- */
    contactsDocTitle: ["Important Contacts — Baravpada", "महत्त्वाचे संपर्क — बारवपाडा"],
    contactsHeader: ["📞 Baravpada Contacts", "📞 बारवपाडा संपर्क"],
    contactsH1: ["Important Villagers & Contacts", "महत्त्वाचे गावकरी व संपर्क"],
    contactsSub: ["Simple template page — we will add real names and contact numbers here soon.", "सोपे पान — खरी नावे आणि फोन नंबर लवकरच येथे जोडू."],
    contactsRole1: ["Village Contact", "गाव संपर्क"],
    contactsName1: ["Contact Name 1", "संपर्क नाव १"],
    contactsDesc1: ["Add role or area (e.g. Main Road)", "भूमिका किंवा परिसर जोडा (उदा. मुख्य रस्ता)"],
    contactsRole2: ["Youth Leader", "युवा प्रमुख"],
    contactsName2: ["Contact Name 2", "संपर्क नाव २"],
    contactsDesc2: ["Add role or area", "भूमिका किंवा परिसर जोडा"],
    contactsRole3: ["School", "शाळा"],
    contactsName3: ["Z.P. School Baravpada", "जि.प. शाळा बारवपाडा"],
    contactsDesc3: ["School inquiries & timing", "शाळेची चौकशी व वेळ"],
    contactsRole4: ["Water / Power", "पाणी / वीज"],
    contactsName4: ["Local Helper", "स्थानिक मदतनीस"],
    contactsDesc4: ["Water & streetlight updates", "पाणी व स्ट्रीटलाईट अपडेट्स"],

    /* ---------- school.html ---------- */
    schoolDocTitle: ["Z.P. School Gallery — Baravpada", "जि.प. शाळा गॅलरी — बारवपाडा"],
    schoolHeader: ["🏫 Z.P. School Gallery", "🏫 जि.प. शाळा गॅलरी"],
    schoolH1: ["Z.P. School Images Gallery", "जि.प. शाळा फोटो गॅलरी"],
    schoolSub: ["Template gallery for school campus, classrooms, annual day, and student activities.", "शाळा परिसर, वर्गखोल्या, वार्षिक स्नेहसंमेलन आणि विद्यार्थ्यांच्या उपक्रमांची नमुना गॅलरी."],
    schoolCap1: ["School Campus (Add photo)", "शाळा परिसर (फोटो जोडा)"],
    schoolCap2: ["Classroom Activities (Add photo)", "वर्गातील उपक्रम (फोटो जोडा)"],
    schoolCap3: ["Annual Gathering & Prizes (Add photo)", "वार्षिक स्नेहसंमेलन व पारितोषिके (फोटो जोडा)"],
    schoolCap4: ["Playground & Events (Add photo)", "मैदान व कार्यक्रम (फोटो जोडा)"],

    /* ---------- youth.html ---------- */
    youthDocTitle: ["Village Youth Photos — Baravpada", "गावातील युवकांचे फोटो — बारवपाडा"],
    youthHeader: ["📸 Village Youth Photos", "📸 गावातील युवकांचे फोटो"],
    youthH1: ["Village Youth Photos", "गावातील युवकांचे फोटो"],
    youthSub: ["Template gallery for Baravpada youth events, sports, festivals, and group memories.", "बारवपाड्यातील युवा कार्यक्रम, खेळ, सण आणि गट आठवणींची नमुना गॅलरी."],
    youthCap1: ["Youth Sports Day (Add photo)", "युवा क्रीडा दिन (फोटो जोडा)"],
    youthCap2: ["Festival Celebration (Add photo)", "सण साजरा (फोटो जोडा)"],
    youthCap3: ["Village Cleanliness Drive (Add photo)", "गाव स्वच्छता मोहीम (फोटो जोडा)"],
    youthCap4: ["Youth Group Photo (Add photo)", "युवा गट फोटो (फोटो जोडा)"]
  };

  /* English -> Marathi lookup for known/default dynamic content (so old saved site data
     and built-in updates/places still show in Marathi even without *Mr fields). */
  var KNOWN = {
    "Baravpada": "बारवपाडा",
    "Community Alert": "समुदाय सूचना",
    "Villager": "गावकरी",
    "Baravpada Community": "बारवपाडा समुदाय",
    "Made by villagers, for Baravpada & visitors": "गावकऱ्यांनी बनवलेले, बारवपाडा व पाहुण्यांसाठी",
    "Welcome to Baravpada": "बारवपाड्यात स्वागत आहे",
    "A community-built space to explore our village, share stories, discover key places, stay updated, and chat anonymously.": "गावातील ठिकाणे पाहण्यासाठी, गोष्टी शेअर करण्यासाठी, महत्त्वाची माहिती मिळवण्यासाठी आणि निनावी गप्पा मारण्यासाठी गावकऱ्यांनी तयार केलेली जागा.",
    "Made by villagers, for villagers & visitors. Use the green chat button anytime to talk anonymously.": "गावकऱ्यांनी, गावकरी व पाहुण्यांसाठी बनवलेले. निनावी गप्पा मारण्यासाठी कधीही हिरवे चॅट बटण वापरा.",

    "Anonymous Chat": "निनावी चॅट",
    "Chat Rooms": "चॅट रूम्स",
    "Community Made": "समुदायाने बनवलेले",
    "Village Updates": "गावातील अपडेट्स",
    "Live": "लाईव्ह",

    "Today": "आज",
    "Updated": "अपडेट केले",
    "This Week": "या आठवड्यात",
    "Just now": "आत्ताच",
    "Recent": "अलीकडे",

    "Water": "पाणी",
    "Electricity": "वीज",
    "Event": "कार्यक्रम",
    "Story": "गोष्ट",
    "Notice": "सूचना",

    "Morning Water Supply Schedule": "सकाळचे पाणी पुरवठा वेळापत्रक",
    "Regular water supply runs daily from 6:30 AM to 8:30 AM. Please close taps after filling.": "दररोज सकाळी ६:३० ते ८:३० पर्यंत नियमित पाणी पुरवठा असतो. पाणी भरल्यानंतर नळ बंद करा.",
    "Streetlight Update": "स्ट्रीटलाईट अपडेट",
    "Noticed a dark streetlight near the main road? Share it in the Electricity chat room so everyone knows.": "मुख्य रस्त्याजवळ स्ट्रीटलाईट बंद असल्याचे लक्षात आले? ते वीज चॅट रूममध्ये सांगा जेणेकरून सर्वांना कळेल.",
    "Sunday Cleanliness Meetup": "रविवारी स्वच्छता बैठक",
    "Neighbors are meeting this Sunday morning to keep Baravpada clean, green, and welcoming for visitors.": "बारवपाडा स्वच्छ, हिरवा आणि पाहुण्यांसाठी स्वागतार्ह ठेवण्यासाठी शेजारी या रविवारी सकाळी भेटत आहेत.",

    "Village Main Chowk": "गावाचा मुख्य चौक",
    "Landmark": "प्रमुख ठिकाण",
    "The heart of Baravpada where neighbors meet, share stories, and celebrate festivals.": "बारवपाड्याचे हृदय, जिथे शेजारी भेटतात, गोष्टी शेअर करतात आणि सण साजरे करतात.",
    "Village Temple": "गावातील मंदिर",
    "Heritage": "वारसा",
    "A peaceful spiritual spot hosting annual yatras and community gatherings.": "दरवर्षी यात्रा आणि समुदाय मेळावे भरणारे शांत आध्यात्मिक स्थान.",
    "Water Tank & Well": "पाण्याची टाकी व विहीर",
    "Village Life": "गावातील जीवन",
    "A familiar sight serving daily water needs across every lane of Baravpada.": "बारवपाड्याच्या प्रत्येक गल्लीतील दैनंदिन पाण्याच्या गरजा पूर्ण करणारे परिचित दृश्य.",
    "Village School": "गावातील शाळा",
    "Education": "शिक्षण",
    "Where the next generation of Baravpada learns, plays, and grows together.": "जिथे बारवपाड्याची पुढील पिढी एकत्र शिकते, खेळते आणि घडते."
  };

  /* English API / validation errors -> Marathi (shown in alerts when Marathi is active). */
  var API_ERRORS = {
    "D1 database binding (DB) missing.": "डेटाबेस कनेक्शन उपलब्ध नाही.",
    "Failed to load messages.": "संदेश लोड करता आले नाहीत.",
    "Failed to load messages. ": "संदेश लोड करता आले नाहीत.",
    "Message must be between 1 and 1000 characters.": "संदेश १ ते १००० अक्षरांचा असावा.",
    "Abusive or bad language is not allowed. Message was removed.": "अश्लील किंवा शिवीगाळ असलेला संदेश परवानगी नाही. संदेश हटवला गेला आहे.",
    "Invalid request.": "अवैध विनंती.",
    "Unauthorized": "अनधिकृत प्रवेश.",
    "Missing message id": "संदेश क्रमांक नाही.",
    "You can only delete your own messages.": "तुम्ही फक्त तुमचेच संदेश हटवू शकता.",
    "Delete failed.": "संदेश हटवता आला नाही.",
    "Invalid Moderator PIN": "चुकीचा मॉडरेटर पिन.",
    "Alert message is required.": "सूचना संदेश आवश्यक आहे.",
    "Failed to post alert.": "सूचना पोस्ट करता आली नाही.",
    "Invalid subscription object.": "अवैध सदस्यता विनंती.",
    "Failed to save subscription.": "सदस्यता सेव्ह करता आली नाही.",
    "Failed to load site config.": "साइट माहिती लोड करता आली नाही.",
    "Invalid Admin PIN.": "चुकीचा अॅडमिन पिन.",
    "Invalid data.": "अवैध माहिती.",
    "Data too large. Use image URLs only.": "माहिती खूप मोठी आहे. फोटोसाठी फक्त लिंक वापरा.",
    "Failed to save site config.": "साइट माहिती सेव्ह करता आली नाही.",
    "AI binding missing": "एआय सेवा उपलब्ध नाही.",
    "Failed to send message.": "संदेश पाठवता आला नाही."
  };

  function norm(l) { return l === 'en' ? 'en' : 'mr'; }

  function getLang() {
    try { return norm(localStorage.getItem(LANG_KEY)); } catch (e) { return 'mr'; }
  }

  function pair(key) {
    var e = STR[key];
    if (!e) return null;
    return getLang() === 'en' ? e[0] : e[1];
  }

  function t(key, vars) {
    var s = pair(key);
    if (s == null) s = key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (_, k) {
        return vars[k] != null ? vars[k] : '';
      });
    }
    return s;
  }

  function known(text) {
    if (text == null) return '';
    var s = String(text);
    return Object.prototype.hasOwnProperty.call(KNOWN, s) ? KNOWN[s] : s;
  }

  /* Localized field from an object that may have fieldMr (Marathi variant). */
  function tl(obj, field) {
    if (!obj) return '';
    if (getLang() === 'en') return obj[field] == null ? '' : obj[field];
    var mr = obj[field + 'Mr'];
    if (mr) return mr;
    var src = obj[field];
    if (src == null) return '';
    return Object.prototype.hasOwnProperty.call(KNOWN, src) ? KNOWN[src] : src;
  }

  function apiError(msg) {
    if (msg == null) return '';
    if (getLang() === 'en') return String(msg);
    var s = String(msg);
    if (Object.prototype.hasOwnProperty.call(API_ERRORS, s)) return API_ERRORS[s];
    if (/[\u0900-\u097F]/.test(s)) return s;
    return 'काहीतरी चूक झाली. कृपया पुन्हा प्रयत्न करा.';
  }

  function apply(root) {
    var scope = root || document;
    var lang = getLang();

    var textEls = scope.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textEls.length; i++) {
      var el = textEls[i];
      var v = pair(el.getAttribute('data-i18n'));
      if (v != null) el.textContent = v;
    }

    var phEls = scope.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < phEls.length; j++) {
      var p = pair(phEls[j].getAttribute('data-i18n-placeholder'));
      if (p != null) phEls[j].setAttribute('placeholder', p);
    }

    var titleEls = scope.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titleEls.length; k++) {
      var title = pair(titleEls[k].getAttribute('data-i18n-title'));
      if (title != null) titleEls[k].setAttribute('title', title);
    }

    var ariaEls = scope.querySelectorAll('[data-i18n-aria-label]');
    for (var a = 0; a < ariaEls.length; a++) {
      var aria = pair(ariaEls[a].getAttribute('data-i18n-aria-label'));
      if (aria != null) ariaEls[a].setAttribute('aria-label', aria);
    }

    var altEls = scope.querySelectorAll('[data-i18n-alt]');
    for (var b = 0; b < altEls.length; b++) {
      var alt = pair(altEls[b].getAttribute('data-i18n-alt'));
      if (alt != null) altEls[b].setAttribute('alt', alt);
    }

    var toggles = scope.querySelectorAll('[data-lang-toggle]');
    for (var c = 0; c < toggles.length; c++) {
      toggles[c].textContent = pair('langSwitch') || (lang === 'en' ? 'मराठी' : 'इंग्रजी');
    }

    document.documentElement.setAttribute('lang', lang);
  }

  function setLang(lang) {
    var next = norm(lang);
    var prev = getLang();
    try { localStorage.setItem(LANG_KEY, next); } catch (e) {}
    apply(document);
    if (next !== prev) {
      window.dispatchEvent(new CustomEvent('bp:langchange', { detail: next }));
    }
  }

  function toggleLang() {
    setLang(getLang() === 'en' ? 'mr' : 'en');
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    var btn = target && target.closest ? target.closest('[data-lang-toggle]') : null;
    if (btn) {
      e.preventDefault();
      toggleLang();
    }
  });

  /* Keep another open tab / the chat iframe in sync when language changes. */
  window.addEventListener('storage', function (e) {
    if (e.key === LANG_KEY) {
      apply(document);
      window.dispatchEvent(new CustomEvent('bp:langchange', { detail: getLang() }));
    }
  });

  function boot() {
    apply(document);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.BP_I18N = {
    LANG_KEY: LANG_KEY,
    getLang: getLang,
    setLang: setLang,
    toggleLang: toggleLang,
    t: t,
    known: known,
    tl: tl,
    apiError: apiError,
    apply: apply,
    STR: STR,
    KNOWN: KNOWN
  };
})();
