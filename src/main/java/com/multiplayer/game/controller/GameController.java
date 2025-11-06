package com.multiplayer.game.controller;

import com.multiplayer.game.model.*;
import com.multiplayer.game.service.GameService;
import com.multiplayer.game.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

import java.util.*;

@Controller
public class GameController {
    
    @Autowired
    private RoomService roomService;
    
    @Autowired
    private GameService gameService;
    
    @MessageMapping("/room.create")
    public void createRoom(@Payload WebSocketMessage message, SimpMessageHeaderAccessor headerAccessor) {
        String playerId = message.getPlayerId();
        String username = message.getUsername();
        
        @SuppressWarnings("unchecked")
        Map<String, String> data = (Map<String, String>) message.getData();
        String roomName = data.getOrDefault("roomName", "Game Room");
        
        GameRoom room = roomService.createRoom(roomName, playerId, username);
        
        // Send room info back to creator
        gameService.sendToPlayer(room.getRoomId(), playerId, new WebSocketMessage(
            WebSocketMessage.MessageType.ROOM_UPDATE,
            room.getRoomId(),
            getRoomData(room)
        ));
    }
    
    @MessageMapping("/room.join")
    public void joinRoom(@Payload WebSocketMessage message) {
        String roomId = message.getRoomId();
        String playerId = message.getPlayerId();
        String username = message.getUsername();
        
        GameRoom room = roomService.joinRoom(roomId, playerId, username);
        
        if (room != null) {
            // Notify all players in room
            gameService.broadcastToRoom(roomId, new WebSocketMessage(
                WebSocketMessage.MessageType.PLAYER_JOINED,
                roomId,
                Map.of(
                    "player", getPlayerData(room.getPlayer(playerId)),
                    "message", username + " joined the room!"
                )
            ));
            
            // Send full room update to all players
            gameService.broadcastToRoom(roomId, new WebSocketMessage(
                WebSocketMessage.MessageType.ROOM_UPDATE,
                roomId,
                getRoomData(room)
            ));
        } else {
            gameService.sendToPlayer(roomId, playerId, new WebSocketMessage(
                WebSocketMessage.MessageType.ERROR,
                roomId,
                Map.of("message", "Failed to join room. Room may be full or not exist.")
            ));
        }
    }
    
    @MessageMapping("/room.leave")
    public void leaveRoom(@Payload WebSocketMessage message) {
        String playerId = message.getPlayerId();
        GameRoom room = roomService.getRoomByPlayerId(playerId);
        
        if (room != null) {
            String roomId = room.getRoomId();
            Player player = room.getPlayer(playerId);
            String username = player != null ? player.getUsername() : "Unknown";
            
            roomService.leaveRoom(playerId);
            
            // Notify remaining players
            gameService.broadcastToRoom(roomId, new WebSocketMessage(
                WebSocketMessage.MessageType.PLAYER_LEFT,
                roomId,
                Map.of(
                    "playerId", playerId,
                    "message", username + " left the room."
                )
            ));
            
            // Update room if still exists
            GameRoom updatedRoom = roomService.getRoom(roomId);
            if (updatedRoom != null) {
                gameService.broadcastToRoom(roomId, new WebSocketMessage(
                    WebSocketMessage.MessageType.ROOM_UPDATE,
                    roomId,
                    getRoomData(updatedRoom)
                ));
            }
        }
    }
    
    @MessageMapping("/game.start")
    public void startGame(@Payload WebSocketMessage message) {
        String roomId = message.getRoomId();
        String playerId = message.getPlayerId();
        
        if (!roomService.isRoomHost(roomId, playerId)) {
            gameService.sendToPlayer(roomId, playerId, new WebSocketMessage(
                WebSocketMessage.MessageType.ERROR,
                roomId,
                Map.of("message", "Only the host can start the game.")
            ));
            return;
        }
        
        GameRoom room = roomService.getRoom(roomId);
        if (room != null && room.getPlayerCount() >= 2) {
            gameService.startDrawingGame(roomId);
        } else {
            gameService.sendToPlayer(roomId, playerId, new WebSocketMessage(
                WebSocketMessage.MessageType.ERROR,
                roomId,
                Map.of("message", "Need at least 2 players to start the game.")
            ));
        }
    }
    
    @MessageMapping("/game.draw")
    public void handleDraw(@Payload WebSocketMessage message) {
        String roomId = message.getRoomId();
        String playerId = message.getPlayerId();
        
        GameRoom room = roomService.getRoom(roomId);
        if (room != null && playerId.equals(room.getCurrentDrawerId())) {
            // Broadcast drawing data to all players except drawer
            gameService.broadcastToRoom(roomId, new WebSocketMessage(
                WebSocketMessage.MessageType.DRAW,
                roomId,
                message.getData()
            ));
        }
    }
    
    @MessageMapping("/game.clear")
    public void handleClear(@Payload WebSocketMessage message) {
        String roomId = message.getRoomId();
        String playerId = message.getPlayerId();
        
        GameRoom room = roomService.getRoom(roomId);
        if (room != null && playerId.equals(room.getCurrentDrawerId())) {
            gameService.broadcastToRoom(roomId, new WebSocketMessage(
                WebSocketMessage.MessageType.CLEAR_CANVAS,
                roomId,
                null
            ));
        }
    }
    
    @MessageMapping("/game.selectWord")
    public void selectWord(@Payload WebSocketMessage message) {
        String roomId = message.getRoomId();
        String playerId = message.getPlayerId();
        
        @SuppressWarnings("unchecked")
        Map<String, String> data = (Map<String, String>) message.getData();
        String word = data.get("word");
        
        if (word != null && !word.trim().isEmpty()) {
            gameService.selectWord(roomId, playerId, word);
        }
    }
    
    @MessageMapping("/game.guess")
    public void handleGuess(@Payload WebSocketMessage message) {
        String roomId = message.getRoomId();
        String playerId = message.getPlayerId();
        
        @SuppressWarnings("unchecked")
        Map<String, String> data = (Map<String, String>) message.getData();
        String guess = data.get("guess");
        
        if (guess != null && !guess.trim().isEmpty()) {
            gameService.handleGuess(roomId, playerId, guess);
            
            // Broadcast chat message
            GameRoom room = roomService.getRoom(roomId);
            if (room != null) {
                Player player = room.getPlayer(playerId);
                
                // Check if player already guessed correctly (hide the actual guess)
                String displayGuess = room.getCorrectGuesses().contains(playerId) 
                    ? "***" 
                    : guess;
                
                gameService.broadcastToRoom(roomId, new WebSocketMessage(
                    WebSocketMessage.MessageType.CHAT_MESSAGE,
                    roomId,
                    Map.of(
                        "playerId", playerId,
                        "username", player.getUsername(),
                        "message", displayGuess,
                        "avatar", player.getAvatar()
                    )
                ));
            }
        }
    }
    
    @MessageMapping("/chat.message")
    public void handleChat(@Payload WebSocketMessage message) {
        String roomId = message.getRoomId();
        String playerId = message.getPlayerId();
        
        GameRoom room = roomService.getRoom(roomId);
        if (room != null) {
            Player player = room.getPlayer(playerId);
            
            @SuppressWarnings("unchecked")
            Map<String, String> data = (Map<String, String>) message.getData();
            String chatMessage = data.get("message");
            
            gameService.broadcastToRoom(roomId, new WebSocketMessage(
                WebSocketMessage.MessageType.CHAT_MESSAGE,
                roomId,
                Map.of(
                    "playerId", playerId,
                    "username", player.getUsername(),
                    "message", chatMessage,
                    "avatar", player.getAvatar()
                )
            ));
        }
    }
    
    private Map<String, Object> getRoomData(GameRoom room) {
        List<Map<String, Object>> playerList = new ArrayList<>();
        room.getPlayers().values().forEach(player -> 
            playerList.add(getPlayerData(player))
        );
        
        return Map.of(
            "roomId", room.getRoomId(),
            "roomName", room.getRoomName(),
            "hostId", room.getHostId(),
            "playerCount", room.getPlayerCount(),
            "maxPlayers", room.getMaxPlayers(),
            "players", playerList,
            "gameState", room.getGameState(),
            "currentGame", room.getCurrentGame() != null ? room.getCurrentGame() : GameType.NONE
        );
    }
    
    private Map<String, Object> getPlayerData(Player player) {
        return Map.of(
            "id", player.getId(),
            "username", player.getUsername(),
            "score", player.getScore(),
            "isReady", player.isReady(),
            "isDrawing", player.isDrawing(),
            "avatar", player.getAvatar()
        );
    }
}

