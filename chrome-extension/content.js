// Content script for extracting product data from web pages

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractData') {
    const data = extractProductData();
    sendResponse({ data });
  }
  return true;
});

// Extract product data from current page
function extractProductData() {
  const data = {
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString()
  };

  // Try to extract product-specific information
  // This is a generic extractor - can be customized for specific sites

  // Extract meta tags
  const metaTags = extractMetaTags();
  Object.assign(data, metaTags);

  // Try Schema.org structured data
  const schemaData = extractSchemaData();
  if (schemaData) {
    Object.assign(data, schemaData);
  }

  // Try Open Graph data
  const ogData = extractOpenGraphData();
  if (ogData) {
    Object.assign(data, ogData);
  }

  // Generic selectors (common e-commerce patterns)
  const genericData = extractGenericData();
  Object.assign(data, genericData);

  return data;
}

// Extract meta tags
function extractMetaTags() {
  const data = {};
  const metaTags = document.querySelectorAll('meta');
  
  metaTags.forEach(tag => {
    const name = tag.getAttribute('name') || tag.getAttribute('property');
    const content = tag.getAttribute('content');
    
    if (name && content) {
      data[name] = content;
    }
  });
  
  return data;
}

// Extract Schema.org structured data (JSON-LD)
function extractSchemaData() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  
  for (const script of scripts) {
    try {
      const json = JSON.parse(script.textContent);
      
      // Look for Product schema
      if (json['@type'] === 'Product' || json['@type'] === 'http://schema.org/Product') {
        return {
          name: json.name,
          description: json.description,
          price: json.offers?.price || json.offers?.[0]?.price,
          currency: json.offers?.priceCurrency || json.offers?.[0]?.priceCurrency,
          availability: json.offers?.availability || json.offers?.[0]?.availability,
          image: json.image || json.image?.[0],
          brand: json.brand?.name,
          sku: json.sku,
          gtin: json.gtin,
          rating: json.aggregateRating?.ratingValue,
          reviewCount: json.aggregateRating?.reviewCount
        };
      }
    } catch (e) {
      console.error('Error parsing JSON-LD:', e);
    }
  }
  
  return null;
}

// Extract Open Graph data
function extractOpenGraphData() {
  const data = {};
  const ogTags = document.querySelectorAll('meta[property^="og:"]');
  
  ogTags.forEach(tag => {
    const property = tag.getAttribute('property').replace('og:', '');
    const content = tag.getAttribute('content');
    
    if (property && content) {
      data[property] = content;
    }
  });
  
  return Object.keys(data).length > 0 ? data : null;
}

// Extract data using generic selectors
function extractGenericData() {
  const data = {};

  // Common product name selectors
  const nameSelectors = [
    'h1[itemprop="name"]',
    '[itemprop="name"]',
    '.product-title',
    '.product-name',
    '#productTitle',
    'h1.product',
    'h1'
  ];
  
  for (const selector of nameSelectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent.trim()) {
      data.name = element.textContent.trim();
      break;
    }
  }

  // Common price selectors
  const priceSelectors = [
    '[itemprop="price"]',
    '.price',
    '.product-price',
    '#priceblock_ourprice',
    '[data-price]',
    '.current-price'
  ];
  
  for (const selector of priceSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      const priceText = element.textContent.trim() || element.getAttribute('content') || element.getAttribute('data-price');
      if (priceText) {
        data.price = extractPrice(priceText);
        break;
      }
    }
  }

  // Common image selectors
  const imageSelectors = [
    'img[itemprop="image"]',
    '.product-image img',
    '#landingImage',
    'img.product',
    'meta[property="og:image"]'
  ];
  
  for (const selector of imageSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      data.image = element.getAttribute('src') || element.getAttribute('content');
      if (data.image) break;
    }
  }

  // Common description selectors
  const descriptionSelectors = [
    '[itemprop="description"]',
    '.product-description',
    '#productDescription',
    'meta[name="description"]'
  ];
  
  for (const selector of descriptionSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      data.description = element.textContent.trim() || element.getAttribute('content');
      if (data.description) break;
    }
  }

  return data;
}

// Extract numeric price from text
function extractPrice(text) {
  // Remove currency symbols and extract numbers
  const match = text.match(/[\d,]+\.?\d*/);
  if (match) {
    return parseFloat(match[0].replace(/,/g, ''));
  }
  return null;
}

// Notify background script that content script is ready
chrome.runtime.sendMessage({ action: 'contentScriptReady' });
