package com.multiplayer.game.service;

import com.multiplayer.game.model.*;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RoomService {
    
    private final Map<String, GameRoom> rooms = new ConcurrentHashMap<>();
    private final Map<String, String> playerToRoomMap = new ConcurrentHashMap<>();
    
    public GameRoom createRoom(String roomName, String hostId, String hostUsername) {
        String roomId = generateRoomId();
        GameRoom room = new GameRoom(roomId, roomName, hostId);
        
        Player host = new Player(hostId, hostUsername, hostId);
        room.addPlayer(host);
        
        rooms.put(roomId, room);
        playerToRoomMap.put(hostId, roomId);
        
        System.out.println("✅ Room created: " + roomId + " by " + hostUsername);
        return room;
    }
    
    public GameRoom joinRoom(String roomId, String playerId, String username) {
        GameRoom room = rooms.get(roomId);
        if (room == null) {
            System.out.println("❌ Room not found: " + roomId);
            return null;
        }
        
        Player player = new Player(playerId, username, playerId);
        if (!room.addPlayer(player)) {
            System.out.println("❌ Room full: " + roomId);
            return null;
        }
        
        playerToRoomMap.put(playerId, roomId);
        System.out.println("✅ Player joined: " + username + " -> Room: " + roomId);
        return room;
    }
    
    public void leaveRoom(String playerId) {
        String roomId = playerToRoomMap.remove(playerId);
        if (roomId != null) {
            GameRoom room = rooms.get(roomId);
            if (room != null) {
                room.removePlayer(playerId);
                System.out.println("👋 Player left: " + playerId + " from Room: " + roomId);
                
                // Remove room if empty
                if (room.isEmpty()) {
                    rooms.remove(roomId);
                    System.out.println("🗑️ Room removed (empty): " + roomId);
                }
            }
        }
    }
    
    public GameRoom getRoom(String roomId) {
        return rooms.get(roomId);
    }
    
    public GameRoom getRoomByPlayerId(String playerId) {
        String roomId = playerToRoomMap.get(playerId);
        return roomId != null ? rooms.get(roomId) : null;
    }
    
    public List<GameRoom> getAllRooms() {
        return new ArrayList<>(rooms.values());
    }
    
    public boolean isRoomHost(String roomId, String playerId) {
        GameRoom room = rooms.get(roomId);
        return room != null && room.getHostId().equals(playerId);
    }
    
    private String generateRoomId() {
        return "ROOM_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}

