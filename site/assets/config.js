// הגדרות האתר – כאן משנים פרטי קשר, קישורים ומזהים. אין צורך לגעת בקבצים אחרים.
window.SITE = {
  name: "המחסן של אופק יאכטות",
  tagline: "מעבירים את המחסן – ואתם מרוויחים",
  whatsapp: "972545886689",          // ללא + וללא מקפים
  email: "asaf@ofek-yachts.co.il",
  mainSite: "https://www.ofek-yachts.co.il",
  social: {
    facebook: "https://www.facebook.com/%D7%90%D7%95%D7%A4%D7%A7-%D7%99%D7%90%D7%9B%D7%98%D7%95%D7%AA-Ofek-Yachts-214771711886610/",
    instagram: "https://www.instagram.com/ofek_yachts/",
    youtube: ""
  },
  business: {
    legalName: "יהודה זומר – אופק יאכטות",
    vatId: "054708219",
    address: "רחוב השונית 2, מרינה הרצליה",
    phone: "09-8009988"
  },
  accessibilityContact: {
    name: "אסף זומר",
    email: "asaf@ofek-yachts.co.il",
    phone: "054-5886689"
  },
  // ניוזלטר ActiveTrail – הטופס עצמו נמצא בקובץ newsletter-form.html (קוד ההטמעה מ-ActiveTrail).
  // ריק = כפתור "להרשמה במייל". הטופס מוצג בתוך החלון באתר;
  // אם הוא לא נטען יפה – לשנות את newsletterEmbed ל-false ויופיע כפתור שפותח אותו בחלון חדש.
  newsletterUrl: "newsletter-form.html",
  newsletterEmbed: true,
  // מדידה – אותם נכסים של אתר אופק יאכטות. נטען רק אחרי שהמבקר מאשר עוגיות.
  googleAnalyticsId: "G-K0SH4ZR2J2",  // Google Analytics 4 – "Ofek Yachts - ofek-yachts.co.il"
  metaPixelId: "172320276690476",     // Meta Pixel של אופק יאכטות (ריטרגטינג)
  // סרגל העוגיות – כאן משנים את הנוסח. אישור נשמר; "לא עכשיו" – הסרגל יחזור בביקור הבא.
  cookieBar: {
    text: "גם אנחנו אוהבים עוגיות 🍪 שלנו תמימות לגמרי: הן רק עוזרות לנו לדעת אילו פריטים מעניינים אתכם, כדי שנביא למחסן את מה שבאמת שווה ונציג לכם רק דברים שרלוונטיים לסירה שלכם. בלי ספאם, ובטח שבלי למכור מידע לאף אחד.",
    link: "מה בדיוק נשמר?",
    yes: "בכיף, מאשר/ת",
    no: "אני בדיאטה - בלי עוגיות :)"
  },
  lastUpdated: "דצמבר 2026",
  // שורות נושא בדף הראשי (מוצגות רק כשאין חיפוש/סינון). שורה מופיעה רק אם יש בה לפחות minItems פריטים.
  // סינון אפשרי לפי: brand (יצרן), category (קטגוריה), priceType (סוג מחיר). אפשר להוסיף/למחוק/לשנות סדר.
  homeRows: {
    minItems: 2,
    rows: [
      { title: "מציאונים", priceType: "מציאון" },
      { title: "Victron Energy", brand: "Victron Energy" },
      { title: "חלקי חילוף ל-Bavaria", brand: "Bavaria Yachts" },
      { title: "חלקי חילוף", category: "חלקי חילוף" },
      { title: "מערכות שמע – Fusion", brand: "Fusion" },
      { title: "ציוד בטיחות", category: "ציוד בטיחות" }
    ]
  }
};
