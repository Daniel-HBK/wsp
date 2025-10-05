# 🕷️ Web Scraping Platform - Chrome Extension

A powerful Chrome extension for extracting product data and managing web scraping tasks directly from your browser.

## ✨ Features

### 🎯 Core Features

- **Quick URL Submission**: Send any URL to your scraping platform with one click
- **Smart Data Extraction**: Automatically extract product information from e-commerce pages
- **Real-time Task Monitoring**: View and track recent scraping tasks
- **Connection Status**: Live API connection indicator
- **Context Menu Integration**: Right-click any page or link to scrape

### 🔧 Advanced Features

- **Auto-detection**: Recognizes product pages automatically
- **Multiple Extraction Methods**:
  - Schema.org structured data (JSON-LD)
  - Open Graph metadata
  - Meta tags
  - Generic selectors for common e-commerce patterns
- **Notification System**: Get notified when tasks complete or fail
- **Configurable Settings**: Customize API endpoint, notifications, and extraction behavior

## 📦 Installation

### Method 1: Load Unpacked (Development)

1. **Clone or download** the extension files to your computer
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **Load unpacked**
5. Select the `web/chrome-extension` directory
6. The extension icon should appear in your toolbar

### Method 2: Chrome Web Store (Coming Soon)

Once published, you'll be able to install directly from the Chrome Web Store.

## ⚙️ Configuration

### Initial Setup

1. Click the extension icon in your toolbar
2. Click the settings (⚙️) icon
3. Configure the following:

#### Required Settings

- **API Base URL**: Your backend API endpoint (default: `http://localhost:8000/api/v1`)
- **Dashboard URL**: Your frontend dashboard (default: `http://localhost:3000`)

#### Optional Settings

- **API Key**: If your API requires authentication
- **Notifications**: Enable/disable browser notifications
- **Auto-extract**: Automatically extract data on page load
- **Include Metadata**: Extract additional metadata

### Testing Connection

1. In the settings page, click **Test Connection**
2. Verify that the connection is successful
3. If connection fails:
   - Check that your backend server is running
   - Verify the API URL is correct
   - Check CORS settings on your backend

## 🚀 Usage

### Extract Product Data

#### Method 1: Extension Popup

1. Navigate to a product page (e.g., Amazon, eBay, Shopify stores)
2. Click the extension icon
3. Click **Extract & Send**
4. Data will be extracted and sent to your scraping platform

#### Method 2: Context Menu

1. Right-click anywhere on a product page
2. Select **Extract Product Data**
3. Confirmation notification will appear

### Send URL Only

If you just want to queue a URL for scraping without immediate extraction:

1. Click the extension icon
2. Click **Send URL Only**
3. The current page URL will be added to the scraping queue

### Monitor Tasks

View your recent scraping tasks directly in the popup:

- Task ID and status (pending, processing, completed, failed)
- Number of URLs in each task
- Time since creation
- Click the refresh icon to update the list

### Open Dashboard

Click **Open Dashboard** to quickly access your web scraping platform's full interface.

## 🎨 Supported Data Extraction

The extension automatically detects and extracts:

### Product Information

- **Name/Title**: Product name or title
- **Price**: Current price and currency
- **Description**: Product description
- **Images**: Product images and thumbnails
- **Brand**: Product brand or manufacturer
- **SKU/GTIN**: Product identifiers
- **Availability**: In stock, out of stock, etc.
- **Rating**: Average rating and review count

### Metadata

- Open Graph tags (og:title, og:image, etc.)
- Schema.org structured data (Product, Offer schemas)
- Meta tags (description, keywords, etc.)
- Custom product attributes

### Supported Sites

The extension uses multiple extraction strategies and works with:

- **Amazon** and similar marketplaces
- **Shopify** stores
- **WooCommerce** sites
- **Magento** stores
- **Custom e-commerce** platforms
- Any site with **Schema.org** markup
- Any site with **Open Graph** tags

## 🔐 Permissions

The extension requires the following permissions:

- **activeTab**: Access the current tab to extract data
- **storage**: Save your settings and preferences
- **notifications**: Show notifications for task updates
- **scripting**: Inject content scripts for data extraction
- **host_permissions**: Access your API and any website for scraping

All permissions are used solely for the extension's functionality and no data is collected or sent to third parties.

## 🛠️ Development

### File Structure

```
chrome-extension/
├── manifest.json           # Extension manifest (Manifest V3)
├── popup.html             # Popup interface
├── popup.js               # Popup logic
├── options.html           # Settings page
├── options.js             # Settings logic
├── background.js          # Service worker
├── content.js             # Content script for extraction
├── api.js                 # API communication helper
├── styles.css             # Shared styles
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

### Building Icons

The extension requires three icon sizes:

- 16x16 pixels (toolbar icon)
- 48x48 pixels (extension management)
- 128x128 pixels (Chrome Web Store)

Use any graphics editor to create PNG icons with your logo.

### Testing

1. Make changes to any file
2. Go to `chrome://extensions/`
3. Click the refresh icon on your extension card
4. Test your changes

### Debugging

- **Popup**: Right-click the extension icon → Inspect popup
- **Background**: Go to `chrome://extensions/` → Click "service worker"
- **Content Script**: Open DevTools on any page, check Console for messages
- **Storage**: DevTools → Application → Storage → Extension storage

## 🔄 API Integration

The extension communicates with your backend API using the following endpoints:

### Health Check

```
GET /api/v1/health
```

### Get Tasks

```
GET /api/v1/tasks?limit=5
```

### Create Task

```
POST /api/v1/tasks
Body: {
  "type": "single",
  "urls": ["https://example.com/product/123"],
  "metadata": { ... }
}
```

### API Response Format

The extension expects responses in this format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

## 🐛 Troubleshooting

### Connection Failed

- Verify backend server is running
- Check API URL in settings
- Ensure CORS is properly configured
- Check browser console for errors

### No Data Extracted

- Some pages may not have structured data
- Try "Send URL Only" to queue for server-side scraping
- Check console for extraction errors
- Report unsupported sites for improvement

### Notifications Not Working

- Enable notifications in Chrome settings
- Check extension permissions
- Enable notifications in extension settings

### Extension Not Loading

- Ensure all files are present
- Check for JavaScript errors in console
- Try removing and reinstalling
- Verify Chrome version compatibility (88+)

## 📝 Version History

### Version 1.0.0 (Current)

- Initial release
- Product data extraction
- Task management
- Settings configuration
- Context menu integration
- Notification system

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This extension is part of the Web Scraping Platform project and follows the same license.

## 👥 Author

**Daniel Youssef**

## 🙏 Acknowledgments

- Chrome Extension APIs
- Schema.org community
- Open Graph Protocol
- All beta testers and contributors

---

For issues or questions, please open an issue on GitHub.
