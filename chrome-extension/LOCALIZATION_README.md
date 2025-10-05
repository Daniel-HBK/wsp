# Chrome Extension Localization

## Overview

The Chrome Extension now supports full localization with English and Arabic languages, including RTL (Right-to-Left) support for Arabic.

## Features

### Supported Languages

- **English (en)** - Default language
- **Arabic (ar)** - Full RTL support

### What's Localized

1. **Header Section**

   - Extension title
   - Subtitle
   - Version badge

2. **API Configuration**

   - Section title
   - Field labels
   - Help text
   - Connection test button and messages

3. **Dashboard Settings**

   - Section title
   - URL field label and help text

4. **Notifications**

   - All notification settings and labels

5. **Appearance**

   - Theme selection (Light/Dark/Auto)
   - Theme help text

6. **Language Selector**

   - New section for language selection
   - Live language switching

7. **Extraction Settings**

   - All extraction-related settings

8. **System Health**

   - Section title
   - Service names (Proxy, Redis, Database, Workers)
   - Status messages

9. **About Section**

   - All about information labels

10. **Buttons & Messages**
    - Save/Reset buttons
    - Success/Error messages
    - Confirmation dialogs

## How It Works

### Translation System

- **File**: `locales.js`
- **Function**: `t(key, locale)` - Translates a key to the specified locale
- **Storage**: Locale preference stored in `chrome.storage.sync`

### RTL Support

- Automatically applies `dir="rtl"` to `<html>` when Arabic is selected
- CSS rules in `styles.css` handle RTL layout adjustments
- Flexbox direction reversal for proper RTL display

### Dynamic Updates

- Language changes apply immediately without page reload
- All text elements with `data-i18n` attribute are automatically translated
- Health status updates respect current locale

## Usage

### Adding New Translations

1. **Add to locales.js**:

```javascript
const translations = {
  en: {
    "your.key": "Your English Text",
  },
  ar: {
    "your.key": "النص العربي الخاص بك",
  },
};
```

2. **Add data-i18n attribute to HTML**:

```html
<h2 data-i18n="your.key">Your English Text</h2>
```

3. **Use in JavaScript**:

```javascript
const text = t("your.key", currentLocale);
```

## File Structure

```
chrome-extension/
├── locales.js           # Translation data and helper functions
├── options.html         # HTML with data-i18n attributes
├── options.js           # Localization logic
└── styles.css           # RTL-specific styles
```

## RTL Styling

Key CSS rules for RTL support:

```css
[dir="rtl"] body {
  text-align: right;
}

[dir="rtl"] .flex {
  flex-direction: row-reverse;
}
```

## Testing

1. Open extension options page
2. Navigate to "Language" section
3. Select Arabic (العربية)
4. Verify:
   - All text is translated
   - Layout flows right-to-left
   - Icons and buttons are properly positioned
   - Health status shows Arabic service names

## Future Enhancements

- Add more languages (French, Spanish, etc.)
- Context-aware translations
- Pluralization support
- Date/time formatting per locale
- Number formatting per locale
