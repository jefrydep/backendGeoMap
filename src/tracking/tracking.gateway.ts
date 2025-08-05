// src/tracking/tracking.gateway.ts
import {
  WebSocketGateway,
  SubscribeMessage,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { TrackingService } from './tracking.service';
import { CreateTrackingDto } from './dto/create-tracking.dto';

@WebSocketGateway({ cors: { origin: '*' } })
export class TrackingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly trackingService: TrackingService) {}

  handleConnection(client: Socket) {
    console.log('📡 Cliente conectado:', client.id);
  }

  handleDisconnect(client: Socket) {
    console.log('❌ Cliente desconectado:', client.id);
    // si tuvieras el ID, podrías remover su ubicación
  }

  @SubscribeMessage('send-location')
  async handleLocation(@MessageBody() data: CreateTrackingDto) {
    console.log('📍 Ubicación recibida:', data);

    // Actualiza en memoria
    this.trackingService.updateCurrentLocation(data);

    // Guarda en base de datos
    await this.trackingService.saveLocation(data);

    // Envía a todos los clientes la ubicación actualizada
    this.server.emit('location-update', this.trackingService.getAllCurrentLocations());
  }
}
