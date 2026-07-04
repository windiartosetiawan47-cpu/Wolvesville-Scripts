// ==UserScript==
// @name         Wolvesville In-Game Tracker + Logs (Resizable & Movable)
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Werewolf Tracker + Game Logs (Storm, Chat, Game Events) - Optimized
// @author       Whosthees
// @match        https://www.wolvesville.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=wolvesville.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // ============================================
    // GLOBAL STYLES & FONTS
    // ============================================
    const globalStyles = document.createElement("style");
    globalStyles.innerHTML = `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap');

        .tracker-window {
            font-family: 'Poppins', sans-serif;
        }

        .tracker-window button {
            font-family: 'Poppins', sans-serif;
            font-weight: 600;
        }

        .tracker-logs {
            font-family: 'JetBrains Mono', monospace;
        }

        .log-entry {
            font-family: 'JetBrains Mono', monospace;
        }
    `;
    document.head.appendChild(globalStyles);

    // ============================================
    // UTILITY: Fungsi untuk membuat window movable
    // ============================================
    function makeMovable(element, headerElement) {
        let isMoving = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;

        headerElement.style.cursor = "move";
        headerElement.style.userSelect = "none";

        headerElement.addEventListener("mousedown", dragStart);
        document.addEventListener("mousemove", drag);
        document.addEventListener("mouseup", dragEnd);

        function dragStart(e) {
            if (e.target.tagName === "BUTTON") return;
            isMoving = true;
            initialX = e.clientX - element.offsetLeft;
            initialY = e.clientY - element.offsetTop;
        }

        function drag(e) {
            if (isMoving) {
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                element.style.left = currentX + "px";
                element.style.top = currentY + "px";
            }
        }

        function dragEnd() {
            isMoving = false;
        }
    }

    // ============================================
    // FONT SIZE MANAGER
    // ============================================
    let currentFontSize = 12;

    function changeFontSize(delta) {
        currentFontSize = Math.max(10, Math.min(20, currentFontSize + delta));

        const logEntries = document.querySelectorAll('.log-entry');
        logEntries.forEach(entry => {
            entry.style.fontSize = currentFontSize + "px";
        });

        const gameLogsDiv = document.getElementById('game-logs-content');
        if (gameLogsDiv) {
            gameLogsDiv.style.fontSize = currentFontSize + "px";
        }

        localStorage.setItem('wolvesville-tracker-fontsize', currentFontSize);
    }

    function initFontSize() {
        const saved = localStorage.getItem('wolvesville-tracker-fontsize');
        if (saved) {
            currentFontSize = parseInt(saved);
        }
    }

    // ============================================
    // PART 1: ORIGINAL WEREWOLF TRACKER
    // ============================================

    const modal = document.createElement("div");
    modal.id = "werewolf-tracker-modal";
    modal.className = "tracker-window";
    modal.style.position = "fixed";
    modal.style.top = "10%";
    modal.style.left = "10%";
    modal.style.width = "450px";
    modal.style.height = "600px";
    modal.style.backgroundColor = "#1a1a1a";
    modal.style.zIndex = "10000";
    modal.style.borderRadius = "12px";
    modal.style.boxShadow = "0px 8px 24px rgba(0,0,0,0.5)";
    modal.style.display = "none";
    modal.style.flexDirection = "column";
    modal.style.resize = "both";
    modal.style.overflow = "auto";
    modal.style.minWidth = "300px";
    modal.style.minHeight = "400px";
    modal.style.maxWidth = "90vw";
    modal.style.maxHeight = "90vh";
    modal.style.border = "1px solid #333";

    const header = document.createElement("div");
    header.id = "werewolf-tracker-header";
    header.style.backgroundColor = "#242424";
    header.style.color = "white";
    header.style.padding = "14px 18px";
    header.style.display = "flex";
    header.style.justifyContent = "space-between";
    header.style.alignItems = "center";
    header.style.fontWeight = "700";
    header.style.fontFamily = "'Poppins', sans-serif";
    header.style.fontSize = "16px";
    header.style.borderTopLeftRadius = "12px";
    header.style.borderTopRightRadius = "12px";
    header.style.cursor = "move";
    header.style.borderBottom = "1px solid #333";

    const title = document.createElement("span");
    title.innerText = "🐺 Werewolf Tracker";

    const closeBtn = document.createElement("button");
    closeBtn.innerText = "✖";
    closeBtn.style.background = "transparent";
    closeBtn.style.color = "#999";
    closeBtn.style.border = "none";
    closeBtn.style.cursor = "pointer";
    closeBtn.style.fontSize = "18px";
    closeBtn.style.padding = "0";
    closeBtn.style.width = "28px";
    closeBtn.style.height = "28px";
    closeBtn.style.display = "flex";
    closeBtn.style.alignItems = "center";
    closeBtn.style.justifyContent = "center";
    closeBtn.style.borderRadius = "4px";
    closeBtn.style.transition = "all 0.2s";
    closeBtn.onmouseover = () => {
        closeBtn.style.backgroundColor = "#333";
        closeBtn.style.color = "#fff";
    };
    closeBtn.onmouseout = () => {
        closeBtn.style.backgroundColor = "transparent";
        closeBtn.style.color = "#999";
    };

    header.appendChild(title);
    header.appendChild(closeBtn);
    modal.appendChild(header);

    const iframe = document.createElement("iframe");
    iframe.src = "https://www.werewolftracker.com/";
    iframe.style.width = "100%";
    iframe.style.flexGrow = "1";
    iframe.style.border = "none";
    iframe.style.borderBottomLeftRadius = "12px";
    iframe.style.borderBottomRightRadius = "12px";

    modal.appendChild(iframe);
    document.body.appendChild(modal);
    makeMovable(modal, header);

    const btn = document.createElement("button");
    btn.id = "werewolf-tracker-btn";
    btn.innerHTML = "🐺 Tracker";
    btn.className = "tracker-window";
    btn.style.position = "fixed";
    btn.style.bottom = "20px";
    btn.style.right = "20px";
    btn.style.zIndex = "9999";
    btn.style.padding = "12px 20px";
    btn.style.backgroundColor = "#242424";
    btn.style.color = "#fff";
    btn.style.border = "1px solid #333";
    btn.style.borderRadius = "8px";
    btn.style.cursor = "pointer";
    btn.style.boxShadow = "0px 4px 12px rgba(0,0,0,0.3)";
    btn.style.fontWeight = "600";
    btn.style.fontFamily = "'Poppins', sans-serif";
    btn.style.fontSize = "13px";
    btn.style.transition = "all 0.3s";

    btn.onmouseover = function() {
        btn.style.backgroundColor = "#2f2f2f";
        btn.style.boxShadow = "0px 6px 16px rgba(0,0,0,0.4)";
    };
    btn.onmouseout = function() {
        btn.style.backgroundColor = "#242424";
        btn.style.boxShadow = "0px 4px 12px rgba(0,0,0,0.3)";
    };

    btn.onclick = function() {
        modal.style.display = modal.style.display === "none" ? "flex" : "none";
    };

    closeBtn.onclick = function() {
        modal.style.display = "none";
    };

    document.body.appendChild(btn);

    // ============================================
    // PART 2: GAME LOGS TRACKER
    // ============================================

    const playerData = {};
    const chatHistory = [];
    const gameLog = [];
    let maxLogs = 500; // Reduced from 1000

    // Function untuk menambah log dengan kategori
    function addGameLog(type, message, details = "") {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = {
            type: type,
            message: message,
            details: details,
            time: timestamp
        };

        gameLog.push(logEntry);
        if (gameLog.length > maxLogs) gameLog.shift();

        updateLogUI();
        return logEntry;
    }

    // 1. Membuat Container untuk Game Logs
    const logsModal = document.createElement("div");
    logsModal.id = "game-logs-modal";
    logsModal.className = "tracker-window tracker-logs";
    logsModal.style.position = "fixed";
    logsModal.style.top = "10%";
    logsModal.style.right = "10%";
    logsModal.style.width = "550px";
    logsModal.style.height = "650px";
    logsModal.style.backgroundColor = "#1a1a1a";
    logsModal.style.zIndex = "10001";
    logsModal.style.borderRadius = "12px";
    logsModal.style.boxShadow = "0px 8px 24px rgba(0,0,0,0.5)";
    logsModal.style.display = "none";
    logsModal.style.flexDirection = "column";
    logsModal.style.border = "1px solid #333";
    logsModal.style.resize = "both";
    logsModal.style.overflow = "hidden";
    logsModal.style.minWidth = "350px";
    logsModal.style.minHeight = "400px";
    logsModal.style.maxWidth = "90vw";
    logsModal.style.maxHeight = "90vh";
    logsModal.style.fontFamily = "'JetBrains Mono', monospace";

    // 2. Header untuk Game Logs
    const logsHeader = document.createElement("div");
    logsHeader.id = "logs-header";
    logsHeader.style.backgroundColor = "#242424";
    logsHeader.style.color = "white";
    logsHeader.style.padding = "14px 18px";
    logsHeader.style.display = "flex";
    logsHeader.style.justifyContent = "space-between";
    logsHeader.style.alignItems = "center";
    logsHeader.style.fontWeight = "700";
    logsHeader.style.fontFamily = "'Poppins', sans-serif";
    logsHeader.style.fontSize = "16px";
    logsHeader.style.borderTopLeftRadius = "12px";
    logsHeader.style.borderTopRightRadius = "12px";
    logsHeader.style.cursor = "move";
    logsHeader.style.borderBottom = "1px solid #333";

    const logsTitle = document.createElement("span");
    logsTitle.innerText = "📋 Game Logs";

    const headerButtonsContainer = document.createElement("div");
    headerButtonsContainer.style.display = "flex";
    headerButtonsContainer.style.gap = "8px";
    headerButtonsContainer.style.alignItems = "center";

    const fontSizeUpBtn = document.createElement("button");
    fontSizeUpBtn.innerText = "A+";
    fontSizeUpBtn.style.background = "#333";
    fontSizeUpBtn.style.color = "#999";
    fontSizeUpBtn.style.border = "1px solid #444";
    fontSizeUpBtn.style.cursor = "pointer";
    fontSizeUpBtn.style.fontSize = "11px";
    fontSizeUpBtn.style.padding = "6px 10px";
    fontSizeUpBtn.style.borderRadius = "4px";
    fontSizeUpBtn.style.fontWeight = "600";
    fontSizeUpBtn.style.fontFamily = "'Poppins', sans-serif";
    fontSizeUpBtn.style.transition = "all 0.2s";
    fontSizeUpBtn.onmouseover = () => {
        fontSizeUpBtn.style.backgroundColor = "#444";
        fontSizeUpBtn.style.color = "#fff";
    };
    fontSizeUpBtn.onmouseout = () => {
        fontSizeUpBtn.style.backgroundColor = "#333";
        fontSizeUpBtn.style.color = "#999";
    };
    fontSizeUpBtn.onclick = () => changeFontSize(1);

    const fontSizeDownBtn = document.createElement("button");
    fontSizeDownBtn.innerText = "A−";
    fontSizeDownBtn.style.background = "#333";
    fontSizeDownBtn.style.color = "#999";
    fontSizeDownBtn.style.border = "1px solid #444";
    fontSizeDownBtn.style.cursor = "pointer";
    fontSizeDownBtn.style.fontSize = "11px";
    fontSizeDownBtn.style.padding = "6px 10px";
    fontSizeDownBtn.style.borderRadius = "4px";
    fontSizeDownBtn.style.fontWeight = "600";
    fontSizeDownBtn.style.fontFamily = "'Poppins', sans-serif";
    fontSizeDownBtn.style.transition = "all 0.2s";
    fontSizeDownBtn.onmouseover = () => {
        fontSizeDownBtn.style.backgroundColor = "#444";
        fontSizeDownBtn.style.color = "#fff";
    };
    fontSizeDownBtn.onmouseout = () => {
        fontSizeDownBtn.style.backgroundColor = "#333";
        fontSizeDownBtn.style.color = "#999";
    };
    fontSizeDownBtn.onclick = () => changeFontSize(-1);

    const logsCloseBtn = document.createElement("button");
    logsCloseBtn.innerText = "✖";
    logsCloseBtn.style.background = "transparent";
    logsCloseBtn.style.color = "#999";
    logsCloseBtn.style.border = "none";
    logsCloseBtn.style.cursor = "pointer";
    logsCloseBtn.style.fontSize = "18px";
    logsCloseBtn.style.padding = "0";
    logsCloseBtn.style.width = "28px";
    logsCloseBtn.style.height = "28px";
    logsCloseBtn.style.display = "flex";
    logsCloseBtn.style.alignItems = "center";
    logsCloseBtn.style.justifyContent = "center";
    logsCloseBtn.style.borderRadius = "4px";
    logsCloseBtn.style.transition = "all 0.2s";
    logsCloseBtn.onmouseover = () => {
        logsCloseBtn.style.backgroundColor = "#333";
        logsCloseBtn.style.color = "#fff";
    };
    logsCloseBtn.onmouseout = () => {
        logsCloseBtn.style.backgroundColor = "transparent";
        logsCloseBtn.style.color = "#999";
    };
    logsCloseBtn.style.fontWeight = "bold";

    headerButtonsContainer.appendChild(fontSizeUpBtn);
    headerButtonsContainer.appendChild(fontSizeDownBtn);
    headerButtonsContainer.appendChild(logsCloseBtn);

    logsHeader.appendChild(logsTitle);
    logsHeader.appendChild(headerButtonsContainer);
    logsModal.appendChild(logsHeader);

    // 3. Filter buttons
    const filterContainer = document.createElement("div");
    filterContainer.style.padding = "10px";
    filterContainer.style.backgroundColor = "#1a1a1a";
    filterContainer.style.display = "flex";
    filterContainer.style.gap = "8px";
    filterContainer.style.flexWrap = "wrap";
    filterContainer.style.borderBottom = "1px solid #333";

    const filterTypes = ["ALL", "STORM", "CHAT", "GAME"];
    let activeFilter = "ALL";

    filterTypes.forEach(type => {
        const filterBtn = document.createElement("button");
        filterBtn.innerText = type;
        filterBtn.className = "tracker-window";
        filterBtn.style.padding = "8px 12px";
        filterBtn.style.backgroundColor = type === "ALL" ? "#333" : "#242424";
        filterBtn.style.color = type === "ALL" ? "#fff" : "#999";
        filterBtn.style.border = "1px solid #444";
        filterBtn.style.borderRadius = "4px";
        filterBtn.style.cursor = "pointer";
        filterBtn.style.fontSize = "11px";
        filterBtn.style.fontWeight = "600";
        filterBtn.style.fontFamily = "'Poppins', sans-serif";
        filterBtn.style.transition = "all 0.2s";

        filterBtn.onmouseover = () => {
            filterBtn.style.backgroundColor = "#333";
            filterBtn.style.color = "#fff";
        };
        filterBtn.onmouseout = () => {
            if (activeFilter !== type) {
                filterBtn.style.backgroundColor = "#242424";
                filterBtn.style.color = "#999";
            }
        };

        filterBtn.onclick = function() {
            activeFilter = type;
            Array.from(filterContainer.querySelectorAll("button")).forEach(btn => {
                btn.style.backgroundColor = "#242424";
                btn.style.color = "#999";
            });
            filterBtn.style.backgroundColor = "#333";
            filterBtn.style.color = "#fff";
            updateLogUI();
        };

        filterContainer.appendChild(filterBtn);
    });

    logsModal.appendChild(filterContainer);

    // 4. Content Area untuk logs
    const logsContent = document.createElement("div");
    logsContent.style.padding = "12px";
    logsContent.style.backgroundColor = "#1a1a1a";
    logsContent.style.flex = "1";
    logsContent.style.overflowY = "auto";
    logsContent.style.fontSize = currentFontSize + "px";
    logsContent.style.lineHeight = "1.6";
    logsContent.style.borderRadius = "0 0 12px 12px";

    // Custom scrollbar style
    const scrollbarStyle = document.createElement("style");
    scrollbarStyle.innerHTML = `
        #game-logs-content::-webkit-scrollbar {
            width: 8px;
        }
        #game-logs-content::-webkit-scrollbar-track {
            background: #1a1a1a;
            border-radius: 8px;
        }
        #game-logs-content::-webkit-scrollbar-thumb {
            background: #444;
            border-radius: 8px;
        }
        #game-logs-content::-webkit-scrollbar-thumb:hover {
            background: #555;
        }
    `;
    document.head.appendChild(scrollbarStyle);

    const gameLogsDiv = document.createElement("div");
    gameLogsDiv.id = "game-logs-content";
    gameLogsDiv.style.color = "#aaa";
    gameLogsDiv.style.fontFamily = "'JetBrains Mono', monospace";
    gameLogsDiv.style.fontSize = currentFontSize + "px";

    const initMsg = document.createElement("p");
    initMsg.style.margin = "6px 0";
    initMsg.style.color = "#888";
    initMsg.style.borderBottom = "1px solid #333";
    initMsg.style.paddingBottom = "6px";
    initMsg.style.fontWeight = "600";
    initMsg.innerHTML = "[" + new Date().toLocaleTimeString() + "] ✓ Game Logger Initialized";

    gameLogsDiv.appendChild(initMsg);
    logsContent.appendChild(gameLogsDiv);
    logsModal.appendChild(logsContent);

    makeMovable(logsModal, logsHeader);

    // 5. Toggle Button untuk Game Logs
    const logsBtn = document.createElement("button");
    logsBtn.id = "game-logs-btn";
    logsBtn.innerHTML = "📋 Logs";
    logsBtn.className = "tracker-window";
    logsBtn.style.position = "fixed";
    logsBtn.style.bottom = "80px";
    logsBtn.style.right = "20px";
    logsBtn.style.zIndex = "9999";
    logsBtn.style.padding = "12px 20px";
    logsBtn.style.backgroundColor = "#242424";
    logsBtn.style.color = "#fff";
    logsBtn.style.border = "1px solid #333";
    logsBtn.style.borderRadius = "8px";
    logsBtn.style.cursor = "pointer";
    logsBtn.style.boxShadow = "0px 4px 12px rgba(0,0,0,0.3)";
    logsBtn.style.fontWeight = "600";
    logsBtn.style.fontFamily = "'Poppins', sans-serif";
    logsBtn.style.fontSize = "13px";
    logsBtn.style.transition = "all 0.3s";

    logsBtn.onmouseover = function() {
        logsBtn.style.backgroundColor = "#2f2f2f";
        logsBtn.style.boxShadow = "0px 6px 16px rgba(0,0,0,0.4)";
    };
    logsBtn.onmouseout = function() {
        logsBtn.style.backgroundColor = "#242424";
        logsBtn.style.boxShadow = "0px 4px 12px rgba(0,0,0,0.3)";
    };

    logsBtn.onclick = function() {
        logsModal.style.display = logsModal.style.display === "none" ? "flex" : "none";
    };

    logsCloseBtn.onclick = function() {
        logsModal.style.display = "none";
    };

    document.body.appendChild(logsModal);
    document.body.appendChild(logsBtn);

    // 6. Fungsi untuk update UI logs
    function updateLogUI() {
        gameLogsDiv.innerHTML = "";

        const initMsg = document.createElement("p");
        initMsg.style.margin = "6px 0";
        initMsg.style.color = "#888";
        initMsg.style.borderBottom = "1px solid #333";
        initMsg.style.paddingBottom = "6px";
        initMsg.style.fontWeight = "600";
        initMsg.style.fontFamily = "'Poppins', sans-serif";
        initMsg.innerHTML = "[" + new Date().toLocaleTimeString() + "] ✓ Game Logger - " + (activeFilter === "ALL" ? "All Logs" : activeFilter + " Logs Only");
        gameLogsDiv.appendChild(initMsg);

        const filteredLogs = activeFilter === "ALL" ? gameLog : gameLog.filter(l => l.type === activeFilter);

        filteredLogs.forEach(log => {
            const logEntry = document.createElement("p");
            logEntry.className = "log-entry";
            logEntry.style.margin = "5px 0";
            logEntry.style.padding = "6px 8px";
            logEntry.style.fontFamily = "'JetBrains Mono', monospace";
            logEntry.style.fontSize = currentFontSize + "px";
            logEntry.style.borderLeft = "2px solid";
            logEntry.style.paddingLeft = "10px";
            logEntry.style.borderRadius = "3px";
            logEntry.style.letterSpacing = "0.3px";

            let icon = "ℹ";
            let color = "#aaa";
            let bgColor = "rgba(170,170,170,0.05)";

            switch(log.type) {
                case "STORM":
                    icon = "⚠️";
                    color = "#ff6b6b";
                    bgColor = "rgba(255,107,107,0.1)";
                    logEntry.style.fontWeight = "600";
                    break;
                case "CHAT":
                    icon = "💬";
                    color = "#ffd93d";
                    bgColor = "rgba(255,217,61,0.08)";
                    break;
                case "GAME":
                    icon = "🎮";
                    color = "#64b5f6";
                    bgColor = "rgba(100,181,246,0.08)";
                    break;
            }

            logEntry.style.color = color;
            logEntry.style.borderLeftColor = color;
            logEntry.style.backgroundColor = bgColor;
            logEntry.innerHTML = `[${log.time}] ${icon} <strong>${log.message}</strong>`;

            if (log.details) {
                const detailsSpan = document.createElement("div");
                detailsSpan.style.color = "#666";
                detailsSpan.style.marginLeft = "20px";
                detailsSpan.style.marginTop = "3px";
                detailsSpan.style.fontSize = (currentFontSize - 1) + "px";
                detailsSpan.style.fontStyle = "italic";
                detailsSpan.innerText = "→ " + log.details;
                logEntry.appendChild(detailsSpan);
            }

            gameLogsDiv.appendChild(logEntry);
        });

        logsContent.scrollTop = logsContent.scrollHeight;
    }

    // ============================================
    // PART 3: PLAYER NUMBER WATCHER & STORM DETECTION
    // ============================================

    const observedPlayers = new Map();
    let lastPlayerCheck = 0;

    function extractPlayerData() {
        const players = [];
        const chatContainers = document.querySelectorAll('div[dir="auto"].css-146c3p1');

        chatContainers.forEach(el => {
            const text = el.innerText || el.textContent;
            const match = text.match(/^(\d+)\s+([a-zA-Z0-9_]+):\s+/);
            if (match) {
                const number = match[1];
                const name = match[2];
                players.push({
                    number: number,
                    name: name
                });
            }
        });

        return players;
    }

    function detectStormAndPlayerChanges() {
        const now = Date.now();
        // Only check every 3 seconds to reduce CPU usage
        if (now - lastPlayerCheck < 3000) return;
        lastPlayerCheck = now;

        const currentPlayers = extractPlayerData();

        currentPlayers.forEach(player => {
            const key = player.name;

            if (observedPlayers.has(key)) {
                const oldNumber = observedPlayers.get(key);
                if (oldNumber !== player.number) {
                    const message = `Player "${player.name}" changed position: #${oldNumber} → #${player.number}`;
                    addGameLog("STORM", message, "Possible Storm/Nightmare Werewolf activity detected");
                    observedPlayers.set(key, player.number);
                }
            } else {
                observedPlayers.set(key, player.number);
            }
        });
    }

    // ============================================
    // PART 4: GAME EVENT WATCHER (Chat tanpa nickname)
    // ============================================

    const observedGameEvents = new Set();
    let lastEventCheck = 0;

    function monitorGameEvents() {
        const now = Date.now();
        // Only check every 2 seconds
        if (now - lastEventCheck < 2000) return;
        lastEventCheck = now;

        const gameEventElements = document.querySelectorAll('div[dir="auto"].css-146c3p1');

        gameEventElements.forEach(el => {
            const text = el.innerText || el.textContent;

            if (text && !text.includes(":") &&
                (text.includes("killed") ||
                 text.includes("has started") ||
                 text.includes("fled") ||
                 text.includes("voted") ||
                 text.includes("discuss") ||
                 text.includes("ready"))) {

                if (!observedGameEvents.has(text)) {
                    observedGameEvents.add(text);

                    let eventType = "GAME";
                    let details = "";

                    if (text.includes("killed")) {
                        details = "Player eliminated";
                    } else if (text.includes("has started")) {
                        details = "Phase changed";
                    } else if (text.includes("fled")) {
                        details = "Player left game";
                    } else if (text.includes("voted")) {
                        details = "Voting activity";
                    } else if (text.includes("discuss")) {
                        details = "Discussion phase";
                    }

                    addGameLog(eventType, text.substring(0, 80), details);
                }
            }
        });
    }

    // ============================================
    // PART 5: CHAT MONITORING
    // ============================================

    let lastChatCheck = 0;

    function monitorChat() {
        const now = Date.now();
        // Only check every 4 seconds
        if (now - lastChatCheck < 4000) return;
        lastChatCheck = now;

        const chatMessages = document.querySelectorAll('div[dir="auto"].css-146c3p1');

        chatMessages.forEach(msg => {
            const text = msg.innerText || msg.textContent;
            if (text && text.includes(":")) {
                const match = text.match(/^(\d+)\s+([a-zA-Z0-9_]+):\s+(.+)$/);
                if (match && !chatHistory.includes(text)) {
                    chatHistory.push(text);
                    if (chatHistory.length > 50) chatHistory.shift(); // Reduced from 100

                    const playerNum = match[1];
                    const playerName = match[2];
                    const message = match[3];

                    addGameLog("CHAT", `#${playerNum} ${playerName}: ${message.substring(0, 50)}`, "Chat message");
                }
            }
        });
    }

    // ============================================
    // PART 6: OPTIMIZED OBSERVER & LOOP + AUTORESET
    // ============================================

    // Auto-reset variables & function
    let lastReset = 0;
    const RESET_COOLDOWN_MS = 3000; // avoid duplicate resets within 3s

    function resetAllLogs(reason = "Manual/Unknown") {
        // Clear tracked data in-place to preserve references
        gameLog.length = 0;
        chatHistory.length = 0;
        observedPlayers.clear();
        observedGameEvents.clear();

        // Add a reset entry so user sees it
        addGameLog("GAME", `Logs reset due to: ${reason}`, "");
        lastReset = Date.now();
    }

    // Detect overlay "Victory" or "Defeat" — uses visual cues, ignores chat lines
    function checkForEndOverlayAndReset() {
        try {
            const candidateEls = document.querySelectorAll('div[dir="auto"]');
            candidateEls.forEach(el => {
                if (!el || !el.innerText) return;
                const txt = el.innerText.trim();
                if (txt !== "Victory" && txt !== "Defeat") return;

                // Determine if this is likely the big overlay: check computed style
                const cs = window.getComputedStyle(el);
                const fontSize = parseFloat(cs.fontSize || "0");
                const textAlign = (cs.textAlign || '').toLowerCase();
                const zIndex = parseInt(cs.zIndex) || 0;
                const isVisible = el.offsetParent !== null || cs.visibility === "visible" || cs.opacity === "1";

                // treat as overlay when centered, large font, or zIndex high
                if (isVisible && (textAlign === "center" || fontSize >= 24 || zIndex > 0)) {
                    // cooldown
                    if (!lastReset || Date.now() - lastReset > RESET_COOLDOWN_MS) {
                        resetAllLogs(`Game Over Detected (${txt})`);
                    }
                }
            });
        } catch (e) {
            console.error("checkForEndOverlayAndReset error:", e);
        }
    }

    // Detect "START GAME" presence as new game trigger (ignore chat)
    let lastSeenStartGame = false;
    function checkForNewGameStartAndReset() {
        try {
            const els = document.querySelectorAll('div[dir="auto"]');
            let found = false;
            els.forEach(el => {
                if (!el || !el.innerText) return;
                const txt = el.innerText.trim();
                if (txt.toUpperCase() === "START GAME") {
                    // ensure visible
                    const cs = window.getComputedStyle(el);
                    const isVisible = el.offsetParent !== null && cs.visibility !== "hidden" && cs.display !== "none";
                    if (isVisible) found = true;
                }
            });

            if (found && !lastSeenStartGame) {
                if (!lastReset || Date.now() - lastReset > RESET_COOLDOWN_MS) {
                    resetAllLogs("New game detected (START GAME)");
                }
            }
            lastSeenStartGame = found;
        } catch (e) {
            console.error("checkForNewGameStartAndReset error:", e);
        }
    }

    // Use throttled polling instead of aggressive MutationObserver
    let detectionInterval = setInterval(() => {
        try {
            detectStormAndPlayerChanges();
            monitorGameEvents();
            monitorChat();

            // Added auto-reset checks (ignores chat for reset)
            checkForEndOverlayAndReset();
            checkForNewGameStartAndReset();
        } catch(e) {
            console.error("Tracker error:", e);
        }
    }, 500); // Check every 500ms instead of constant mutation listening

    if (document.body) {
        addGameLog("GAME", "Tracking system active", "Monitoring player movements and game events");
    } else {
        document.addEventListener('DOMContentLoaded', function() {
            addGameLog("GAME", "Tracking system active", "Monitoring player movements and game events");
        });
    }

    setTimeout(() => {
        addGameLog("GAME", "Starting player & event tracking...", "Initial scan complete");
        detectStormAndPlayerChanges();
        monitorGameEvents();
        monitorChat();
    }, 3000);

    // Initialize font size
    initFontSize();

    console.log("✓ Wolvesville Tracker v7.2 - Optimized for Performance loaded!");

})();
