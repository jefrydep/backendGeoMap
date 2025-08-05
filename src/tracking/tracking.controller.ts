import { Controller, Post, Body } from '@nestjs/common';
import { TrackingService } from './tracking.service';
import { TrackingGateway } from './tracking.gateway';
import { CreateTrackingDto } from './dto/create-tracking.dto';

@Controller('tracking')
export class TrackingController {
  constructor(
    private readonly trackingService: TrackingService,
    private readonly trackingGateway: TrackingGateway,
  ) {}

  @Post('simulate')
  simulateLocation(@Body() body: CreateTrackingDto) {
    // Guarda en memoria la ubicación simulada
    this.trackingService.updateCurrentLocation(body);

    // Obtiene todas las ubicaciones activas
    const allLocations = this.trackingService.getAllCurrentLocations();

    // Envía a todos los clientes conectados por WebSocket
    this.trackingGateway.server.emit('location-update', allLocations);

    return {
      success: true,
      message: 'Ubicación simulada enviada correctamente',
      data: allLocations,
    };
  }
}
