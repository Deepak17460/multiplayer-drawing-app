package com.multiplayer.game;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MultiPlayerGameApplication {

    public static void main(String[] args) {
        SpringApplication.run(MultiPlayerGameApplication.class, args);
        System.out.println("===========================================");
        System.out.println("🎮 MultiPlayer Game Platform Started!");
        System.out.println("🌐 Access at: http://localhost:8085");
        System.out.println("===========================================");
    }
}

