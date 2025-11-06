package com.multiplayer.game.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DrawData {
    private double x;
    private double y;
    private double prevX;
    private double prevY;
    private String color;
    private int lineWidth;
    private boolean isDrawing;
}

