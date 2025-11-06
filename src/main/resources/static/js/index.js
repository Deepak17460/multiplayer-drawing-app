// Global variables
let username = '';
let stompClient = null;
let playerId = generatePlayerId();

// DOM Elements
const usernameInput = document.getElementById('usernameInput');
const setUsernameBtn = document.getElementById('setUsernameBtn');
const mainMenu = document.getElementById('mainMenu');
const createRoomBtn = document.getElementById('createRoomBtn');
const joinRoomBtn = document.getElementById('joinRoomBtn');
const createRoomModal = document.getElementById('createRoomModal');
const joinRoomModal = document.getElementById('joinRoomModal');
const roomNameInput = document.getElementById('roomNameInput');
const roomIdInput = document.getElementById('roomIdInput');
const confirmCreateBtn = document.getElementById('confirmCreateBtn');
const cancelCreateBtn = document.getElementById('cancelCreateBtn');
const confirmJoinBtn = document.getElementById('confirmJoinBtn');
const cancelJoinBtn = document.getElementById('cancelJoinBtn');

// Event Listeners
setUsernameBtn.addEventListener('click', setUsername);
usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') setUsername();
});

createRoomBtn.addEventListener('click', () => {
    createRoomModal.style.display = 'flex';
    roomNameInput.value = `${username}'s Room`;
    roomNameInput.focus();
});

joinRoomBtn.addEventListener('click', () => {
    joinRoomModal.style.display = 'flex';
    roomIdInput.focus();
});

cancelCreateBtn.addEventListener('click', () => {
    createRoomModal.style.display = 'none';
});

cancelJoinBtn.addEventListener('click', () => {
    joinRoomModal.style.display = 'none';
});

confirmCreateBtn.addEventListener('click', createRoom);
roomNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') createRoom();
});

confirmJoinBtn.addEventListener('click', joinRoom);
roomIdInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinRoom();
});

// Functions
function setUsername() {
    const inputUsername = usernameInput.value.trim();
    if (inputUsername.length < 2) {
        alert('Username must be at least 2 characters long!');
        return;
    }
    
    username = inputUsername;
    localStorage.setItem('username', username);
    
    document.querySelector('.username-input').style.display = 'none';
    mainMenu.style.display = 'block';
    
    connectWebSocket();
}

function connectWebSocket() {
    const socket = new SockJS('/ws');
    stompClient = Stomp.over(socket);
    
    stompClient.connect({}, (frame) => {
        console.log('Connected: ' + frame);
        
        // Subscribe to player-specific messages
        stompClient.subscribe(`/queue/player/${playerId}`, (message) => {
            const data = JSON.parse(message.body);
            handlePlayerMessage(data);
        });
    }, (error) => {
        console.error('WebSocket connection error:', error);
    });
}

function handlePlayerMessage(message) {
    console.log('Received message:', message);
    
    switch (message.type) {
        case 'ROOM_UPDATE':
            if (message.data && message.data.roomId) {
                // Redirect to room
                window.location.href = `/room/${message.data.roomId}`;
            }
            break;
        case 'ERROR':
            alert(message.data.message || 'An error occurred');
            break;
    }
}

function createRoom() {
    const roomName = roomNameInput.value.trim() || `${username}'s Room`;
    
    if (stompClient && stompClient.connected) {
        stompClient.send('/app/room.create', {}, JSON.stringify({
            type: 'CREATE_ROOM',
            playerId: playerId,
            username: username,
            data: {
                roomName: roomName
            }
        }));
        
        createRoomModal.style.display = 'none';
    } else {
        alert('WebSocket not connected. Please refresh and try again.');
    }
}

function joinRoom() {
    const roomId = roomIdInput.value.trim().toUpperCase();
    
    if (roomId.length < 5) {
        alert('Please enter a valid room ID!');
        return;
    }
    
    // Directly navigate to room page
    window.location.href = `/room/${roomId}`;
}

function generatePlayerId() {
    let id = localStorage.getItem('playerId');
    if (!id) {
        id = 'player_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('playerId', id);
    }
    return id;
}

// Check if username exists in localStorage and URL params
window.addEventListener('DOMContentLoaded', () => {
    const savedUsername = localStorage.getItem('username');
    if (savedUsername) {
        usernameInput.value = savedUsername;
    }
    
    // Check if there's a room ID in URL parameters (for shared links)
    const urlParams = new URLSearchParams(window.location.search);
    const roomId = urlParams.get('room');
    
    if (roomId) {
        // Auto-fill the join room input
        roomIdInput.value = roomId.toUpperCase();
        // Optionally auto-open the join modal
        joinRoomModal.style.display = 'flex';
    }
});

