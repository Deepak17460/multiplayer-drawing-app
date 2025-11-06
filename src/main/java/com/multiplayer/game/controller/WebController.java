package com.multiplayer.game.controller;

import com.multiplayer.game.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class WebController {
    
    @Autowired
    private RoomService roomService;
    
    @GetMapping("/")
    public String index() {
        return "index";
    }
    
    @GetMapping("/room/{roomId}")
    public String room(@PathVariable String roomId, Model model) {
        model.addAttribute("roomId", roomId);
        return "room";
    }
    
    @GetMapping("/lobby")
    public String lobby(Model model) {
        model.addAttribute("rooms", roomService.getAllRooms());
        return "lobby";
    }
}

