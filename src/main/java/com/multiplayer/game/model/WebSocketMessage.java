package com.multiplayer.game.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WebSocketMessage {
    private MessageType type;
    private String roomId;
    private String playerId;
    private String username;
    private Object data;
    private long timestamp;
    
    public WebSocketMessage(MessageType type, String roomId, Object data) {
        this.type = type;
        this.roomId = roomId;
        this.data = data;
        this.timestamp = System.currentTimeMillis();
    }
    
    public enum MessageType {
        // Room management
        CREATE_ROOM,
        JOIN_ROOM,
        LEAVE_ROOM,
        ROOM_UPDATE,
        PLAYER_JOINED,
        PLAYER_LEFT,
        
        // Game selection
        SELECT_GAME,
        GAME_SELECTED,
        
        // Game flow
        START_GAME,
        GAME_STARTED,
        ROUND_START,
        ROUND_END,
        GAME_END,
        
        // Drawing game
        DRAW,
        CLEAR_CANVAS,
        GUESS,
        CORRECT_GUESS,
        WORD_REVEAL,
        WORD_CHOICE,        // Skribbl.io: Send 3 word options
        WORD_SELECTED,      // Skribbl.io: Drawer selected a word
        WORD_CONFIRMED,     // Skribbl.io: Confirm word selection
        WORD_HINT_UPDATE,   // Skribbl.io: Update word hints
        CLOSE_GUESS,        // Skribbl.io: "Close!" notification
        
        // Chat
        CHAT_MESSAGE,
        SYSTEM_MESSAGE,
        
        // Error
        ERROR
    }
}

