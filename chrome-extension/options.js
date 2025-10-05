// Options page JavaScript

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("settingsForm");
  const statusMessage = document.getElementById("statusMessage");
  const testConnectionBtn = document.getElementById("testConnection");
  const connectionResult = document.getElementById("connectionResult");
  const resetBtn = document.getElementById("resetBtn");

  // Form fields
  const apiBaseUrl = document.getElementById("apiBaseUrl");
  const apiKey = document.getElementById("apiKey");
  const dashboardUrl = document.getElementById("dashboardUrl");
  const enableNotifications = document.getElementById("enableNotifications");
  const notifyOnSuccess = document.getElementById("notifyOnSuccess");
  const notifyOnError = document.getElementById("notifyOnError");
  const themeLight = document.getElementById("themeLight");
  const themeDark = document.getElementById("themeDark");
  const themeAuto = document.getElementById("themeAuto");
  const autoExtract = document.getElementById("autoExtract");
  const includeMetadata = document.getElementById("includeMetadata");
  const localeEn = document.getElementById("localeEn");
  const localeAr = document.getElementById("localeAr");
  const bulkTimeout = document.getElementById("bulkTimeout");
  const bulkRateLimit = document.getElementById("bulkRateLimit");
  const bulkMaxRetries = document.getElementById("bulkMaxRetries");

  // Current locale
  let currentLocale = "en";

  // Apply localization
  await applyLocalization();

  // Apply theme on load
  await applyTheme();

  // Load saved settings
  await loadSettings();

  // Load health status
  await loadHealthStatus();

  // Auto-refresh health status every 20 seconds
  setInterval(loadHealthStatus, 20000);

  // Save settings on form submit (for backwards compatibility)
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    await saveSettings();
  });

  // Auto-save settings on change (with debounce)
  let autoSaveTimeout;
  const autoSaveInputs = form.querySelectorAll(
    'input[type="text"], input[type="number"], input[type="url"], input[type="password"], input[type="radio"], input[type="checkbox"]'
  );
  autoSaveInputs.forEach((input) => {
    // Use 'change' for radio buttons and checkboxes, 'input' for text fields
    const eventType =
      input.type === "radio" || input.type === "checkbox" ? "change" : "input";

    input.addEventListener(eventType, async () => {
      clearTimeout(autoSaveTimeout);
      // For checkboxes and radios, save immediately. For text, debounce.
      const delay =
        input.type === "checkbox" || input.type === "radio" ? 0 : 500;
      autoSaveTimeout = setTimeout(async () => {
        await saveSettings(true); // Pass true to indicate auto-save
      }, delay);
    });
  });

  // Test connection
  testConnectionBtn.addEventListener("click", async () => {
    await testConnection();
  });

  // Reset to defaults
  resetBtn.addEventListener("click", async () => {
    if (confirm(t("buttons.resetConfirm", currentLocale))) {
      await resetSettings();
    }
  });

  // Apply localization
  async function applyLocalization() {
    try {
      const locale = await getCurrentLocale();
      currentLocale = locale;

      // Set locale radio buttons
      if (locale === "ar") {
        localeAr.checked = true;
      } else {
        localeEn.checked = true;
      }

      // Apply RTL
      applyRTL(locale);

      // Translate all elements with data-i18n attribute
      translatePage(locale);
    } catch (error) {
      console.error("Error applying localization:", error);
    }
  }

  // Translate page elements
  function translatePage(locale) {
    // Translate text content
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      element.textContent = t(key, locale);
    });

    // Translate placeholders
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const key = element.getAttribute("data-i18n-placeholder");
      element.placeholder = t(key, locale);
    });
  }

  // Listen for locale changes
  [localeEn, localeAr].forEach((radio) => {
    radio.addEventListener("change", async () => {
      const newLocale = localeEn.checked ? "en" : "ar";
      await setLocale(newLocale);
      currentLocale = newLocale;
      await applyLocalization();
      // Refresh health status with new locale
      await loadHealthStatus();
    });
  });

  // Apply theme based on user preference
  async function applyTheme() {
    try {
      const settings = await chrome.storage.sync.get(["theme"]);
      const theme = settings.theme || "auto";

      if (theme === "dark") {
        document.body.classList.add("dark-mode");
      } else if (theme === "light") {
        document.body.classList.remove("dark-mode");
      } else {
        // Auto mode - follow system preference
        const prefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;
        if (prefersDark) {
          document.body.classList.add("dark-mode");
        } else {
          document.body.classList.remove("dark-mode");
        }
      }
    } catch (error) {
      console.error("Error applying theme:", error);
    }
  }

  // Listen for system theme changes (for auto mode)
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", async (e) => {
      const settings = await chrome.storage.sync.get(["theme"]);
      const theme = settings.theme || "auto";

      if (theme === "auto") {
        if (e.matches) {
          document.body.classList.add("dark-mode");
        } else {
          document.body.classList.remove("dark-mode");
        }
      }
    });

  // Listen for theme radio button changes and apply immediately
  [themeLight, themeDark, themeAuto].forEach((radio) => {
    radio.addEventListener("change", () => {
      if (themeLight.checked) {
        document.body.classList.remove("dark-mode");
      } else if (themeDark.checked) {
        document.body.classList.add("dark-mode");
      } else {
        // Auto mode
        const prefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;
        if (prefersDark) {
          document.body.classList.add("dark-mode");
        } else {
          document.body.classList.remove("dark-mode");
        }
      }
    });
  });

  // Load settings from storage
  async function loadSettings() {
    try {
      const settings = await chrome.storage.sync.get([
        "apiBaseUrl",
        "apiKey",
        "dashboardUrl",
        "notifications",
        "notifyOnSuccess",
        "notifyOnError",
        "theme",
        "locale",
        "autoExtract",
        "includeMetadata",
        "bulkTimeout",
        "bulkRateLimit",
        "bulkMaxRetries",
      ]);

      apiBaseUrl.value = settings.apiBaseUrl || "http://localhost:8000/api/v1";
      apiKey.value = settings.apiKey || "";
      dashboardUrl.value = settings.dashboardUrl || "http://localhost:3000";
      enableNotifications.checked = settings.notifications !== false;
      notifyOnSuccess.checked = settings.notifyOnSuccess || false;
      notifyOnError.checked = settings.notifyOnError !== false;

      // Theme settings
      const theme = settings.theme || "auto";
      if (theme === "light") themeLight.checked = true;
      else if (theme === "dark") themeDark.checked = true;
      else themeAuto.checked = true;

      // Locale settings
      const locale = settings.locale || "en";
      if (locale === "ar") localeAr.checked = true;
      else localeEn.checked = true;

      autoExtract.checked = settings.autoExtract || false;
      includeMetadata.checked = settings.includeMetadata !== false;

      // Bulk settings
      bulkTimeout.value = settings.bulkTimeout || 30;
      bulkRateLimit.value = settings.bulkRateLimit || 10;
      bulkMaxRetries.value = settings.bulkMaxRetries || 2;
    } catch (error) {
      console.error("Error loading settings:", error);
      showStatus("Failed to load settings", "error");
    }
  }

  // Save settings to storage
  async function saveSettings(isAutoSave = false) {
    try {
      // Get selected theme
      let locale = "en";
      if (localeAr.checked) locale = "ar";
      if (localeEn.checked) locale = "en";
      let theme = "auto";
      if (themeLight.checked) theme = "light";
      if (themeDark.checked) theme = "dark";
      if (themeAuto.checked) theme = "auto";

      const settings = {
        apiBaseUrl: apiBaseUrl.value,
        apiKey: apiKey.value,
        dashboardUrl: dashboardUrl.value,
        theme: theme,
        locale: locale,
        notifications: enableNotifications.checked,
        notifyOnSuccess: notifyOnSuccess.checked,
        notifyOnError: notifyOnError.checked,
        autoExtract: autoExtract.checked,
        includeMetadata: includeMetadata.checked,
        bulkTimeout: parseInt(bulkTimeout.value) || 30,
        bulkRateLimit: parseInt(bulkRateLimit.value) || 10,
        bulkMaxRetries: parseInt(bulkMaxRetries.value) || 2,
      };

      await chrome.storage.sync.set(settings);

      // Show different message for auto-save vs manual save
      const message = isAutoSave
        ? t("messages.autoSaved", currentLocale)
        : t("messages.saved", currentLocale);
      showStatus(message, "success");

      // Notify background script of settings change
      chrome.runtime.sendMessage({ action: "settingsUpdated", settings });
    } catch (error) {
      console.error("Error saving settings:", error);
      showStatus("Failed to save settings", "error");
    }
  }

  // Test API connection
  async function testConnection() {
    connectionResult.textContent = t("api.testing", currentLocale);
    connectionResult.style.color = "#6b7280";
    testConnectionBtn.disabled = true;

    try {
      const baseUrl = apiBaseUrl.value.trim();
      const key = apiKey.value.trim();

      const headers = {
        Accept: "application/json",
      };

      if (key) {
        headers["Authorization"] = `Bearer ${key}`;
      }

      const response = await fetch(`${baseUrl}/health`, {
        method: "GET",
        headers,
      });

      if (response.ok) {
        connectionResult.textContent = `✓ ${t(
          "api.connectionSuccess",
          currentLocale
        )}`;
        connectionResult.style.color = "#15803d";
        showStatus(t("api.connectionSuccess", currentLocale), "success");
      } else {
        connectionResult.textContent = `✗ ${t(
          "api.connectionFailed",
          currentLocale
        )}`;
        connectionResult.style.color = "#991b1b";
        showStatus(
          `${t("api.connectionFailed", currentLocale)}: ${response.status}`,
          "error"
        );
      }
    } catch (error) {
      console.error("Connection test failed:", error);
      connectionResult.textContent = `✗ ${t(
        "api.connectionFailed",
        currentLocale
      )}`;
      connectionResult.style.color = "#991b1b";
      showStatus(
        `${t("api.connectionFailed", currentLocale)}: ${error.message}`,
        "error"
      );
    } finally {
      testConnectionBtn.disabled = false;
    }
  }

  // Reset settings to defaults
  async function resetSettings() {
    try {
      const defaults = {
        apiBaseUrl: "http://localhost:8000/api/v1",
        apiKey: "",
        dashboardUrl: "http://localhost:3000",
        notifications: true,
        notifyOnSuccess: false,
        notifyOnError: true,
        theme: "auto",
        locale: "en",
        autoExtract: false,
        includeMetadata: true,
      };

      await chrome.storage.sync.set(defaults);
      await loadSettings();
      showStatus(t("messages.resetSuccess", currentLocale), "success");
    } catch (error) {
      console.error("Error resetting settings:", error);
      showStatus(t("messages.resetFailed", currentLocale), "error");
    }
  }

  // Show status message
  function showStatus(message, type = "success") {
    statusMessage.textContent = message;
    statusMessage.className = `status-message show status-${type}`;

    setTimeout(() => {
      statusMessage.classList.remove("show");
    }, 5000);
  }

  // Load health status
  async function loadHealthStatus() {
    const healthStatusDiv = document.getElementById("healthStatus");

    try {
      const settings = await chrome.storage.sync.get(["apiBaseUrl", "apiKey"]);
      const baseUrl = settings.apiBaseUrl || "http://localhost:8000/api/v1";

      const headers = {
        Accept: "application/json",
      };

      if (settings.apiKey) {
        headers["Authorization"] = `Bearer ${settings.apiKey}`;
      }

      const response = await fetch(`${baseUrl}/health/services`, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch health status");
      }

      const data = await response.json();
      displayHealthStatus(data.services);
    } catch (error) {
      console.error("Error loading health status:", error);
      healthStatusDiv.innerHTML =
        '<div class="health-status-loading">Unable to connect to API</div>';
    }
  }

  // Display health status
  function displayHealthStatus(services) {
    const healthStatusDiv = document.getElementById("healthStatus");

    if (!services) {
      healthStatusDiv.innerHTML = `<div class="health-status-loading">${t(
        "health.unavailable",
        currentLocale
      )}</div>`;
      return;
    }

    const serviceNames = {
      golang_proxy: t("health.proxy", currentLocale),
      redis: t("health.redis", currentLocale),
      database: t("health.database", currentLocale),
      queue: t("health.workers", currentLocale),
    };

    const html = Object.entries(services)
      .map(([key, service]) => {
        const status = service.status || "error";
        const name = serviceNames[key] || key;
        const statusClass =
          status === "healthy"
            ? "healthy"
            : status === "unhealthy"
            ? "unhealthy"
            : "error";
        const checkMark = status === "healthy" ? "✓" : "✗";

        let metaInfo = "";
        if (status === "healthy") {
          if (key === "golang_proxy" && service.version) {
            metaInfo = `v${service.version}`;
          } else if (key === "redis" && service.used_memory_human) {
            metaInfo = service.used_memory_human;
          } else if (key === "database" && service.driver) {
            metaInfo =
              service.driver.charAt(0).toUpperCase() + service.driver.slice(1);
          } else if (key === "queue" && service.workers !== undefined) {
            metaInfo = `${service.workers}w`;
          }

          if (service.response_time_ms) {
            metaInfo = metaInfo
              ? `${metaInfo} • ${service.response_time_ms}ms`
              : `${service.response_time_ms}ms`;
          }
        }

        return `
        <div class="health-item">
          <div class="health-item-left">
            <div class="health-indicator ${statusClass}"></div>
            <span class="health-name">${name}</span>
          </div>
          <div class="health-item-right">
            ${metaInfo ? `<span class="health-meta">${metaInfo}</span>` : ""}
            <span class="health-check ${statusClass}">${checkMark}</span>
          </div>
        </div>
      `;
      })
      .join("");

    healthStatusDiv.innerHTML = html;
  }
});
