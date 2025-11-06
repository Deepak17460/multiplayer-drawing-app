package com.multiplayer.game.model;

public enum GameState {
    WAITING,        // Waiting for players
    SELECTING_GAME, // Players voting on game
    STARTING,       // Game about to start
    PLAYING,        // Game in progress
    ROUND_END,      // Round ended, showing scores
    GAME_END        // Game ended
}

