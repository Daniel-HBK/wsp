// Localization system for Chrome Extension

const translations = {
  en: {
    // Header
    "header.title": "WSP Extension Settings",
    "header.subtitle": "Configure your Web Scraping Platform extension",
    "header.version": "v1.0.0",

    // API Configuration
    "api.title": "API Configuration",
    "api.baseUrl": "API Base URL",
    "api.baseUrlHelp": "The base URL of your Web Scraping Platform API",
    "api.apiKey": "API Key (Optional)",
    "api.apiKeyPlaceholder": "Enter your API key",
    "api.apiKeyHelp":
      "If your API requires authentication, enter your API key here",
    "api.testConnection": "Test Connection",
    "api.connectionSuccess": "Connection successful!",
    "api.connectionFailed": "Connection failed",
    "api.testing": "Testing...",

    // Dashboard
    "dashboard.title": "Dashboard",
    "dashboard.url": "Dashboard URL",
    "dashboard.urlHelp": "The URL of your Web Scraping Platform dashboard",

    // Notifications
    "notifications.title": "Notifications",
    "notifications.enable": "Enable browser notifications",
    "notifications.enableHelp": "Get notified when tasks complete or fail",
    "notifications.onSuccess": "Notify on successful extraction",
    "notifications.onError": "Notify on errors",

    // Appearance
    "appearance.title": "Appearance",
    "appearance.themeMode": "Theme Mode",
    "appearance.light": "Light",
    "appearance.dark": "Dark",
    "appearance.auto": "Auto",
    "appearance.autoHelp": "Auto mode follows your system preferences",

    // Language
    "language.title": "Language",
    "language.select": "Select Language",
    "language.english": "English",
    "language.arabic": "العربية",

    // Extraction Settings
    "extraction.title": "Extraction Settings",
    "extraction.autoExtract": "Auto-extract data on page load",
    "extraction.autoExtractHelp":
      "Automatically extract product data when visiting e-commerce pages",
    "extraction.includeMetadata": "Include metadata in extraction",
    "extraction.includeMetadataHelp":
      "Extract additional metadata like Open Graph and Schema.org data",

    // Bulk Scraping Settings
    "bulk.title": "Bulk Scraping Settings",
    "bulk.timeout": "Timeout (seconds)",
    "bulk.timeoutHelp": "Request timeout for each URL (5-300 seconds)",
    "bulk.rateLimit": "Rate Limit (per minute)",
    "bulk.rateLimitHelp": "Maximum requests per minute (1-60)",
    "bulk.maxRetries": "Max Retries",
    "bulk.maxRetriesHelp": "Maximum retry attempts for failed URLs (0-10)",
    "bulk.delay": "Delay Between Jobs (seconds)",
    "bulk.delayHelp": "Delay between processing each URL (0-60 seconds)",

    // System Health
    "health.title": "System Health",
    "health.checking": "Checking system status...",
    "health.unavailable": "Unable to connect to API",
    "health.proxy": "Proxy",
    "health.redis": "Redis",
    "health.database": "Database",
    "health.workers": "Workers",

    // About
    "about.title": "About",
    "about.version": "Version:",
    "about.developer": "Developer:",
    "about.location": "Location:",
    "about.github": "View on GitHub",

    // Buttons
    "buttons.save": "Save Settings",
    "buttons.reset": "Reset to Defaults",
    "buttons.resetConfirm":
      "Are you sure you want to reset all settings to defaults?",

    // Messages
    "messages.saved": "Settings saved successfully!",
    "messages.autoSaved": "Auto-saved ",
    "messages.reset": "Settings reset to defaults",
    "messages.error": "An error occurred while loading settings",
    "messages.saveFailed": "Failed to save settings",
    "messages.loadFailed": "Failed to load settings",
    "messages.resetSuccess": "Settings reset to defaults",
    "messages.resetFailed": "Failed to reset settings",

    // Popup
    "popup.title": "Web Scraping Platform",
    "popup.version": "v1.0.0",
    "popup.settings": "Settings",
    "popup.systemHealth": "System Health",
    "popup.loading": "Loading...",
    "popup.scrapePage": "Scrape Page",
    "popup.dashboard": "Dashboard",
    "popup.recentTasks": "Recent Tasks",
    "popup.autoRefresh": "(5s)",
    "popup.noRecentTasks": "No recent tasks",
    "popup.refresh": "Refresh tasks list now",
    "popup.sendToQueue": "Send current page URL to scraping queue",
    "popup.openDashboard": "Open the main dashboard",
    "popup.bulkSendTabs": "Bulk Send All Tabs",
    "popup.bulkSendAllTabs": "Send all open tabs to scraping queue",
    "popup.bulkSendSuccess": "{0} tabs sent to scraping queue successfully",
    "popup.bulkSendFailed": "Failed to send tabs to scraping queue",
    "popup.noValidTabs": "No valid tabs found to send",
    "popup.selectTabs": "Select Tabs",
    "popup.sendAll": "Send All",
    "popup.selectSpecificTabs": "Select specific tabs to send",
    "popup.selectTabsToSend": "Select Tabs to Send",
    "popup.selectAll": "Select All",
    "popup.deselectAll": "Deselect All",
    "popup.tabsSelected": "{0} selected",
    "popup.cancel": "Cancel",
    "popup.sendSelected": "Send Selected",
    "popup.close": "Close",

    // Notifications
    "notifications.success": "Success!",
    "notifications.error": "Error",

    // Task Status
    "status.completed": "completed",
    "status.running": "running",
    "status.processing": "processing",
    "status.pending": "pending",
    "status.failed": "failed",

    // Time
    "time.justNow": "Just now",
    "time.minutesAgo": "{0}m ago",
    "time.hoursAgo": "{0}h ago",
    "time.daysAgo": "{0}d ago",
    "time.urls": "URLs",
  },
  ar: {
    // Header
    "header.title": "إعدادات الإضافة WSP",
    "header.subtitle": "قم بتكوين ملحق منصة استخراج البيانات من الويب",
    "header.version": "الإصدار 1.0.0",

    // API Configuration
    "api.title": "إعدادات API",
    "api.baseUrl": "رابط API الأساسي",
    "api.baseUrlHelp":
      "الرابط الأساسي لواجهة برمجة تطبيقات منصة استخراج البيانات",
    "api.apiKey": "مفتاح API (اختياري)",
    "api.apiKeyPlaceholder": "أدخل مفتاح API هنا",
    "api.apiKeyHelp":
      "إذا كانت واجهة برمجة التطبيقات تتطلب مصادقة، أدخل مفتاح API هنا",
    "api.testConnection": "اختبار الاتصال",
    "api.connectionSuccess": "تم الاتصال بنجاح!",
    "api.connectionFailed": "فشل الاتصال",
    "api.testing": "جاري الاختبار...",

    // Dashboard
    "dashboard.title": "لوحة التحكم",
    "dashboard.url": "رابط لوحة التحكم",
    "dashboard.urlHelp": "رابط لوحة تحكم منصة استخراج البيانات",

    // Notifications
    "notifications.title": "الإشعارات",
    "notifications.enable": "تفعيل إشعارات المتصفح",
    "notifications.enableHelp": "احصل على إشعارات عند اكتمال المهام أو فشلها",
    "notifications.onSuccess": "إشعار عند نجاح الاستخراج",
    "notifications.onError": "إشعار عند حدوث أخطاء",

    // Appearance
    "appearance.title": "المظهر",
    "appearance.themeMode": "وضع السمة",
    "appearance.light": "فاتح",
    "appearance.dark": "داكن",
    "appearance.auto": "تلقائي",
    "appearance.autoHelp": "الوضع التلقائي يتبع تفضيلات النظام",

    // Language
    "language.title": "اللغة",
    "language.select": "اختر اللغة",
    "language.english": "English",
    "language.arabic": "العربية",

    // Extraction Settings
    "extraction.title": "إعدادات الاستخراج",
    "extraction.autoExtract": "استخراج البيانات تلقائياً عند تحميل الصفحة",
    "extraction.autoExtractHelp":
      "استخراج بيانات المنتجات تلقائياً عند زيارة صفحات التجارة الإلكترونية",
    "extraction.includeMetadata": "تضمين البيانات الوصفية في الاستخراج",
    "extraction.includeMetadataHelp":
      "استخراج بيانات وصفية إضافية مثل Open Graph و Schema.org",

    // Bulk Scraping Settings
    "bulk.title": "إعدادات الاستخراج الجماعي",
    "bulk.timeout": "مهلة الانتظار (ثانية)",
    "bulk.timeoutHelp": "مهلة انتظار الطلب لكل رابط (5-300 ثانية)",
    "bulk.rateLimit": "الحد الأقصى للطلبات (في الدقيقة)",
    "bulk.rateLimitHelp": "الحد الأقصى للطلبات في الدقيقة (1-60)",
    "bulk.maxRetries": "الحد الأقصى لإعادة المحاولة",
    "bulk.maxRetriesHelp": "الحد الأقصى لإعادة محاولة الروابط الفاشلة (0-10)",
    "bulk.delay": "التأخير بين المهام (ثانية)",
    "bulk.delayHelp": "التأخير بين معالجة كل رابط (0-60 ثانية)",

    // System Health
    "health.title": "حالة النظام",
    "health.checking": "جاري فحص حالة النظام...",
    "health.unavailable": "تعذر الاتصال بـ API",
    "health.proxy": "البروكسي",
    "health.redis": "ريديس",
    "health.database": "قاعدة البيانات",
    "health.workers": "العمال",

    // About
    "about.title": "حول",
    "about.version": "الإصدار:",
    "about.developer": "المطور:",
    "about.location": "الموقع:",
    "about.github": "عرض على GitHub",

    // Buttons
    "buttons.save": "حفظ الإعدادات",
    "buttons.reset": "إعادة تعيين إلى الافتراضي",
    "buttons.resetConfirm":
      "هل أنت متأكد من إعادة تعيين جميع الإعدادات إلى الافتراضي؟",

    // Messages
    "messages.saved": "تم حفظ الإعدادات بنجاح!",
    "messages.autoSaved": "تم الحفظ تلقائياً ✓",
    "messages.saveFailed": "فشل حفظ الإعدادات",
    "messages.loadFailed": "فشل تحميل الإعدادات",
    "messages.resetSuccess": "تم إعادة تعيين الإعدادات إلى الافتراضي",
    "messages.resetFailed": "فشل إعادة تعيين الإعدادات",

    // Popup
    "popup.title": "Web Scraping Platform",
    "popup.version": "الإصدار 1.0.0",
    "popup.settings": "الإعدادات",
    "popup.systemHealth": "حالة النظام",
    "popup.loading": "جاري التحميل...",
    "popup.scrapePage": "استخراج الصفحة",
    "popup.dashboard": "لوحة التحكم",
    "popup.recentTasks": "المهام الأخيرة",
    "popup.autoRefresh": "(5 ث)",
    "popup.noRecentTasks": "لا توجد مهام حديثة",
    "popup.refresh": "تحديث قائمة المهام الآن",
    "popup.sendToQueue": "إرسال رابط الصفحة الحالية لقائمة الاستخراج",
    "popup.openDashboard": "فتح لوحة التحكم الرئيسية",
    "popup.bulkSendTabs": "إرسال جماعي لكل التابات",
    "popup.bulkSendAllTabs": "إرسال كل التابات المفتوحة لقائمة الاستخراج",
    "popup.bulkSendSuccess": "تم إرسال {0} تاب لقائمة الاستخراج بنجاح",
    "popup.bulkSendFailed": "فشل إرسال التابات لقائمة الاستخراج",
    "popup.noValidTabs": "لا توجد تابات صالحة للإرسال",
    "popup.selectTabs": "اختر تابات",
    "popup.sendAll": "إرسال الكل",
    "popup.selectSpecificTabs": "اختر تابات معينة للإرسال",
    "popup.selectTabsToSend": "اختر التابات للإرسال",
    "popup.selectAll": "تحديد الكل",
    "popup.deselectAll": "إلغاء التحديد",
    "popup.tabsSelected": "{0} محدد",
    "popup.cancel": "إلغاء",
    "popup.sendSelected": "إرسال المحدد",
    "popup.close": "إغلاق",

    // Notifications
    "notifications.success": "نجح!",
    "notifications.error": "خطأ",

    // Task Status
    "status.completed": "مكتمل",
    "status.running": "قيد التشغيل",
    "status.processing": "قيد المعالجة",
    "status.pending": "قيد الانتظار",
    "status.failed": "فشل",

    // Time
    "time.justNow": "الآن",
    "time.minutesAgo": "منذ {0} دقيقة",
    "time.hoursAgo": "منذ {0} ساعة",
    "time.daysAgo": "منذ {0} يوم",
    "time.urls": "روابط",
  },
};

// Translation helper with placeholder support
function t(key, locale = "en", ...args) {
  let text = translations[locale]?.[key] || translations.en[key] || key;

  // Replace placeholders {0}, {1}, etc.
  args.forEach((arg, index) => {
    text = text.replace(`{${index}}`, arg);
  });

  return text;
}

// Get current locale from storage
async function getCurrentLocale() {
  try {
    const result = await chrome.storage.sync.get(["locale"]);
    return result.locale || "en";
  } catch (error) {
    console.error("Error getting locale:", error);
    return "en";
  }
}

// Set locale
async function setLocale(locale) {
  try {
    await chrome.storage.sync.set({ locale });
    return true;
  } catch (error) {
    console.error("Error setting locale:", error);
    return false;
  }
}

// Apply RTL if needed
function applyRTL(locale) {
  if (locale === "ar") {
    document.documentElement.setAttribute("dir", "rtl");
    document.documentElement.setAttribute("lang", "ar");
  } else {
    document.documentElement.setAttribute("dir", "ltr");
    document.documentElement.setAttribute("lang", "en");
  }
}

// Export for use in other files
if (typeof module !== "undefined" && module.exports) {
  module.exports = { translations, t, getCurrentLocale, setLocale, applyRTL };
}
