# 📦 Chrome Extension - Installation Guide

## Quick Start

### Prerequisites

Before installing the extension, ensure:

1. ✅ Your Web Scraping Platform backend is running (default: `http://localhost:8000`)
2. ✅ Your frontend dashboard is accessible (default: `http://localhost:3000`)
3. ✅ Chrome browser version 88 or higher
4. ✅ Extension icons are generated (see below)

---

## Step 1: Generate Icons

The extension requires three icon sizes. You have two options:

### Option A: Use Provided Script (Recommended)

```bash
cd web/chrome-extension
node generate-icons.js
```

This will create placeholder icons in the `icons/` directory.

### Option B: Manual Creation

Create three PNG files with your logo:

- `icons/icon16.png` (16x16 pixels)
- `icons/icon48.png` (48x48 pixels)
- `icons/icon128.png` (128x128 pixels)

**Design Tips:**

- Use a simple, recognizable design
- Ensure good visibility at 16x16 size
- Use transparent background
- Match your brand colors

---

## Step 2: Load Extension in Chrome

### Development Mode

1. **Open Chrome Extensions Page**

   - Navigate to `chrome://extensions/`
   - Or: Menu → More Tools → Extensions

2. **Enable Developer Mode**

   - Toggle the **Developer mode** switch in the top-right corner

3. **Load the Extension**

   - Click the **Load unpacked** button
   - Navigate to `/Applications/XAMPP/xamppfiles/htdocs//web/chrome-extension`
   - Click **Select Folder**

4. **Verify Installation**
   - The extension card should appear
   - Check that there are no errors
   - The extension icon should appear in your toolbar

### Pin to Toolbar

1. Click the **Extensions** puzzle icon in Chrome toolbar
2. Find **Web Scraping Platform**
3. Click the **pin** icon to keep it visible

---

## Step 3: Configure Extension

### Initial Configuration

1. **Click the Extension Icon**

   - Look for the icon in your toolbar
   - The popup will open

2. **Open Settings**

   - Click the settings (⚙️) icon in the popup
   - Or right-click extension icon → Options

3. **Configure API Settings**

   ```
   API Base URL: http://localhost:8000/api/v1
   Dashboard URL: http://localhost:3000
   ```

4. **Test Connection**

   - Click **Test Connection** button
   - Verify "Connection successful" message
   - If it fails, check:
     - Backend server is running: `docker-compose ps backend`
     - URL is correct
     - No firewall blocking

5. **Configure Preferences**

   - Enable/disable notifications
   - Set auto-extract preferences
   - Enable metadata extraction

6. **Save Settings**
   - Click **Save Settings**
   - Confirmation message should appear

---

## Step 4: Test the Extension

### Test 1: Connection Status

1. Click the extension icon
2. Check "Connection Status" shows "Connected" (green)
3. Current page URL should be displayed

### Test 2: Extract Data

1. Navigate to any e-commerce product page (e.g., Amazon)
2. Click the extension icon
3. Click **Extract & Send**
4. Notification should appear confirming success
5. Check your dashboard to see the task

### Test 3: Send URL Only

1. Navigate to any product page
2. Click the extension icon
3. Click **Send URL Only**
4. Verify task appears in "Recent Tasks"

### Test 4: Context Menu

1. Right-click anywhere on a product page
2. Look for **Extract Product Data** in context menu
3. Click it and verify notification

### Test 5: Dashboard Access

1. Click the extension icon
2. Click **Open Dashboard**
3. New tab should open with your dashboard

---

## Troubleshooting

### Extension Won't Load

**Error: "Manifest file is missing or unreadable"**

- Verify `manifest.json` exists in the extension directory
- Check file permissions
- Ensure JSON is valid (no syntax errors)

**Error: "Icons not found"**

- Generate icons using the script
- Or manually create icon files
- Verify icons directory exists

**Error: Service worker registration failed**

- Check `background.js` for syntax errors
- Look at console errors (click "service worker" link)
- Try reloading the extension

### Connection Issues

**"Disconnected" Status**

1. **Check Backend Server**

   ```bash
   docker-compose ps backend
   curl http://localhost:8000/api/v1/health
   ```

2. **Check API URL**

   - Open extension settings
   - Verify API Base URL is correct
   - Should include `/api/v1` at the end

3. **Check CORS**

   - Backend must allow `chrome-extension://` origins
   - Or configure CORS to allow all origins in development

4. **Check Console**
   - Right-click extension icon → Inspect popup
   - Look for error messages in Console tab

### Extraction Not Working

**No Data Extracted**

- Some pages may not have structured product data
- Try "Send URL Only" instead
- Check browser console for JavaScript errors
- The content script may need to be updated for specific sites

**Partial Data**

- Extension uses best-effort extraction
- Some fields may not be available on all sites
- Server-side scraping may extract more data

### Notifications Not Appearing

1. **Check Chrome Permissions**

   - Chrome Settings → Privacy and security → Site Settings → Notifications
   - Ensure notifications are allowed

2. **Check Extension Settings**

   - Open extension options
   - Verify "Enable browser notifications" is checked

3. **Check Extension Permissions**
   - Go to `chrome://extensions/`
   - Click Details on extension
   - Verify "Notifications" permission is granted

---

## Advanced Configuration

### Custom API Endpoint

If your API is hosted remotely:

1. Open extension settings
2. Update API Base URL: `https://your-domain.com/api/v1`
3. Add API key if required
4. Test connection
5. Update host_permissions in manifest.json if needed:
   ```json
   "host_permissions": [
     "https://your-domain.com/*"
   ]
   ```

### Authentication

If your API requires authentication:

1. Open extension settings
2. Enter your API Key
3. Save settings
4. The key will be sent in the `Authorization` header as `Bearer <token>`

### Proxy Configuration

If using a proxy:

1. Configure proxy in Chrome settings (system-wide)
2. Or configure in your API backend
3. Extension will use Chrome's proxy settings

---

## Updating the Extension

When you update the extension code:

1. Go to `chrome://extensions/`
2. Find **Web Scraping Platform**
3. Click the **refresh** icon (🔄)
4. Test your changes

---

## Uninstalling

To remove the extension:

1. Go to `chrome://extensions/`
2. Find **Web Scraping Platform**
3. Click **Remove**
4. Confirm removal
5. Your settings will be deleted

---

## Development Mode

### Hot Reload

Changes to HTML/CSS are loaded automatically. For JavaScript changes:

1. Save your changes
2. Go to `chrome://extensions/`
3. Click refresh on the extension
4. Close and reopen any affected pages

### Debugging

**Popup Debugging:**

```
Right-click extension icon → Inspect popup
```

**Background Script Debugging:**

```
chrome://extensions/ → Click "service worker" link
```

**Content Script Debugging:**

```
Open DevTools on any page → Console tab
```

**Storage Inspection:**

```
DevTools → Application → Storage → Extension storage
```

### Viewing Logs

All extension activity is logged to the console:

- Popup: Right-click icon → Inspect
- Background: Click service worker link
- Content: DevTools console on any page

---

## Production Build

For production deployment:

1. **Update manifest.json**

   - Remove `http://localhost` from host_permissions
   - Add your production domain

2. **Update default URLs**

   - In options.html, update default API URL
   - Update dashboard URL

3. **Create Icons**

   - Use high-quality branded icons
   - Ensure proper sizing and format

4. **Create ZIP Package**

   ```bash
   cd web/chrome-extension
   zip -r -extension.zip . -x "*.git*" -x "node_modules/*" -x "*.md"
   ```

5. **Test Thoroughly**

   - Test all features
   - Test on different websites
   - Test error scenarios

6. **Submit to Chrome Web Store**
   - Create developer account ($5 fee)
   - Upload ZIP file
   - Fill in store listing details
   - Submit for review

---

## Getting Help

### Check Logs

1. Extension popup console
2. Background service worker console
3. Browser console on pages
4. Backend API logs

### Common Issues

- Review troubleshooting section above
- Check GitHub issues
- Ask in project Discord/Slack

### Report Bugs

When reporting bugs, include:

- Chrome version
- Extension version
- Console error messages
- Steps to reproduce
- Expected vs actual behavior

---

## Next Steps

After installation:

1. ✅ Test on various e-commerce sites
2. ✅ Configure your preferred settings
3. ✅ Set up keyboard shortcuts (chrome://extensions/shortcuts)
4. ✅ Review extraction results in dashboard
5. ✅ Customize for your specific use case

---

**Happy Scraping! 🕷️**

For more help, see:

- [README.md](README.md) - Full documentation
- [Main Project Docs](../../README.md) - Platform documentation
- [API Documentation](../../TECHNICAL_DOCUMENTATION.md) - API specs
