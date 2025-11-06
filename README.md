# 🎮 MultiPlayer Game Platform

A multiplayer game platform built with **Spring Boot + WebSocket** backend and **vanilla JavaScript** frontend, supporting **18+ players** simultaneously!

## 🌟 Features

- **Real-time multiplayer** using WebSocket (STOMP protocol)
- **Drawing Game** (Skribbl-style) - Draw and guess with friends!
- **Room System** - Create or join game rooms
- **Live Chat** - Communicate with other players
- **Responsive UI** - Beautiful, modern design
- **Scalable** - Supports 30+ players per room

## 🎯 Games Available

### 1. Drawing Game 🎨
- Players take turns drawing
- Others guess the word
- Points awarded for correct guesses
- Real-time canvas synchronization

### Coming Soon:
- 🧠 Trivia/Quiz Game
- 🗳️ Voting/Survey Games
- ⌨️ Word Race

## 🚀 Quick Start

### Prerequisites
- Java 17 or higher
- Maven 3.6+
- Modern web browser

### Installation

1. **Clone the repository** (or you already have the files)

2. **Download JavaScript libraries**:
   ```bash
   download-libs.bat
   ```
   
   Or manually download:
   - SockJS: https://cdn.jsdelivr.net/npm/sockjs-client@1.6.1/dist/sockjs.min.js
   - STOMP: https://cdn.jsdelivr.net/npm/@stomp/stompjs@6.1.2/bundles/stomp.umd.min.js
   
   Place them in `src/main/resources/static/js/`

3. **Build the project**:
   ```bash
   mvn clean install
   ```

4. **Run the application**:
   ```bash
   mvn spring-boot:run
   ```

5. **Open your browser**:
   ```
   http://localhost:8085
   ```

## 📖 How to Play

### Step 1: Enter Username
- Open the app in your browser
- Enter a unique username
- Click "Continue"

### Step 2: Create or Join Room
- **Create Room**: Click "Create New Room", enter room name
- **Join Room**: Click "Join Room", enter the Room ID shared by host

### Step 3: Start Playing
- Wait for the host to start the game
- **If you're drawing**: Use the tools to draw the word shown
- **If you're guessing**: Type your guesses in the chat
- Earn points for correct guesses!

### Step 4: Win!
- Player with the highest score wins
- Play multiple rounds

## 🏗️ Project Structure

```
multiPlayerGame/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/multiplayer/game/
│   │   │       ├── MultiPlayerGameApplication.java
│   │   │       ├── config/
│   │   │       │   └── WebSocketConfig.java
│   │   │       ├── controller/
│   │   │       │   ├── GameController.java
│   │   │       │   └── WebController.java
│   │   │       ├── model/
│   │   │       │   ├── Player.java
│   │   │       │   ├── GameRoom.java
│   │   │       │   ├── DrawData.java
│   │   │       │   └── WebSocketMessage.java
│   │   │       └── service/
│   │   │           ├── RoomService.java
│   │   │           └── GameService.java
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/
│   │       │   │   ├── style.css
│   │       │   │   └── room.css
│   │       │   └── js/
│   │       │       ├── sockjs.min.js
│   │       │       ├── stomp.min.js
│   │       │       ├── index.js
│   │       │       └── room.js
│   │       ├── templates/
│   │       │   ├── index.html
│   │       │   └── room.html
│   │       └── application.properties
└── pom.xml
```

## 🔧 Technology Stack

### Backend
- **Spring Boot 3.1.5** - Application framework
- **Spring WebSocket** - Real-time communication
- **STOMP** - Messaging protocol
- **Maven** - Dependency management
- **Lombok** - Code simplification

### Frontend
- **HTML5 Canvas** - Drawing functionality
- **Vanilla JavaScript** - Client logic
- **SockJS** - WebSocket fallback
- **STOMP.js** - WebSocket client
- **CSS3** - Modern styling

## 🎨 Screenshots

### Home Page
Beautiful landing page with username input and room options.

### Game Room
- **Left Sidebar**: Player list with scores
- **Center**: Drawing canvas with tools
- **Right Sidebar**: Chat and guessing area

### Results Screen
Shows final scores and winner with countdown.

## 🌐 WebSocket Messages

The app uses STOMP over WebSocket with these message types:

### Client → Server
- `/app/room.create` - Create new room
- `/app/room.join` - Join existing room
- `/app/room.leave` - Leave room
- `/app/game.start` - Start game (host only)
- `/app/game.draw` - Send drawing data
- `/app/game.clear` - Clear canvas
- `/app/game.guess` - Send guess
- `/app/chat.message` - Send chat message

### Server → Client
- `/topic/room/{roomId}` - Room-wide broadcasts
- `/queue/player/{playerId}` - Player-specific messages

## 🔒 Configuration

Edit `src/main/resources/application.properties`:

```properties
# Server port
server.port=8085

# Maximum players per room (modify in GameRoom.java)
# Default: 30 players

# Round settings (modify in GameService.java)
# Default: 60 seconds per round
# Default: 3 rounds per game
```

## 🐛 Troubleshooting

### WebSocket connection fails
- Check firewall settings
- Ensure port 8085 is not blocked
- Try disabling browser extensions

### Canvas not drawing
- Make sure you're the current drawer
- Check browser console for errors
- Try refreshing the page

### Room not found
- Verify the Room ID is correct
- Room may have been closed (empty rooms auto-delete)

## 📝 Future Enhancements

- [ ] Add more game types (Trivia, Voting, Word Race)
- [ ] Persistent rooms and user accounts
- [ ] Game statistics and leaderboards
- [ ] Custom word lists
- [ ] Private rooms with passwords
- [ ] Spectator mode
- [ ] Mobile app version
- [ ] Voice chat integration

## 🤝 Contributing

This is a learning project! Feel free to:
- Add new games
- Improve UI/UX
- Fix bugs
- Add features

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Developer

Built with ❤️ for multiplayer gaming fun!

---

## 🎮 Enjoy playing with your friends! 🎮

