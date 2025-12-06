package com.escuelaing.message.service;

import com.escuelaing.message.model.Message;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class MessageService {

    private final Map<String, Message> messages = new ConcurrentHashMap<>();
    private long messageCounter = 0;

    public Message createMessage(String messageText, String clientIp) {
        String messageId = String.valueOf(++messageCounter);
        Message message = new Message(messageText, clientIp, LocalDateTime.now());
        messages.put(messageId, message);
        return message;
    }

    public List<Message> getLastMessages(int limit) {
        return messages.values().stream()
                .sorted(Comparator.comparing(Message::getTimestamp).reversed())
                .limit(limit)
                .collect(Collectors.toList());
    }
}