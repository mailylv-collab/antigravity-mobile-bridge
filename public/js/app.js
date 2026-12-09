/* ============================================
 * App — Initialization
 * ============================================ */

async function init() {
    loadTheme();
    loadSidebarState();
    await checkAuth();
    connectWebSocket();
    startChatPolling();
    loadModelsAndModes();
    if (typeof loadSidebarConversations === 'function') loadSidebarConversations();
    if (typeof refreshTasksList === 'function') {
        refreshTasksList();
        setInterval(refreshTasksList, 6000);
    }
    applyMobileUISettings();
    refreshTaskQueue();
    loadAssistChatHistory();
    loadAssistStatusBadge();
    // Usage (model quota) shown front-and-centre on the main view; refresh periodically.
    initUsageHero();
    if (localStorage.getItem('ag_usage_hero_closed') !== 'true') { loadQuota('usageHero'); }
    setInterval(() => loadQuota('usageHero'), 60000);
}

init();

// Unregister stale Service Workers so mobile always gets fresh UI
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(r => r.unregister());
    }).catch(() => { });
}
