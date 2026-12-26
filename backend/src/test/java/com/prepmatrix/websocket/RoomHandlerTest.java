package com.prepmatrix.websocket;

import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import org.junit.jupiter.api.Test;
import org.springframework.web.socket.*;

class RoomHandlerTest {
  private WebSocketSession peer(String id) {
    WebSocketSession session = mock(WebSocketSession.class);
    when(session.getId()).thenReturn(id);
    when(session.getUri())
        .thenReturn(URI.create("ws://localhost/ws/room?room=93b21afe-2896-4d70-88a6-a5d852f0cfec"));
    when(session.isOpen()).thenReturn(true);
    return session;
  }

  @Test
  void relaysMessagesOnlyToPartnerAndRejectsThirdPeer() throws Exception {
    RoomHandler handler = new RoomHandler(new ObjectMapper());
    WebSocketSession first = peer("a"), second = peer("b"), third = peer("c");
    handler.afterConnectionEstablished(first);
    handler.afterConnectionEstablished(second);
    handler.afterConnectionEstablished(third);
    verify(third).close(CloseStatus.POLICY_VIOLATION);
    TextMessage message = new TextMessage("{\"type\":\"chat\",\"text\":\"Hello\"}");
    handler.handleTextMessage(first, message);
    verify(second).sendMessage(message);
    verify(first, never()).sendMessage(message);
    handler.afterConnectionClosed(second, CloseStatus.NORMAL);
    handler.handleTextMessage(first, message);
    verify(second, times(1)).sendMessage(message);
  }
}
