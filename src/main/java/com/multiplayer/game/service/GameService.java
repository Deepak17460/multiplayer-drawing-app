package com.multiplayer.game.service;

import com.multiplayer.game.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.*;

@Service
public class GameService {
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    @Autowired
    private RoomService roomService;
    
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(5);
    private final Map<String, ScheduledFuture<?>> roomTimers = new ConcurrentHashMap<>();
    
    public void startDrawingGame(String roomId) {
        GameRoom room = roomService.getRoom(roomId);
        if (room == null || room.getPlayerCount() < 2) {
            return;
        }
        
        room.setCurrentGame(GameType.DRAWING);
        room.setGameState(GameState.PLAYING);
        room.setCurrentRound(1);
        
        startNewRound(roomId);
        
        broadcastToRoom(roomId, new WebSocketMessage(
            WebSocketMessage.MessageType.GAME_STARTED,
            roomId,
            Map.of(
                "gameType", GameType.DRAWING,
                "maxRounds", room.getMaxRounds(),
                "message", "Drawing game started! 🎨"
            )
        ));
    }
    
    public void startNewRound(String roomId) {
        GameRoom room = roomService.getRoom(roomId);
        if (room == null) return;
        
        // Select next drawer
        List<String> playerIds = new ArrayList<>(room.getPlayers().keySet());
        if (playerIds.isEmpty()) return;
        
        int drawerIndex = (room.getCurrentRound() - 1) % playerIds.size();
        String drawerId = playerIds.get(drawerIndex);
        room.setCurrentDrawerId(drawerId);
        
        // Reset drawing state
        room.getPlayers().values().forEach(p -> p.setDrawing(false));
        room.getPlayer(drawerId).setDrawing(true);
        
        // Get 3 random words for choice (Skribbl.io style)
        List<String> wordChoices = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            wordChoices.add(room.getRandomWord());
        }
        
        room.getCorrectGuesses().clear();
        
        // Broadcast round start (no word yet)
        broadcastToRoom(roomId, new WebSocketMessage(
            WebSocketMessage.MessageType.ROUND_START,
            roomId,
            Map.of(
                "round", room.getCurrentRound(),
                "drawerId", drawerId,
                "drawerName", room.getPlayer(drawerId).getUsername(),
                "wordHint", "_ _ _ _ _",
                "timeLimit", 60,
                "choosingWord", true
            )
        ));
        
        // Send word choices to drawer (Skribbl.io style)
        sendToPlayer(roomId, drawerId, new WebSocketMessage(
            WebSocketMessage.MessageType.WORD_CHOICE,
            roomId,
            Map.of("wordChoices", wordChoices)
        ));
    }
    
    public void selectWord(String roomId, String playerId, String word) {
        GameRoom room = roomService.getRoom(roomId);
        if (room == null || !playerId.equals(room.getCurrentDrawerId())) return;
        
        room.setCurrentWord(word);
        
        // Notify drawer with the actual word
        sendToPlayer(roomId, playerId, new WebSocketMessage(
            WebSocketMessage.MessageType.WORD_CONFIRMED,
            roomId,
            Map.of("word", word, "isDrawer", true)
        ));
        
        // Send word hint only to guessers (not the drawer)
        String wordHint = getWordHint(word);
        room.getPlayers().values().forEach(player -> {
            if (!player.getId().equals(playerId)) {
                sendToPlayer(roomId, player.getId(), new WebSocketMessage(
                    WebSocketMessage.MessageType.WORD_HINT_UPDATE,
                    roomId,
                    Map.of("wordHint", wordHint, "isDrawer", false)
                ));
            }
        });
        
        // Schedule round end (60 seconds)
        scheduleRoundEnd(roomId, 60);
    }
    
    public void handleGuess(String roomId, String playerId, String guess) {
        GameRoom room = roomService.getRoom(roomId);
        if (room == null || room.getCurrentWord() == null) return;
        
        Player player = room.getPlayer(playerId);
        if (player == null || player.isDrawing()) return;
        
        // Check if already guessed correctly
        if (room.getCorrectGuesses().contains(playerId)) return;
        
        String correctWord = room.getCurrentWord();
        String guessLower = guess.trim().toLowerCase();
        String correctLower = correctWord.toLowerCase();
        
        // Check if guess is correct
        if (guessLower.equals(correctLower)) {
            room.getCorrectGuesses().add(playerId);
            
            // Award points
            int points = calculatePoints(room.getCorrectGuesses().size(), 60);
            player.setScore(player.getScore() + points);
            
            broadcastToRoom(roomId, new WebSocketMessage(
                WebSocketMessage.MessageType.CORRECT_GUESS,
                roomId,
                Map.of(
                    "playerId", playerId,
                    "playerName", player.getUsername(),
                    "points", points
                )
            ));
            
            // If all players guessed, end round early
            if (room.getCorrectGuesses().size() >= room.getPlayerCount() - 1) {
                endRound(roomId);
            }
        } else if (isCloseGuess(guessLower, correctLower)) {
            // Skribbl.io feature: Show "Close!" for similar guesses
            sendToPlayer(roomId, playerId, new WebSocketMessage(
                WebSocketMessage.MessageType.CLOSE_GUESS,
                roomId,
                Map.of("message", "Close!")
            ));
        }
    }
    
    private boolean isCloseGuess(String guess, String correct) {
        // Check if guess is similar to correct word
        if (Math.abs(guess.length() - correct.length()) <= 2) {
            // Check Levenshtein distance
            int distance = levenshteinDistance(guess, correct);
            return distance <= 2 && distance > 0;
        }
        return false;
    }
    
    private int levenshteinDistance(String s1, String s2) {
        int[][] dp = new int[s1.length() + 1][s2.length() + 1];
        
        for (int i = 0; i <= s1.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= s2.length(); j++) dp[0][j] = j;
        
        for (int i = 1; i <= s1.length(); i++) {
            for (int j = 1; j <= s2.length(); j++) {
                if (s1.charAt(i-1) == s2.charAt(j-1)) {
                    dp[i][j] = dp[i-1][j-1];
                } else {
                    dp[i][j] = 1 + Math.min(Math.min(dp[i-1][j], dp[i][j-1]), dp[i-1][j-1]);
                }
            }
        }
        return dp[s1.length()][s2.length()];
    }
    
    private void scheduleRoundEnd(String roomId, int seconds) {
        // Cancel existing timer if any
        ScheduledFuture<?> existingTimer = roomTimers.get(roomId);
        if (existingTimer != null) {
            existingTimer.cancel(false);
        }
        
        // Schedule new timer
        ScheduledFuture<?> timer = scheduler.schedule(
            () -> endRound(roomId),
            seconds,
            TimeUnit.SECONDS
        );
        roomTimers.put(roomId, timer);
    }
    
    private void endRound(String roomId) {
        GameRoom room = roomService.getRoom(roomId);
        if (room == null) return;
        
        // Reveal word
        broadcastToRoom(roomId, new WebSocketMessage(
            WebSocketMessage.MessageType.ROUND_END,
            roomId,
            Map.of(
                "word", room.getCurrentWord(),
                "scores", getScoreboard(room)
            )
        ));
        
        // Check if game should end
        if (room.getCurrentRound() >= room.getMaxRounds()) {
            scheduler.schedule(() -> endGame(roomId), 5, TimeUnit.SECONDS);
        } else {
            // Start next round after 5 seconds
            room.setCurrentRound(room.getCurrentRound() + 1);
            scheduler.schedule(() -> startNewRound(roomId), 5, TimeUnit.SECONDS);
        }
    }
    
    private void endGame(String roomId) {
        GameRoom room = roomService.getRoom(roomId);
        if (room == null) return;
        
        room.setGameState(GameState.GAME_END);
        
        broadcastToRoom(roomId, new WebSocketMessage(
            WebSocketMessage.MessageType.GAME_END,
            roomId,
            Map.of(
                "finalScores", getScoreboard(room),
                "winner", getWinner(room)
            )
        ));
        
        // Reset room after 10 seconds
        scheduler.schedule(() -> resetRoom(roomId), 10, TimeUnit.SECONDS);
    }
    
    private void resetRoom(String roomId) {
        GameRoom room = roomService.getRoom(roomId);
        if (room == null) return;
        
        room.setGameState(GameState.WAITING);
        room.setCurrentGame(GameType.NONE);
        room.setCurrentRound(0);
        room.getPlayers().values().forEach(p -> {
            p.setScore(0);
            p.setReady(false);
            p.setDrawing(false);
        });
        room.getCorrectGuesses().clear();
    }
    
    private String getWordHint(String word) {
        StringBuilder hint = new StringBuilder();
        for (int i = 0; i < word.length(); i++) {
            hint.append("_ ");
        }
        return hint.toString().trim();
    }
    
    private int calculatePoints(int position, int timeRemaining) {
        int basePoints = 100;
        int positionBonus = Math.max(0, 50 - (position * 10));
        int timeBonus = timeRemaining / 2;
        return basePoints + positionBonus + timeBonus;
    }
    
    private List<Map<String, Object>> getScoreboard(GameRoom room) {
        List<Map<String, Object>> scoreboard = new ArrayList<>();
        room.getPlayers().values().stream()
            .sorted((p1, p2) -> Integer.compare(p2.getScore(), p1.getScore()))
            .forEach(player -> scoreboard.add(Map.of(
                "playerId", player.getId(),
                "username", player.getUsername(),
                "score", player.getScore(),
                "avatar", player.getAvatar()
            )));
        return scoreboard;
    }
    
    private Map<String, Object> getWinner(GameRoom room) {
        Player winner = room.getPlayers().values().stream()
            .max(Comparator.comparingInt(Player::getScore))
            .orElse(null);
        
        if (winner == null) return Map.of();
        
        return Map.of(
            "playerId", winner.getId(),
            "username", winner.getUsername(),
            "score", winner.getScore(),
            "avatar", winner.getAvatar()
        );
    }
    
    public void broadcastToRoom(String roomId, WebSocketMessage message) {
        messagingTemplate.convertAndSend("/topic/room/" + roomId, message);
    }
    
    public void sendToPlayer(String roomId, String playerId, WebSocketMessage message) {
        messagingTemplate.convertAndSend("/queue/player/" + playerId, message);
    }
}

