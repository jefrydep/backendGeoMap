// src/location/location.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { LocationService } from './location.service';
import { LocationDto } from './dto/location.dto';
import { EtaRequestDto } from './dto/eta.dto';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'location',
})
export class LocationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers: Map<string, Socket> = new Map();
  private userLocations: Map<string, LocationDto> = new Map();
  private locationUpdateIntervals: Map<string, NodeJS.Timeout> = new Map();
  private readonly UPDATE_INTERVAL = 5000; // 5 segundos

  constructor(private readonly locationService: LocationService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      const userId = client.handshake.auth.userId;
      this.connectedUsers.set(userId, client);
      
      // Unirse a la sala de ubicaciones
      client.join('locations');
      
      // Iniciar actualizaciones periódicas de ubicación
      this.startLocationUpdates(userId, client);
      
      // Enviar ubicaciones actuales al nuevo usuario
      const currentLocations = Array.from(this.userLocations.entries()).map(([id, location]) => ({
        userId: id,
        ...location,
      }));
      client.emit('currentLocations', currentLocations);
      
      console.log(`User connected to location tracking: ${userId}`);
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    this.connectedUsers.delete(userId);
    this.userLocations.delete(userId);
    
    // Detener actualizaciones periódicas
    const interval = this.locationUpdateIntervals.get(userId);
    if (interval) {
      clearInterval(interval);
      this.locationUpdateIntervals.delete(userId);
    }
    
    // Notificar a todos los usuarios que este usuario se desconectó
    this.server.to('locations').emit('userDisconnected', { userId });
    
    console.log(`User disconnected from location tracking: ${userId}`);
  }

  private startLocationUpdates(userId: string, client: Socket) {
    // Detener cualquier intervalo existente
    const existingInterval = this.locationUpdateIntervals.get(userId);
    if (existingInterval) {
      clearInterval(existingInterval);
    }

    // Crear nuevo intervalo para actualizaciones periódicas
    const interval = setInterval(async () => {
      try {
        const lastLocation = this.userLocations.get(userId);
        if (lastLocation) {
          // Emitir actualización a todos los usuarios
          this.server.to('locations').emit('locationUpdate', {
            userId,
            ...lastLocation,
          });
        }
      } catch (error) {
        console.error('Error in location update interval:', error);
      }
    }, this.UPDATE_INTERVAL);

    this.locationUpdateIntervals.set(userId, interval);
  }

  @SubscribeMessage('updateLocation')
  async handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() locationDto: LocationDto,
  ) {
    try {
      const userId = client.handshake.auth.userId;
      
      // Actualizar ubicación en el mapa
      this.userLocations.set(userId, locationDto);
      
      // Guardar en la base de datos
      await this.locationService.updateLocation(userId, locationDto);
      
      // Emitir actualización a todos los usuarios
      this.server.to('locations').emit('locationUpdate', {
        userId,
        ...locationDto,
      });
    } catch (error) {
      console.error('Error updating location:', error);
      client.emit('error', { message: 'Error updating location' });
    }
  }

  @SubscribeMessage('getNearbyUsers')
  async handleGetNearbyUsers(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { latitude: number; longitude: number; radius: number },
  ) {
    try {
      const userId = client.handshake.auth.userId;
      const nearbyUsers = Array.from(this.userLocations.entries())
        .filter(([id, location]) => {
          if (id === userId) return false;
          const distance = this.calculateDistance(
            data.latitude,
            data.longitude,
            location.latitude,
            location.longitude,
          );
          return distance <= data.radius;
        })
        .map(([id, location]) => ({
          userId: id,
          ...location,
        }));

      client.emit('nearbyUsers', nearbyUsers);
    } catch (error) {
      console.error('Error getting nearby users:', error);
      client.emit('error', { message: 'Error getting nearby users' });
    }
  }

  @SubscribeMessage('calculateETA')
  async handleCalculateETA(
    @ConnectedSocket() client: Socket,
    @MessageBody() etaRequest: EtaRequestDto,
  ) {
    try {
      const eta = await this.locationService.calculateETA(etaRequest);
      client.emit('etaUpdate', eta);
    } catch (error) {
      console.error('Error calculating ETA:', error);
      client.emit('error', { message: 'Error calculating ETA' });
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
