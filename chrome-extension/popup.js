// Import API helper
import("./api.js").then(({ API }) => {
  const api = new API();

  // DOM Elements
  const overallHealth = document.getElementById("overallHealth");
  const currentUrl = document.getElementById("currentUrl");
  const pageTitle = document.getElementById("pageTitle");
  const extractBtn = document.getElementById("extractBtn");
  const bulkSendBtn = document.getElementById("bulkSendBtn");
  const selectTabsBtn = document.getElementById("selectTabsBtn");
  const tabsCount = document.getElementById("tabsCount");
  const dashboardBtn = document.getElementById("dashboardBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const refreshTasksBtn = document.getElementById("refreshTasksBtn");
  const tasksList = document.getElementById("tasksList");

  // Modal Elements
  const tabSelectionModal = document.getElementById("tabSelectionModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const selectAllTabsBtn = document.getElementById("selectAllTabsBtn");
  const deselectAllTabsBtn = document.getElementById("deselectAllTabsBtn");
  const selectedCount = document.getElementById("selectedCount");
  const tabsListElement = document.getElementById("tabsList");
  const sendSelectedBtn = document.getElementById("sendSelectedBtn");

  // Auto-refresh interval
  let refreshInterval = null;
  let currentLocale = "en";

  // Initialize popup
  async function init() {
    await applyLocalization();
    await applyTheme();
    await checkConnection();
    await loadCurrentPage();
    await loadRecentTasks();
    await updateTabsCount();
    setupEventListeners();
    startAutoRefresh();
  }

  // Check if locale is RTL
  function isRTLLocale(locale) {
    const rtlLocales = ["ar", "he", "fa", "ur", "yi"]; // Arabic, Hebrew, Farsi, Urdu, Yiddish
    return rtlLocales.includes(locale);
  }

  // Apply localization
  async function applyLocalization() {
    try {
      currentLocale = await getCurrentLocale();
      applyRTL(currentLocale);

      // Translate all elements with data-i18n
      document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.getAttribute("data-i18n");
        element.textContent = t(key, currentLocale);
      });

      // Translate all title attributes
      document.querySelectorAll("[data-i18n-title]").forEach((element) => {
        const key = element.getAttribute("data-i18n-title");
        element.setAttribute("title", t(key, currentLocale));
      });

      // Rebuild buttons and header for RTL languages
      if (isRTLLocale(currentLocale)) {
        // Wait for DOM to be fully ready
        setTimeout(async () => {
          await rebuildForRTL();
        }, 100);
      }
    } catch (error) {
      console.error("Error applying localization:", error);
    }
  }

  // Rebuild elements for RTL layout
  async function rebuildForRTL() {
    console.log("Rebuilding for RTL...");

    // Swap the positions of title container and refresh button in DOM
    const recentTasksHeader = document.getElementById("recentTasksHeader");
    console.log("Recent Tasks Header found:", recentTasksHeader);

    if (recentTasksHeader) {
      const titleContainer = document.getElementById("tasksTitleContainer");
      const refreshBtn = document.getElementById("refreshTasksBtn");

      if (titleContainer && refreshBtn) {
        console.log("Swapping elements...");
        // Remove both from DOM
        const parent = recentTasksHeader;
        parent.innerHTML = "";

        // Add them back in reverse order
        parent.appendChild(refreshBtn);
        parent.appendChild(titleContainer);

        // Update title container content
        const title = t("popup.recentTasks", currentLocale);
        const interval = t("popup.autoRefresh", currentLocale);
        titleContainer.innerHTML = `
          <span class="text-xs text-gray-400">${interval}</span>
          <h3 class="text-xs font-semibold text-gray-800">${title}</h3>
        `;
      }
    }

    // Fix Extract Button
    const extractBtn = document.getElementById("extractBtn");
    if (extractBtn) {
      const svgIcon = extractBtn.querySelector("svg").outerHTML;
      const btnText = t("popup.scrapePage", currentLocale);
      extractBtn.innerHTML = `${btnText} ${svgIcon}`;
    }

    // Fix Dashboard Button
    const dashboardBtn = document.getElementById("dashboardBtn");
    if (dashboardBtn) {
      const svgIcon = dashboardBtn.querySelector("svg").outerHTML;
      const btnText = t("popup.dashboard", currentLocale);
      dashboardBtn.innerHTML = `${btnText} ${svgIcon}`;
    }

    // Fix Bulk Send Button
    const bulkSendBtn = document.getElementById("bulkSendBtn");
    if (bulkSendBtn) {
      const svgIcon = bulkSendBtn.querySelector("svg").outerHTML;
      const btnText = t("popup.sendAll", currentLocale);

      // Get valid tabs count
      const tabs = await chrome.tabs.query({ currentWindow: true });
      const validTabs = tabs.filter(
        (tab) =>
          tab.url &&
          !tab.url.startsWith("chrome://") &&
          !tab.url.startsWith("chrome-extension://") &&
          !tab.url.startsWith("edge://") &&
          !tab.url.startsWith("about:")
      );
      const count = `(${validTabs.length})`;

      bulkSendBtn.innerHTML = `${btnText} ${count} ${svgIcon}`;
    }

    // Fix Select Tabs Button
    const selectTabsBtn = document.getElementById("selectTabsBtn");
    if (selectTabsBtn) {
      const svgIcon = selectTabsBtn.querySelector("svg").outerHTML;
      const btnText = t("popup.selectTabs", currentLocale);
      selectTabsBtn.innerHTML = `${btnText} ${svgIcon}`;
    }

    // Fix Page Info icons - swap icon and text positions
    const pageInfo = document.getElementById("pageInfo");
    console.log("Page info element:", pageInfo);

    if (pageInfo) {
      const allDivs = pageInfo.querySelectorAll(".flex");
      console.log("Found all flex divs:", allDivs.length);

      allDivs.forEach((div, index) => {
        // Check if it has gap-1.5 class
        if (
          div.classList.contains("gap-1.5") ||
          div.className.includes("gap-1.5")
        ) {
          console.log(`Swapping elements in div ${index}`);

          const svg = div.querySelector("svg");
          const p = div.querySelector("p");

          if (svg && p) {
            // Clear and rebuild with text first, then icon
            div.innerHTML = "";
            div.appendChild(svg);

            div.appendChild(p);
          }
        }
      });
    }
  }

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

  // Listen for theme changes from settings
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === "sync" && changes.theme) {
      applyTheme();
    }
  });

  // Start auto-refresh for tasks list and health status
  function startAutoRefresh() {
    // Refresh every 5 seconds
    refreshInterval = setInterval(async () => {
      await loadRecentTasks();
      await checkConnection();
    }, 5000);
  }

  // Stop auto-refresh when popup closes
  window.addEventListener("unload", () => {
    if (refreshInterval) {
      clearInterval(refreshInterval);
    }
  });

  // Check API connection and service health
  async function checkConnection() {
    try {
      const health = await api.checkHealthServices();
      updateServiceStatuses(health);
    } catch (error) {
      console.error("Error checking health:", error);
      updateServiceStatuses(null);
    }
  }

  // Update overall health status indicator
  function updateServiceStatuses(health) {
    if (!health || !health.services) {
      // System down
      overallHealth.className = "w-2 h-2 rounded-full bg-red-500";
      overallHealth.title = "System Offline";
      return;
    }

    // Check overall health
    const isHealthy = health.overall_status === "healthy";

    if (isHealthy) {
      overallHealth.className = "w-2 h-2 rounded-full bg-green-500";
      overallHealth.title = "All Systems Healthy";
    } else {
      // Yellow for degraded
      overallHealth.className = "w-2 h-2 rounded-full bg-yellow-500";
      overallHealth.title = "Some Services Degraded";
    }
  }

  // Load current page info
  async function loadCurrentPage() {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tab) {
        currentUrl.textContent = tab.url;
        pageTitle.textContent = tab.title;
      }
    } catch (error) {
      console.error("Error loading page info:", error);
      currentUrl.textContent = "Unable to load URL";
      pageTitle.textContent = "Unable to load title";
    }
  }

  // Load recent tasks
  async function loadRecentTasks() {
    try {
      // Add spinning animation to refresh button
      const svg = refreshTasksBtn.querySelector("svg");
      svg.style.animation = "spin 0.5s linear";

      const tasks = await api.getTasks({ limit: 5 });
      displayTasks(tasks);

      // Stop animation after load
      setTimeout(() => {
        svg.style.animation = "";
      }, 500);
    } catch (error) {
      console.error("Error loading tasks:", error);
      tasksList.innerHTML =
        '<p class="text-xs text-gray-500 text-center py-4">Failed to load tasks</p>';
      const svg = refreshTasksBtn.querySelector("svg");
      svg.style.animation = "";
    }
  }

  // Display tasks in UI
  function displayTasks(tasks) {
    if (!tasks || tasks.length === 0) {
      tasksList.innerHTML = `<p class="text-xs text-gray-500 text-center py-4">${t(
        "popup.noRecentTasks",
        currentLocale
      )}</p>`;
      return;
    }

    const isRTL = currentLocale === "ar";

    tasksList.innerHTML = tasks
      .map((task) => {
        const statusColor =
          task.status === "completed"
            ? "#22c55e"
            : task.status === "running" || task.status === "processing"
            ? "#3b82f6"
            : task.status === "pending"
            ? "#eab308"
            : task.status === "failed"
            ? "#ef4444"
            : "#9ca3af";

        if (isRTL) {
          // RTL Layout: Task# (right) → Progress → Status (left)
          return `
      <div class="task-item" style="direction: rtl;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">

          <a draggable="false" href="#" class="task-link font-medium text-blue-600 hover:text-blue-800 text-xs" style="min-width: 35px;" data-task-id="${
            task.id
          }">#${task.id}</a>
          <div style="flex: 1; max-width: 70px; height: 6px; background-color: #e5e7eb; border-radius: 999px; overflow: hidden;">
              <div style="width: ${
                task.progress.percent || 0
              }%; height: 100%; background-color: ${statusColor}; border-radius: 999px; transition: width 0.3s;"></div>
            </div>
            <span class="text-xs font-medium text-gray-700" style="min-width: 42px; text-align: left;">${
              task.progress.percent || 0
            }%</span>
          
          <div style="display: flex; align-items: center; gap: 6px; flex: 1;">
          
          </div>
            <span class="text-xs px-1.5 py-0.5 rounded-full status-${
              task.status
            }">${t("status." + task.status, currentLocale)}</span>
        </div>
        <div class="text-xs text-gray-500 mt-0.5" style="text-align: right;">
          ${formatDate(task.created_at)} • ${task.progress.total || 0} ${t(
            "time.urls",
            currentLocale
          )}
        </div>
      </div>
    `;
        } else {
          // LTR Layout: ID | Progress | Status
          return `
      <div class="task-item">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <a draggable="false" href="#" class="task-link font-medium text-blue-600 hover:text-blue-800 text-xs" style="min-width: 35px;" data-task-id="${
            task.id
          }">#${task.id}</a>
          <div style="display: flex; align-items: center; gap: 6px; flex: 1;">
            <span class="text-xs font-medium text-gray-700" style="min-width: 42px; text-align: right;">${
              task.progress.percent || 0
            }%</span>
            <div style="flex: 1; max-width: 70px; height: 6px; background-color: #e5e7eb; border-radius: 999px; overflow: hidden;">
              <div style="width: ${
                task.progress.percent || 0
              }%; height: 100%; background-color: ${statusColor}; border-radius: 999px; transition: width 0.3s;"></div>
            </div>
          </div>
          <span class="text-xs px-1.5 py-0.5 rounded-full status-${
            task.status
          }">${t("status." + task.status, currentLocale)}</span>
        </div>
        <div class="text-xs text-gray-500 mt-0.5">
          ${task.progress.total || 0} ${t(
            "time.urls",
            currentLocale
          )} • ${formatDate(task.created_at)}
        </div>
      </div>
    `;
        }
      })
      .join("");

    // Add click handlers to task links
    document.querySelectorAll(".task-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const taskId = e.target.getAttribute("data-task-id");
        openTaskDetail(taskId);
      });
    });
  }

  // Format date
  function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return t("time.justNow", currentLocale);
    if (minutes < 60) return t("time.minutesAgo", currentLocale, minutes);
    if (hours < 24) return t("time.hoursAgo", currentLocale, hours);
    return t("time.daysAgo", currentLocale, days);
  }

  // Extract data from current page and send to scraper
  async function extractAndSend() {
    try {
      setButtonLoading(extractBtn, true);

      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      // Send URL to API for scraping
      const result = await api.createTask({
        url: tab.url,
      });

      showNotification("Success!", "URL sent to scraping queue", "success");

      // Wait a bit before refreshing to ensure task is in database
      setTimeout(async () => {
        await loadRecentTasks();
      }, 500);
    } catch (error) {
      console.error("Error extracting data:", error);
      showNotification("Error", error.message || "Failed to send URL", "error");
    } finally {
      setButtonLoading(extractBtn, false);
    }
  }

  // Open dashboard
  function openDashboard() {
    chrome.storage.sync.get(["dashboardUrl"], (result) => {
      const dashboardUrl = result.dashboardUrl || "http://localhost:3000";
      chrome.tabs.create({ url: dashboardUrl });
    });
  }

  // Open task detail page
  function openTaskDetail(taskId) {
    chrome.storage.sync.get(["dashboardUrl"], (result) => {
      const dashboardUrl = result.dashboardUrl || "http://localhost:3000";
      chrome.tabs.create({ url: `${dashboardUrl}/tasks/${taskId}` });
    });
  }

  // Open settings
  function openSettings() {
    chrome.runtime.openOptionsPage();
  }

  // Set button loading state
  function setButtonLoading(button, loading) {
    if (loading) {
      // Store original HTML if not already stored
      if (!button.dataset.originalHtml) {
        button.dataset.originalHtml = button.innerHTML;
      }
      button.disabled = true;
      button.style.opacity = "0.7";
      const spinner = '<span class="spinner"></span>';
      button.innerHTML = spinner + " Loading...";
    } else {
      button.disabled = false;
      button.style.opacity = "1";
      // Restore original HTML
      if (button.dataset.originalHtml) {
        button.innerHTML = button.dataset.originalHtml;
      }
    }
  }

  // Show notification
  function showNotification(title, message, type = "info") {
    // Use Chrome notifications API
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: title,
      message: message,
      priority: 2,
    });
  }

  // Update tabs count
  async function updateTabsCount() {
    try {
      const tabs = await chrome.tabs.query({ currentWindow: true });
      // Filter out extension pages and invalid URLs
      const validTabs = tabs.filter(
        (tab) =>
          tab.url &&
          !tab.url.startsWith("chrome://") &&
          !tab.url.startsWith("chrome-extension://") &&
          !tab.url.startsWith("edge://") &&
          !tab.url.startsWith("about:")
      );
      tabsCount.textContent = `(${validTabs.length})`;

      // Disable button if no valid tabs
      if (validTabs.length === 0) {
        bulkSendBtn.disabled = true;
        bulkSendBtn.style.opacity = "0.5";
      } else {
        bulkSendBtn.disabled = false;
        bulkSendBtn.style.opacity = "1";
      }
    } catch (error) {
      console.error("Error counting tabs:", error);
      tabsCount.textContent = "(0)";
    }
  }

  // Bulk send all tabs
  async function bulkSendAllTabs() {
    try {
      setButtonLoading(bulkSendBtn, true);

      // Get all tabs in current window
      const tabs = await chrome.tabs.query({ currentWindow: true });

      // Filter out extension pages and invalid URLs
      const validTabs = tabs.filter(
        (tab) =>
          tab.url &&
          !tab.url.startsWith("chrome://") &&
          !tab.url.startsWith("chrome-extension://") &&
          !tab.url.startsWith("edge://") &&
          !tab.url.startsWith("about:")
      );

      if (validTabs.length === 0) {
        showNotification(
          t("notifications.error", currentLocale),
          t("popup.noValidTabs", currentLocale),
          "error"
        );
        return;
      }

      // Extract URLs
      const urls = validTabs.map((tab) => tab.url);

      // Get bulk settings
      const settings = await chrome.storage.sync.get([
        "bulkTimeout",
        "bulkRateLimit",
        "bulkMaxRetries",
      ]);

      const config = {
        timeout: settings.bulkTimeout || 30,
        rate_limit: settings.bulkRateLimit || 10,
        max_retries: settings.bulkMaxRetries || 2,
      };

      // Send bulk request
      const result = await api.createBulkTask(urls, config);

      showNotification(
        t("notifications.success", currentLocale),
        t("popup.bulkSendSuccess", currentLocale, validTabs.length),
        "success"
      );

      // Wait a bit before refreshing to ensure task is in database
      setTimeout(async () => {
        await loadRecentTasks();
      }, 500);
    } catch (error) {
      console.error("Error bulk sending tabs:", error);
      showNotification(
        t("notifications.error", currentLocale),
        error.message || t("popup.bulkSendFailed", currentLocale),
        "error"
      );
    } finally {
      setButtonLoading(bulkSendBtn, false);
    }
  }

  // Open tab selection modal
  async function openTabSelectionModal() {
    try {
      // Get all tabs
      const tabs = await chrome.tabs.query({ currentWindow: true });

      // Filter valid tabs
      const validTabs = tabs.filter(
        (tab) =>
          tab.url &&
          !tab.url.startsWith("chrome://") &&
          !tab.url.startsWith("chrome-extension://") &&
          !tab.url.startsWith("edge://") &&
          !tab.url.startsWith("about:")
      );

      if (validTabs.length === 0) {
        showNotification(
          t("notifications.error", currentLocale),
          t("popup.noValidTabs", currentLocale),
          "error"
        );
        return;
      }

      // Display tabs in modal
      displayTabsInModal(validTabs);

      // Show modal
      tabSelectionModal.style.display = "block";
    } catch (error) {
      console.error("Error opening tab selection:", error);
    }
  }

  // Track last checked index for shift+click
  let lastCheckedIndex = null;

  // Display tabs in modal
  function displayTabsInModal(tabs) {
    tabsListElement.innerHTML = tabs
      .map(
        (tab, index) => `
      <div class="tab-item" data-tab-index="${index}">
        <input type="checkbox" class="tab-checkbox" id="tab-${index}" data-url="${encodeURIComponent(
          tab.url
        )}" />
        <img src="${
          tab.favIconUrl ||
          'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="gray"><circle cx="12" cy="12" r="10"/></svg>'
        }" class="tab-favicon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22gray%22><circle cx=%2212%22 cy=%2212%22 r=%2210%22/></svg>'" />
        <label for="tab-${index}" class="tab-info">
          <div class="tab-title">${escapeHtml(tab.title || "Untitled")}</div>
          <div class="tab-url">${escapeHtml(tab.url)}</div>
        </label>
      </div>
    `
      )
      .join("");

    // Add event listeners to tab items
    document.querySelectorAll(".tab-item").forEach((item, index) => {
      item.addEventListener("click", (e) => {
        const checkbox = item.querySelector(".tab-checkbox");

        // Handle shift+click for range selection
        if (e.shiftKey && lastCheckedIndex !== null) {
          e.preventDefault();
          const start = Math.min(lastCheckedIndex, index);
          const end = Math.max(lastCheckedIndex, index);

          // Get the state from the last checked item
          const allCheckboxes = document.querySelectorAll(".tab-checkbox");
          const targetState = allCheckboxes[lastCheckedIndex].checked;

          // Apply same state to all checkboxes in range
          allCheckboxes.forEach((cb, idx) => {
            if (idx >= start && idx <= end) {
              // Only change if state is different
              if (cb.checked !== targetState) {
                // Simulate a real click to trigger all browser updates
                cb.click();
              }
            }
          });

          lastCheckedIndex = index;
          updateSelectedCount();
          return;
        }

        if (e.target.tagName !== "INPUT") {
          checkbox.checked = !checkbox.checked;
          if (checkbox.checked) {
            item.classList.add("selected");
          } else {
            item.classList.remove("selected");
          }
        } else {
          if (e.target.checked) {
            item.classList.add("selected");
          } else {
            item.classList.remove("selected");
          }
        }

        lastCheckedIndex = index;
        updateSelectedCount();
      });
    });

    // Add checkbox change listeners
    document.querySelectorAll(".tab-checkbox").forEach((checkbox) => {
      checkbox.addEventListener("change", updateSelectedCount);
    });

    updateSelectedCount();
    lastCheckedIndex = null;
  }

  // Update selected count
  function updateSelectedCount() {
    const checked = document.querySelectorAll(".tab-checkbox:checked").length;
    selectedCount.textContent = t("popup.tabsSelected", currentLocale, checked);
    sendSelectedBtn.disabled = checked === 0;
  }

  // Select all tabs
  function selectAllTabs() {
    document.querySelectorAll(".tab-checkbox").forEach((checkbox) => {
      checkbox.checked = true;
      checkbox.closest(".tab-item").classList.add("selected");
    });
    updateSelectedCount();
  }

  // Deselect all tabs
  function deselectAllTabs() {
    document.querySelectorAll(".tab-checkbox").forEach((checkbox) => {
      checkbox.checked = false;
      checkbox.closest(".tab-item").classList.remove("selected");
    });
    updateSelectedCount();
  }

  // Close modal
  function closeModal() {
    tabSelectionModal.style.display = "none";
    tabsListElement.innerHTML = "";
  }

  // Send selected tabs
  async function sendSelectedTabs() {
    try {
      const selectedCheckboxes = document.querySelectorAll(
        ".tab-checkbox:checked"
      );
      const urls = Array.from(selectedCheckboxes).map((cb) =>
        decodeURIComponent(cb.getAttribute("data-url"))
      );

      if (urls.length === 0) {
        return;
      }

      // Close modal
      closeModal();

      // Get bulk settings
      const settings = await chrome.storage.sync.get([
        "bulkTimeout",
        "bulkRateLimit",
        "bulkMaxRetries",
      ]);

      const config = {
        timeout: settings.bulkTimeout || 30,
        rate_limit: settings.bulkRateLimit || 10,
        max_retries: settings.bulkMaxRetries || 2,
      };

      // Send bulk request
      const result = await api.createBulkTask(urls, config);

      showNotification(
        t("notifications.success", currentLocale),
        t("popup.bulkSendSuccess", currentLocale, urls.length),
        "success"
      );

      // Refresh tasks list
      setTimeout(async () => {
        await loadRecentTasks();
      }, 500);
    } catch (error) {
      console.error("Error sending selected tabs:", error);
      showNotification(
        t("notifications.error", currentLocale),
        error.message || t("popup.bulkSendFailed", currentLocale),
        "error"
      );
    }
  }

  // Escape HTML helper
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // Setup event listeners
  function setupEventListeners() {
    extractBtn.addEventListener("click", extractAndSend);
    bulkSendBtn.addEventListener("click", bulkSendAllTabs);
    selectTabsBtn.addEventListener("click", openTabSelectionModal);
    dashboardBtn.addEventListener("click", openDashboard);
    settingsBtn.addEventListener("click", openSettings);
    refreshTasksBtn.addEventListener("click", loadRecentTasks);

    // Modal event listeners
    closeModalBtn.addEventListener("click", closeModal);
    selectAllTabsBtn.addEventListener("click", selectAllTabs);
    deselectAllTabsBtn.addEventListener("click", deselectAllTabs);
    sendSelectedBtn.addEventListener("click", sendSelectedTabs);

    // Close modal on overlay click
    tabSelectionModal
      .querySelector(".modal-overlay")
      .addEventListener("click", closeModal);
  }

  // Initialize on load
  init();
});
