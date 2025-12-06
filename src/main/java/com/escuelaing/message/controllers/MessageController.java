package com.escuelaing.message.controllers;

import com.escuelaing.message.model.Message;
import com.escuelaing.message.model.MessageRequest;
import com.escuelaing.message.service.MessageService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    @Autowired
    private MessageService messageService;

    @PostMapping
    public ResponseEntity<List<Message>> createMessage(
            @RequestBody MessageRequest messageRequest,
            HttpServletRequest request) {

        String clientIp = getClientIp(request);
        messageService.createMessage(messageRequest.getMessage(), clientIp);

        List<Message> lastMessages = messageService.getLastMessages(10);
        return ResponseEntity.ok(lastMessages);
    }

    @GetMapping
    public ResponseEntity<List<Message>> getMessages() {
        List<Message> lastMessages = messageService.getLastMessages(10);
        return ResponseEntity.ok(lastMessages);
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }

        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp;
        }

        return request.getRemoteAddr();
    }
}