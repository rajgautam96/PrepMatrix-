package com.prepmatrix.websocket;

import com.fasterxml.jackson.databind.*;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.util.UriComponentsBuilder;

@Component
public class RoomHandler extends TextWebSocketHandler {
  private final ConcurrentMap<String, Set<WebSocketSession>> rooms = new ConcurrentHashMap<>();
  private final ConcurrentMap<String, String> memberships = new ConcurrentHashMap<>();
  private final ObjectMapper mapper;

  public RoomHandler(ObjectMapper mapper) {
    this.mapper = mapper;
  }

  @Override
  public synchronized void afterConnectionEstablished(WebSocketSession session) throws Exception {
    String room =
        UriComponentsBuilder.fromUri(Objects.requireNonNull(session.getUri()))
            .build()
            .getQueryParams()
            .getFirst("room");
    if (room == null || !room.matches("[A-Za-z0-9_-]{20,80}")) {
      session.close(CloseStatus.BAD_DATA);
      return;
    }
    Set<WebSocketSession> peers = rooms.computeIfAbsent(room, k -> ConcurrentHashMap.newKeySet());
    if (peers.size() >= 2) {
      session.sendMessage(new TextMessage("{\"type\":\"full\"}"));
      session.close(CloseStatus.POLICY_VIOLATION);
      return;
    }
    session.setTextMessageSizeLimit(65536);
    peers.add(session);
    memberships.put(session.getId(), room);
  }

  @Override
  protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
    String room = memberships.get(session.getId());
    if (room == null || message.getPayloadLength() > 60000) return;
    JsonNode data = mapper.readTree(message.getPayload());
    String type = data.path("type").asText();
    if (!Set.of("join", "offer", "answer", "ice", "code", "chat").contains(type)) return;
    for (WebSocketSession peer : rooms.getOrDefault(room, Set.of()))
      if (!peer.getId().equals(session.getId()) && peer.isOpen())
        synchronized (peer) {
          if (peer.isOpen()) peer.sendMessage(message);
        }
  }

  @Override
  public synchronized void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
    String room = memberships.remove(session.getId());
    if (room == null) return;
    Set<WebSocketSession> peers = rooms.get(room);
    if (peers != null) {
      peers.remove(session);
      if (peers.isEmpty()) rooms.remove(room);
    }
  }
}
