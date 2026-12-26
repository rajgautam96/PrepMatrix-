package com.prepmatrix.config;

import com.prepmatrix.websocket.RoomHandler;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
  private final RoomHandler handler;

  @Value("${app.allowed-origins}")
  private String origins;

  public WebSocketConfig(RoomHandler handler) {
    this.handler = handler;
  }

  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    registry.addHandler(handler, "/ws/room").setAllowedOrigins(origins.split(","));
  }
}
