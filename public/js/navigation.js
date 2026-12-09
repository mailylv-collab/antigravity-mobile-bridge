/* ============================================
 * Navigation — Panels, status, sidebar
 * ============================================ */

        function updateStatus(connected) {
            const pill = document.getElementById('statusPill');
            pill.className = `status-pill ${connected ? 'connected' : 'disconnected'}`;
            pill.querySelector('span').textContent = connected ? 'Connected' : 'Offline';

            // Sync topbar status dot
            const topbarDot = document.getElementById('topbarStatusDot');
            if (topbarDot) {
                topbarDot.className = `topbar-status ${connected ? 'online' : ''}`;
            }
        }

        // ====================================================================
        // View Switching (simplified - Chat is always visible)
        // ====================================================================

        // Shared panel-switching logic for both sidebar and topbar
        function switchPanel(panel, sourceSelector) {
            // Update active states on both sidebar and topbar
            document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.topbar-btn').forEach(b => b.classList.remove('active'));
            const sidebarBtn = document.querySelector(`.sidebar-item[data-panel="${panel}"]`);
            const topbarBtn = document.querySelector(`.topbar-btn[data-panel="${panel}"]`);
            if (sidebarBtn) sidebarBtn.classList.add('active');
            if (topbarBtn) topbarBtn.classList.add('active');

            if (panel === 'settings') {
                document.getElementById('settingsPanel').style.display = 'block';
                document.getElementById('assistPanel').style.display = 'none';
                closeFilesPanel();
                loadSettings();
            } else if (panel === 'files') {
                document.getElementById('settingsPanel').style.display = 'none';
                document.getElementById('assistPanel').style.display = 'none';
                openFilesPanel();
            } else if (panel === 'assist') {
                document.getElementById('assistPanel').style.display = 'block';
                document.getElementById('settingsPanel').style.display = 'none';
                closeFilesPanel();
                loadAssistChatHistory();
                loadAssistStatusBadge();
            } else if (panel === 'chat') {
                document.getElementById('settingsPanel').style.display = 'none';
                document.getElementById('assistPanel').style.display = 'none';
                closeFilesPanel();
            }
        }

        // Sidebar Nav
        document.querySelectorAll('.sidebar-item').forEach(btn => {
            btn.addEventListener('click', () => switchPanel(btn.dataset.panel, '.sidebar-item'));
        });

        // Topbar Nav
        document.querySelectorAll('.topbar-btn').forEach(btn => {
            btn.addEventListener('click', () => switchPanel(btn.dataset.panel, '.topbar-btn'));
        });

        function closePanel() {
            document.getElementById('settingsPanel').style.display = 'none';
            document.getElementById('assistPanel').style.display = 'none';
            closeFilesPanel();
            document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.topbar-btn').forEach(b => b.classList.remove('active'));
            const sidebarChat = document.querySelector('.sidebar-item[data-panel="chat"]');
            const topbarChat = document.querySelector('.topbar-btn[data-panel="chat"]');
            if (sidebarChat) sidebarChat.classList.add('active');
            if (topbarChat) topbarChat.classList.add('active');
        }

        // ====================================================================
        // Chat & Sidebar Projects/Conversations
        // ====================================================================
        async function loadSidebarConversations(manual = false) {
            const box = document.getElementById('sidebarConvsList');
            const refreshBtn = document.getElementById('sidebarRefreshBtn');
            if (!box) return;
            if (manual && refreshBtn) refreshBtn.classList.add('spinning');
            try {
                const fetcher = typeof authFetch === 'function' ? authFetch : fetch;
                const res = await fetcher('/api/chat/conversations');
                if (!res.ok) return;
                const data = await res.json();
                const list = data.conversations || [];
                const projects = data.projects || [];
                box.innerHTML = '';

                // Group conversations by project, preserving project order & expanded state
                const groups = new Map();
                const expandedMap = new Map();
                projects.forEach(p => {
                    const name = typeof p === 'string' ? p : p.name;
                    const exp = typeof p === 'string' ? true : p.expanded !== false;
                    groups.set(name, []);
                    expandedMap.set(name, exp);
                });
                list.forEach(c => {
                    const p = c.project || 'Conversations';
                    if (!groups.has(p)) { groups.set(p, []); expandedMap.set(p, true); }
                    groups.get(p).push(c);
                });

                groups.forEach((items, projName) => {
                    const isExpanded = expandedMap.get(projName) !== false;
                    const row = document.createElement('div');
                    row.className = 'sidebar-proj-row';

                    const hdr = document.createElement('button');
                    hdr.type = 'button';
                    hdr.className = 'sidebar-proj-title';
                    const arrow = projName === 'Conversations' ? '💬' : (isExpanded ? '▾ 📁' : '▸ 📁');
                    hdr.textContent = `${arrow} ${projName}`;
                    hdr.title = `${projName}（点击展开/折叠）`;
                    if (projName !== 'Conversations') {
                        hdr.onclick = () => toggleSidebarProject(projName);
                    }
                    row.appendChild(hdr);

                    const addBtn = document.createElement('button');
                    addBtn.type = 'button';
                    addBtn.className = 'sidebar-proj-add';
                    addBtn.textContent = '+';
                    addBtn.title = `在 ${projName} 中新开对话`;
                    addBtn.onclick = (e) => { e.stopPropagation(); newSidebarConv(projName === 'Conversations' ? '' : projName); };
                    row.appendChild(addBtn);

                    box.appendChild(row);
                    if (isExpanded) {
                        items.forEach(c => {
                            const btn = document.createElement('button');
                            btn.className = 'sidebar-conv-btn' + (c.active ? ' active' : '');
                            btn.textContent = c.title;
                            btn.title = c.title;
                            btn.onclick = () => switchSidebarConv(c.id);
                            box.appendChild(btn);
                        });
                    }
                });
            } catch (e) { /* silent */ } finally {
                if (refreshBtn) setTimeout(() => refreshBtn.classList.remove('spinning'), 350);
            }
        }

        async function toggleSidebarProject(project) {
            try {
                const fetcher = typeof authFetch === 'function' ? authFetch : fetch;
                await fetcher('/api/chat/projects/toggle', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ project })
                });
                setTimeout(loadSidebarConversations, 250);
            } catch (e) { /* silent */ }
        }

        async function switchSidebarConv(id) {
            try {
                const fetcher = typeof authFetch === 'function' ? authFetch : fetch;
                await fetcher('/api/chat/conversations/switch', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id })
                });
                switchPanel('chat');
                if (typeof resetOlderHistory === 'function') resetOlderHistory();
                if (window.innerWidth < 768 && typeof toggleSidebar === 'function') {
                    const sb = document.getElementById('sidebar');
                    if (sb && sb.classList.contains('expanded')) toggleSidebar();
                }
                setTimeout(() => {
                    if (typeof refreshStructuredChat === 'function') refreshStructuredChat();
                    loadSidebarConversations();
                }, 400);
            } catch (e) { /* silent */ }
        }

        async function newSidebarConv(project = '') {
            if (typeof showToast === 'function') {
                showToast(project ? `正在 ${project} 新建对话...` : '正在新建对话...', 'success');
            }
            try {
                const fetcher = typeof authFetch === 'function' ? authFetch : fetch;
                await fetcher('/api/chat/conversations/new', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(project ? { project } : {})
                });
                switchPanel('chat');
                if (typeof resetOlderHistory === 'function') resetOlderHistory();
                if (window.innerWidth < 768 && typeof toggleSidebar === 'function') {
                    const sb = document.getElementById('sidebar');
                    if (sb && sb.classList.contains('expanded')) toggleSidebar();
                }
                setTimeout(() => {
                    if (typeof refreshStructuredChat === 'function') refreshStructuredChat();
                    loadSidebarConversations();
                }, 500);
            } catch (e) { /* silent */ }
        }
