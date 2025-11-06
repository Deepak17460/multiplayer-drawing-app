package com.multiplayer.game.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Player {
    private String id;
    private String username;
    private String sessionId;
    private int score;
    private boolean isReady;
    private boolean isDrawing;
    private String avatar; // Optional: avatar color or image
    
    public Player(String id, String username, String sessionId) {
        this.id = id;
        this.username = username;
        this.sessionId = sessionId;
        this.score = 0;
        this.isReady = false;
        this.isDrawing = false;
        this.avatar = generateRandomColor();
    }
    
    private String generateRandomColor() {
        String[] colors = {"#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8", 
                          "#F7DC6F", "#BB8FCE", "#85C1E2", "#F8B739", "#52B788"};
        return colors[(int) (Math.random() * colors.length)];
    }
}

