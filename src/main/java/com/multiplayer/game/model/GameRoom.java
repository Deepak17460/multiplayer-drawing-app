package com.multiplayer.game.model;

import lombok.Data;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Data
public class GameRoom {
    private String roomId;
    private String roomName;
    private String hostId;
    private int maxPlayers;
    private Map<String, Player> players;
    private GameType currentGame;
    private GameState gameState;
    private long createdAt;
    
    // Drawing game specific
    private String currentWord;
    private String currentDrawerId;
    private int currentRound;
    private int maxRounds;
    private List<String> wordList;
    private Set<String> correctGuesses;
    
    public GameRoom(String roomId, String roomName, String hostId) {
        this.roomId = roomId;
        this.roomName = roomName;
        this.hostId = hostId;
        this.maxPlayers = 30; // Support up to 30 players
        this.players = new ConcurrentHashMap<>();
        this.gameState = GameState.WAITING;
        this.createdAt = System.currentTimeMillis();
        this.currentRound = 0;
        this.maxRounds = 3;
        this.correctGuesses = new HashSet<>();
        initializeWordList();
    }
    
    public boolean addPlayer(Player player) {
        if (players.size() >= maxPlayers) {
            return false;
        }
        players.put(player.getId(), player);
        return true;
    }
    
    public void removePlayer(String playerId) {
        players.remove(playerId);
        // If host leaves, assign new host
        if (hostId.equals(playerId) && !players.isEmpty()) {
            hostId = players.keySet().iterator().next();
        }
    }
    
    public Player getPlayer(String playerId) {
        return players.get(playerId);
    }
    
    public int getPlayerCount() {
        return players.size();
    }
    
    public boolean isEmpty() {
        return players.isEmpty();
    }
    
    private void initializeWordList() {
        wordList = new ArrayList<>(Arrays.asList(
            "apple", "banana", "car", "dog", "elephant", "flower", "guitar", 
            "house", "island", "jacket", "kite", "laptop", "mountain", "ocean",
            "pizza", "queen", "rainbow", "sunset", "tree", "umbrella", "volcano",
            "waterfall", "xylophone", "yacht", "zebra", "computer", "coffee",
            "basketball", "butterfly", "camera", "dragon", "fireworks", "helicopter"
        ));
    }
    
    public String getRandomWord() {
        if (wordList.isEmpty()) {
            initializeWordList();
        }
        return wordList.get(new Random().nextInt(wordList.size()));
    }
}

