# 🚀 Chrome Extension - Quick Start Guide

Get up and running with the Web Scraping Platform Chrome extension in 5 minutes!

## ⚡ Quick Installation

### 1. Load Extension (1 minute)

```bash
# Open Chrome and navigate to:
chrome://extensions/

# Steps:
1. Enable "Developer mode" (toggle top-right)
2. Click "Load unpacked"
3. Select: /Applications/XAMPP/xamppfiles/htdocs/wsp/web/chrome-extension
4. Done! ✓
```

### 2. Configure (2 minutes)

1. **Click the extension icon** in your toolbar
2. **Click settings (⚙️) icon**
3. **Enter your API settings:**
   - API Base URL: `http://localhost:8000/api/v1`
   - Dashboard URL: `http://localhost:3000`
4. **Click "Test Connection"** - Should show ✓ Connected
5. **Click "Save Settings"**

### 3. Test It! (2 minutes)

**Try extracting product data:**

1. Go to any e-commerce product page (e.g., Amazon, eBay)
2. Click the extension icon
3. Click **"Extract & Send"**
4. 🎉 Notification appears - Data sent successfully!
5. Check your dashboard to see the result

---

## 🎯 Main Features

### Quick Actions

| Action             | What It Does                      | When to Use                         |
| ------------------ | --------------------------------- | ----------------------------------- |
| **Extract & Send** | Extracts product data + sends URL | Product pages with structured data  |
| **Send URL Only**  | Queues URL for scraping           | Any page, backend will extract data |
| **Open Dashboard** | Opens your dashboard              | View all tasks and products         |

### Context Menu

Right-click anywhere on a page:

- **Extract Product Data** - Quick extraction
- **Send to Web Scraper** - Quick URL submission

---

## 📊 What Gets Extracted?

The extension automatically detects:

✅ **Product Name/Title**  
✅ **Price & Currency**  
✅ **Product Description**  
✅ **Images**  
✅ **Brand**  
✅ **SKU/Product ID**  
✅ **Availability** (in stock, etc.)  
✅ **Ratings & Reviews**  
✅ **All metadata** (Open Graph, Schema.org)

---

## 🎨 UI Overview

### Popup Interface

```
┌─────────────────────────────┐
│   Platform          ⚙️   │ ← Settings
├─────────────────────────────┤
│ Connection: ● Connected     │ ← Status
│                             │
│ Current Page:               │
│ 🔗 example.com/product/123  │
│ 📄 Product Name             │
├─────────────────────────────┤
│ [Extract & Send]            │ ← Main actions
│ [Send URL Only]             │
│ [Open Dashboard]            │
├─────────────────────────────┤
│ Recent Tasks       🔄       │
│ ┌─────────────────────────┐ │
│ │ #42 • completed • 5m ago│ │
│ │ 10 URLs                 │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

---

## 🔧 Common Use Cases

### Use Case 1: Single Product Extraction

**Scenario:** You found a product and want to extract its data

1. Navigate to the product page
2. Click extension icon
3. Click "Extract & Send"
4. ✓ Done! Check dashboard for results

### Use Case 2: Bulk URL Collection

**Scenario:** Browsing multiple products to scrape later

1. Visit each product page
2. Click extension icon → "Send URL Only"
3. Repeat for all products
4. All URLs queued for batch processing

### Use Case 3: Monitor Scraping Progress

**Scenario:** Check status of your scraping tasks

1. Click extension icon
2. View "Recent Tasks" section
3. See real-time status updates
4. Click "Open Dashboard" for details

---

## 💡 Pro Tips

### Tip 1: Pin the Extension

Pin the extension icon to your toolbar for quick access:

- Click the puzzle icon 🧩 in Chrome
- Find "Web Scraping Platform"
- Click the pin 📌

### Tip 2: Keyboard Shortcuts

Set up keyboard shortcuts for faster access:

1. Go to `chrome://extensions/shortcuts`
2. Find "Web Scraping Platform"
3. Set custom shortcuts (e.g., `Ctrl+Shift+E` for extract)

### Tip 3: Use Context Menu

Right-click is faster than opening the popup:

- Right-click → "Extract Product Data"
- Works on any page!

### Tip 4: Monitor with Badge

The extension shows active task count on the icon badge:

- Blue badge = tasks in progress
- No badge = all clear

### Tip 5: Batch Processing

Open multiple product pages in tabs, then:

1. Go to each tab
2. Quick extract with right-click
3. All queued automatically

---

## ⚠️ Troubleshooting

### "Disconnected" Status

**Quick Fix:**

```bash
# Check if backend is running
docker-compose ps backend

# If not running, start it
docker-compose up -d backend

# Refresh extension
chrome://extensions/ → Click refresh icon
```

### No Data Extracted

**Possible Causes:**

1. Page doesn't have structured product data
   - **Solution:** Use "Send URL Only" instead
2. Content script not loaded
   - **Solution:** Refresh the page and try again
3. Page uses dynamic loading
   - **Solution:** Wait for page to fully load

### Can't Find Extension Icon

**Solution:**

1. Click puzzle icon 🧩 in Chrome toolbar
2. Find "Web Scraping Platform"
3. Click pin 📌 to keep it visible

---

## 🎓 Learning Path

### Beginner (Day 1)

- ✅ Install extension
- ✅ Configure settings
- ✅ Extract your first product
- ✅ View in dashboard

### Intermediate (Week 1)

- ✅ Use context menu shortcuts
- ✅ Understand extraction methods
- ✅ Configure notifications
- ✅ Batch process multiple URLs

### Advanced (Month 1)

- ✅ Customize API settings
- ✅ Add authentication
- ✅ Monitor task statistics
- ✅ Integrate with workflows

---

## 📈 Next Steps

After you're comfortable with the basics:

1. **📖 Read Full Documentation**

   - [README.md](README.md) - Complete features
   - [INSTALLATION.md](INSTALLATION.md) - Detailed setup

2. **🔧 Customize Settings**

   - Enable/disable notifications
   - Configure auto-extract
   - Set up API authentication

3. **🧪 Test Advanced Features**

   - Try different websites
   - Test metadata extraction
   - Explore context menu options

4. **📊 Monitor Performance**
   - Check extraction success rates
   - Review dashboard statistics
   - Optimize your workflow

---

## 🆘 Getting Help

### Quick Help

- Check console: Right-click icon → Inspect popup
- View logs: Click "service worker" in chrome://extensions/
- Test API: Click "Test Connection" in settings

### Documentation

- **Extension Docs:** [README.md](README.md)
- **API Docs:** [../../TECHNICAL_DOCUMENTATION.md](../../TECHNICAL_DOCUMENTATION.md)
- **Platform Guide:** [../../README.md](../../README.md)

### Support Channels

- 🐛 Report bugs on GitHub Issues
- 💬 Ask questions in project Discord
- 📧 Email support (if available)

---

## ✅ Success Checklist

Before you start scraping, verify:

- [ ] Extension loaded without errors
- [ ] Connection status shows "Connected"
- [ ] Test extraction works on a product page
- [ ] Dashboard opens correctly
- [ ] Recent tasks display properly
- [ ] Notifications appear (if enabled)
- [ ] Context menu items visible

---

## 🎉 You're Ready!

The extension is now configured and ready to use. Start by:

1. **Find a product page** (Amazon, eBay, any e-commerce site)
2. **Click the extension icon**
3. **Click "Extract & Send"**
4. **Check your dashboard** to see the results

**Happy scraping! 🕷️**

---

**Made with ❤️ by Daniel (داني) in Cairo, Egypt 🇪🇬**
