// Global variables
let stompClient = null;
let playerId = generatePlayerId();
let username = localStorage.getItem('username') || 'Guest';
let roomId = getRoomIdFromUrl();
let isHost = false;
let isDrawing = false;
let currentDrawerId = null;

// Canvas variables
let canvas, ctx;
let painting = false;
let currentColor = '#000000';
let currentLineWidth = 5;

// DOM Elements
const roomNameEl = document.getElementById('roomName');
const roomIdEl = document.getElementById('roomId');
const playerCountEl = document.getElementById('playerCount');
const playersListEl = document.getElementById('playersList');
const leaveRoomBtn = document.getElementById('leaveRoomBtn');
const startGameBtn = document.getElementById('startGameBtn');
const hostControls = document.getElementById('hostControls');
const waitingScreen = document.getElementById('waitingScreen');
const gameScreen = document.getElementById('gameScreen');
const resultsScreen = document.getElementById('resultsScreen');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const roundInfo = document.getElementById('roundInfo');
const wordDisplay = document.getElementById('wordDisplay');
const timerEl = document.getElementById('timer');
const drawingTools = document.getElementById('drawingTools');
const clearCanvasBtn = document.getElementById('clearCanvasBtn');
const undoBtn = document.getElementById('undoBtn');
const eraserBtn = document.getElementById('eraserBtn');
let isEraser = false;

// Event Listeners
leaveRoomBtn.addEventListener('click', leaveRoom);
startGameBtn.addEventListener('click', startGame);
sendChatBtn.addEventListener('click', sendChat);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChat();
});

// Copy Room ID functionality
document.getElementById('copyRoomIdBtn').addEventListener('click', copyRoomId);
document.getElementById('roomId').addEventListener('click', copyRoomId);
document.getElementById('shareUrlBtn').addEventListener('click', copyShareUrl);

// Color buttons (Skribbl.io style)
document.addEventListener('DOMContentLoaded', () => {
    // Color palette
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all buttons
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            e.currentTarget.classList.add('active');
            // Set current color
            currentColor = e.currentTarget.dataset.color;
            // Deactivate eraser
            isEraser = false;
            if (eraserBtn) eraserBtn.classList.remove('active');
        });
    });
    
    // Brush size buttons
    document.querySelectorAll('.brush-size-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all brush buttons
            document.querySelectorAll('.brush-size-btn').forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            e.currentTarget.classList.add('active');
            // Set brush size
            currentLineWidth = parseInt(e.currentTarget.dataset.size);
        });
    });
});

// Eraser tool
if (eraserBtn) {
    eraserBtn.addEventListener('click', () => {
        isEraser = !isEraser;
        eraserBtn.classList.toggle('active');
        if (isEraser) {
            // Remove active from color buttons
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        }
    });
}

if (clearCanvasBtn) {
    clearCanvasBtn.addEventListener('click', clearCanvas);
}

if (undoBtn) {
    undoBtn.addEventListener('click', () => {
        // Simple undo - just clear canvas for now
        clearCanvasLocal();
    });
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    if (!username || username === 'Guest') {
        alert('Please set your username first!');
        window.location.href = '/';
        return;
    }
    
    initCanvas();
    connectWebSocket();
});

function initCanvas() {
    canvas = document.getElementById('gameCanvas');
    if (canvas) {
        ctx = canvas.getContext('2d', { alpha: false });
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // Set white background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Mouse events
        canvas.addEventListener('mousedown', startPosition);
        canvas.addEventListener('mouseup', endPosition);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('mouseleave', endPosition);
        
        // Touch events
        canvas.addEventListener('touchstart', handleTouch);
        canvas.addEventListener('touchmove', handleTouch);
        canvas.addEventListener('touchend', endPosition);
    }
}

function connectWebSocket() {
    const socket = new SockJS('/ws');
    stompClient = Stomp.over(socket);
    
    stompClient.connect({}, (frame) => {
        console.log('Connected to room: ' + frame);
        
        // Subscribe to room messages
        stompClient.subscribe(`/topic/room/${roomId}`, (message) => {
            const data = JSON.parse(message.body);
            handleRoomMessage(data);
        });
        
        // Subscribe to player-specific messages
        stompClient.subscribe(`/queue/player/${playerId}`, (message) => {
            const data = JSON.parse(message.body);
            handlePlayerMessage(data);
        });
        
        // Join the room
        joinRoomWebSocket();
    }, (error) => {
        console.error('WebSocket error:', error);
        alert('Failed to connect to room. Returning to home.');
        window.location.href = '/';
    });
}

function joinRoomWebSocket() {
    stompClient.send('/app/room.join', {}, JSON.stringify({
        type: 'JOIN_ROOM',
        roomId: roomId,
        playerId: playerId,
        username: username
    }));
}

function handleRoomMessage(message) {
    console.log('Room message:', message);
    
    switch (message.type) {
        case 'ROOM_UPDATE':
            updateRoom(message.data);
            break;
        case 'PLAYER_JOINED':
            addChatMessage('System', message.data.message, 'system');
            break;
        case 'PLAYER_LEFT':
            addChatMessage('System', message.data.message, 'system');
            break;
        case 'GAME_STARTED':
            handleGameStarted(message.data);
            break;
        case 'ROUND_START':
            handleRoundStart(message.data);
            break;
        case 'ROUND_END':
            handleRoundEnd(message.data);
            break;
        case 'GAME_END':
            handleGameEnd(message.data);
            break;
        case 'DRAW':
            handleDrawData(message.data);
            break;
        case 'CLEAR_CANVAS':
            clearCanvasLocal();
            break;
        case 'CHAT_MESSAGE':
            addChatMessage(message.data.username, message.data.message);
            break;
        case 'CORRECT_GUESS':
            handleCorrectGuess(message.data);
            break;
    }
}

function handlePlayerMessage(message) {
    console.log('Player message:', message);
    
    switch (message.type) {
        case 'WORD_REVEAL':
            wordDisplay.textContent = message.data.word;
            break;
        case 'WORD_CHOICE':
            showWordChoice(message.data.wordChoices);
            break;
        case 'WORD_CONFIRMED':
            wordDisplay.textContent = message.data.word;
            hideWordChoice();
            // Enable drawing after word is confirmed
            canvas.style.pointerEvents = 'auto';
            canvas.style.cursor = 'crosshair';
            break;
        case 'CLOSE_GUESS':
            showCloseGuess();
            break;
        case 'ERROR':
            alert(message.data.message);
            break;
    }
}

function updateRoom(roomData) {
    roomNameEl.textContent = roomData.roomName;
    roomIdEl.textContent = roomData.roomId;
    
    // Update both player counts (old and new header)
    playerCountEl.textContent = roomData.playerCount;
    const playerCountHeader = document.getElementById('playerCount');
    if (playerCountHeader) {
        playerCountHeader.textContent = roomData.playerCount;
    }
    
    // Check if current player is host
    isHost = roomData.hostId === playerId;
    console.log('Update room - isHost:', isHost, 'hostId:', roomData.hostId, 'playerId:', playerId);
    
    if (isHost) {
        hostControls.style.display = 'block';
        console.log('✅ Host controls should now be visible!');
    } else {
        hostControls.style.display = 'none';
        console.log('❌ You are not the host');
    }
    
    // Update players list (sort by score like Skribbl.io)
    playersListEl.innerHTML = '';
    const players = Object.values(roomData.players).sort((a, b) => b.score - a.score);
    
    players.forEach((player, index) => {
        const playerDiv = document.createElement('div');
        playerDiv.className = 'player-item';
        if (player.isDrawing) playerDiv.classList.add('is-drawing');
        if (player.id === roomData.hostId) playerDiv.classList.add('is-host');
        
        const rank = index + 1;
        const hostBadge = player.id === roomData.hostId ? '<span class="host-badge">(host)</span>' : '';
        const drawingIcon = player.isDrawing ? '<span class="drawing-icon">🎨</span>' : '';
        
        playerDiv.innerHTML = `
            <div class="player-rank">#${rank}</div>
            <div class="player-avatar" style="background-color: ${player.avatar}">
                ${player.username.charAt(0).toUpperCase()}
            </div>
            <div class="player-info">
                <div class="player-name">
                    <span>${player.username}</span>
                    ${hostBadge}
                    ${drawingIcon}
                </div>
                <div class="player-score">${player.score} points</div>
            </div>
        `;
        
        playersListEl.appendChild(playerDiv);
    });
}

function handleGameStarted(data) {
    waitingScreen.style.display = 'none';
    gameScreen.style.display = 'block';
    addChatMessage('System', data.message, 'system');
}

function handleRoundStart(data) {
    roundInfo.textContent = `Round ${data.round}`;
    wordDisplay.textContent = data.wordHint;
    currentDrawerId = data.drawerId;
    
    // Check if current player is drawing
    isDrawing = (currentDrawerId === playerId);
    
    if (isDrawing) {
        // Show and enable drawing tools
        drawingTools.style.opacity = '1';
        drawingTools.style.pointerEvents = 'auto';
        if (data.choosingWord) {
            canvas.style.cursor = 'default';
            // Disable drawing during word choice
            canvas.style.pointerEvents = 'none';
            addChatMessage('System', 'Choose a word to draw!', 'system');
        } else {
            canvas.style.cursor = 'crosshair';
            canvas.style.pointerEvents = 'auto';
            addChatMessage('System', 'You are drawing!', 'system');
        }
    } else {
        // Disable (but still show) drawing tools when not drawing
        drawingTools.style.opacity = '0.5';
        drawingTools.style.pointerEvents = 'none';
        canvas.style.cursor = 'default';
        canvas.style.pointerEvents = 'none';
        addChatMessage('System', `${data.drawerName} is choosing a word...`, 'system');
    }
    
    clearCanvasLocal();
    
    // Start timer only if not choosing word
    if (!data.choosingWord) {
        startTimer(data.timeLimit || 60);
    }
}

function handleRoomMessage(message) {
    console.log('Room message:', message);
    
    switch (message.type) {
        case 'ROOM_UPDATE':
            updateRoom(message.data);
            break;
        case 'PLAYER_JOINED':
            if (message.data.player) {
                addChatMessage(message.data.player.username, 'joined the room!', 'info');
            } else {
                addChatMessage('System', message.data.message, 'system');
            }
            break;
        case 'PLAYER_LEFT':
            // Extract username from the message
            const leftMessage = message.data.message;
            const leftUsername = leftMessage.split(' left')[0];
            addChatMessage(leftUsername, 'left the room.', 'info');
            break;
        case 'GAME_STARTED':
            handleGameStarted(message.data);
            break;
        case 'ROUND_START':
            handleRoundStart(message.data);
            break;
        case 'ROUND_END':
            handleRoundEnd(message.data);
            break;
        case 'GAME_END':
            handleGameEnd(message.data);
            break;
        case 'DRAW':
            handleDrawData(message.data);
            break;
        case 'CLEAR_CANVAS':
            clearCanvasLocal();
            break;
        case 'CHAT_MESSAGE':
            addChatMessage(message.data.username, message.data.message);
            break;
        case 'CORRECT_GUESS':
            handleCorrectGuess(message.data);
            break;
        case 'WORD_HINT_UPDATE':
            // Only update if not the drawer
            if (!isDrawing) {
                wordDisplay.textContent = message.data.wordHint;
            }
            break;
    }
}

// Word Choice Functions (Skribbl.io style)
function showWordChoice(words) {
    const modal = document.getElementById('wordChoiceModal');
    const backdrop = document.getElementById('wordChoiceBackdrop');
    const buttonsContainer = document.getElementById('wordChoiceButtons');
    
    buttonsContainer.innerHTML = '';
    
    words.forEach(word => {
        const button = document.createElement('button');
        button.className = 'word-choice-btn';
        button.textContent = word;
        button.onclick = () => selectWord(word);
        buttonsContainer.appendChild(button);
    });
    
    backdrop.style.display = 'block';
    modal.style.display = 'block';
}

function hideWordChoice() {
    const modal = document.getElementById('wordChoiceModal');
    const backdrop = document.getElementById('wordChoiceBackdrop');
    modal.style.display = 'none';
    backdrop.style.display = 'none';
}

function selectWord(word) {
    if (stompClient && stompClient.connected) {
        stompClient.send('/app/game.selectWord', {}, JSON.stringify({
            type: 'WORD_SELECTED',
            roomId: roomId,
            playerId: playerId,
            data: { word: word }
        }));
        
        // Enable drawing on canvas
        canvas.style.pointerEvents = 'auto';
        canvas.style.cursor = 'crosshair';
    }
}

// Close Guess Notification (Skribbl.io style)
function showCloseGuess() {
    const notification = document.createElement('div');
    notification.className = 'close-guess-notification';
    notification.textContent = 'Close!';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        document.body.removeChild(notification);
    }, 1000);
}

function handleRoundEnd(data) {
    addChatMessage('System', `Round ended! The word was: ${data.word}`, 'system');
    isDrawing = false;
    drawingTools.style.display = 'none';
}

function handleGameEnd(data) {
    gameScreen.style.display = 'none';
    resultsScreen.style.display = 'block';
    
    displayFinalScores(data.finalScores, data.winner);
    
    // Countdown to return to lobby
    let countdown = 10;
    const countdownEl = document.getElementById('countdown');
    const countdownInterval = setInterval(() => {
        countdown--;
        countdownEl.textContent = countdown;
        if (countdown <= 0) {
            clearInterval(countdownInterval);
            resetToLobby();
        }
    }, 1000);
}

function displayFinalScores(scores, winner) {
    const scoreboardEl = document.getElementById('finalScoreboard');
    scoreboardEl.innerHTML = '<h3>Final Scores</h3>';
    
    scores.forEach((player, index) => {
        const scoreDiv = document.createElement('div');
        scoreDiv.className = 'score-item';
        if (player.playerId === winner.playerId) {
            scoreDiv.classList.add('winner');
        }
        
        scoreDiv.innerHTML = `
            <div class="score-player">
                <span class="score-rank">#${index + 1}</span>
                <div class="player-avatar" style="background-color: ${player.avatar}">
                    ${player.username.charAt(0).toUpperCase()}
                </div>
                <span>${player.username}</span>
            </div>
            <span class="score-value">${player.score} pts</span>
        `;
        
        scoreboardEl.appendChild(scoreDiv);
    });
}

function resetToLobby() {
    resultsScreen.style.display = 'none';
    waitingScreen.style.display = 'block';
    clearCanvasLocal();
}

function handleCorrectGuess(data) {
    addChatMessage('System', `${data.playerName} guessed correctly! +${data.points} points`, 'correct');
}

function startTimer(seconds) {
    let timeLeft = seconds;
    timerEl.textContent = timeLeft + 's';
    
    const timerInterval = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft + 's';
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
        }
    }, 1000);
}

// Canvas functions
function startPosition(e) {
    if (!isDrawing) return;
    painting = true;
    
    // Send start of stroke marker
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    if (stompClient && stompClient.connected) {
        stompClient.send('/app/game.draw', {}, JSON.stringify({
            type: 'DRAW',
            roomId: roomId,
            playerId: playerId,
            data: {
                x: x,
                y: y,
                color: isEraser ? '#FFFFFF' : currentColor,
                lineWidth: isEraser ? currentLineWidth * 2 : currentLineWidth,
                isStart: true
            }
        }));
    }
    
    draw(e);
}

function endPosition() {
    painting = false;
    ctx.beginPath();
}

function draw(e) {
    if (!painting || !isDrawing) return;
    
    const rect = canvas.getBoundingClientRect();
    
    // Calculate proper coordinates accounting for canvas scaling
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    // Use white color for eraser, otherwise use selected color
    ctx.strokeStyle = isEraser ? '#FFFFFF' : currentColor;
    ctx.lineWidth = isEraser ? currentLineWidth * 2 : currentLineWidth;
    
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    
    // Send draw data to server
    sendDrawData(x, y);
}

function handleTouch(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 'mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
}

function sendDrawData(x, y) {
    if (stompClient && stompClient.connected && isDrawing) {
        const drawData = {
            type: 'DRAW',
            roomId: roomId,
            playerId: playerId,
            data: {
                x: x,
                y: y,
                color: isEraser ? '#FFFFFF' : currentColor,
                lineWidth: isEraser ? currentLineWidth * 2 : currentLineWidth,
                isStart: false
            }
        };
        stompClient.send('/app/game.draw', {}, JSON.stringify(drawData));
    }
}

// Track remote drawing state
let remoteDrawing = false;
let lastRemoteX = 0;
let lastRemoteY = 0;

function handleDrawData(data) {
    if (!ctx) return;
    
    ctx.strokeStyle = data.color;
    ctx.lineWidth = data.lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // If this is marked as start or we're not currently drawing, start new path
    if (data.isStart || !remoteDrawing) {
        ctx.beginPath();
        ctx.moveTo(data.x, data.y);
        remoteDrawing = true;
        lastRemoteX = data.x;
        lastRemoteY = data.y;
    } else {
        // Continue the stroke from last position
        ctx.beginPath();
        ctx.moveTo(lastRemoteX, lastRemoteY);
        ctx.lineTo(data.x, data.y);
        ctx.stroke();
        lastRemoteX = data.x;
        lastRemoteY = data.y;
    }
    
    // Reset remote drawing state after a short delay (no more points received)
    clearTimeout(window.remoteDrawTimeout);
    window.remoteDrawTimeout = setTimeout(() => {
        remoteDrawing = false;
        ctx.beginPath();
    }, 150);
}

function clearCanvas() {
    clearCanvasLocal();
    
    if (stompClient && stompClient.connected) {
        stompClient.send('/app/game.clear', {}, JSON.stringify({
            type: 'CLEAR_CANVAS',
            roomId: roomId,
            playerId: playerId
        }));
    }
}

function clearCanvasLocal() {
    if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Set white background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
    }
}

// Chat functions
function sendChat() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    chatInput.value = '';
    
    if (stompClient && stompClient.connected) {
        stompClient.send('/app/game.guess', {}, JSON.stringify({
            type: 'GUESS',
            roomId: roomId,
            playerId: playerId,
            data: {
                guess: message
            }
        }));
    }
}

function addChatMessage(username, message, type = 'normal') {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    if (type) messageDiv.classList.add(type);
    
    // For system messages (not info), don't show username
    if (type === 'system') {
        messageDiv.innerHTML = `
            <div class="chat-text">${message}</div>
        `;
    } else {
        // For normal, info, and correct messages, show username
        messageDiv.innerHTML = `
            <div class="chat-username">${username}</div>
            <div class="chat-text">${message}</div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function startGame() {
    if (stompClient && stompClient.connected) {
        stompClient.send('/app/game.start', {}, JSON.stringify({
            type: 'START_GAME',
            roomId: roomId,
            playerId: playerId
        }));
    }
}

function leaveRoom() {
    if (stompClient && stompClient.connected) {
        stompClient.send('/app/room.leave', {}, JSON.stringify({
            type: 'LEAVE_ROOM',
            roomId: roomId,
            playerId: playerId
        }));
    }
    
    window.location.href = '/';
}

function getRoomIdFromUrl() {
    const path = window.location.pathname;
    return path.split('/').pop();
}

function generatePlayerId() {
    let id = localStorage.getItem('playerId');
    if (!id) {
        id = 'player_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('playerId', id);
    }
    return id;
}

// Copy Room ID to clipboard
function copyRoomId() {
    const roomIdText = document.getElementById('roomId').textContent;
    copyToClipboard(roomIdText, 'Room ID copied!');
}

// Copy shareable URL to clipboard
function copyShareUrl() {
    const roomIdText = document.getElementById('roomId').textContent;
    const shareUrl = window.location.origin + '/room/' + roomIdText;
    copyToClipboard(shareUrl, 'Share link copied!');
}

// Copy to clipboard helper
function copyToClipboard(text, message) {
    // Try modern clipboard API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showCopyFeedback(message);
        }).catch(() => {
            // Fallback for older browsers
            fallbackCopyToClipboard(text, message);
        });
    } else {
        // Fallback for older browsers
        fallbackCopyToClipboard(text, message);
    }
}

// Fallback copy method for older browsers
function fallbackCopyToClipboard(text, message) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
        document.execCommand('copy');
        showCopyFeedback(message);
    } catch (err) {
        console.error('Failed to copy:', err);
        showCopyFeedback('Failed to copy!', true);
    }
    
    document.body.removeChild(textArea);
}

// Show copy feedback notification
function showCopyFeedback(message, isError = false) {
    // Remove existing feedback if any
    const existing = document.querySelector('.copy-feedback');
    if (existing) {
        existing.remove();
    }
    
    const feedback = document.createElement('div');
    feedback.className = 'copy-feedback';
    feedback.textContent = message;
    
    if (isError) {
        feedback.style.background = '#e74c3c';
    }
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.style.opacity = '0';
        feedback.style.transform = 'translateX(-50%) translateY(-10px)';
        setTimeout(() => {
            feedback.remove();
        }, 300);
    }, 2000);
}

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (stompClient && stompClient.connected) {
        leaveRoom();
    }
});

