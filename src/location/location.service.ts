import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './entities/location.entity';
import { LocationDto } from './dto/location.dto';
import { EtaRequestDto, EtaResponseDto } from './dto/eta.dto';

@Injectable()
export class LocationService {
  private readonly AVERAGE_SPEED = 50; // km/h
  private readonly TRAFFIC_FACTORS = {
    low: 1,
    medium: 1.5,
    high: 2,
  };

  constructor(
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
  ) {}

  async updateLocation(userId: string, locationDto: LocationDto): Promise<Location> {
    let location = await this.locationRepository.findOne({ where: { userId } });

    if (!location) {
      location = this.locationRepository.create({
        userId,
        ...locationDto,
      });
    } else {
      Object.assign(location, locationDto);
    }

    return this.locationRepository.save(location);
  }

  async getLocation(userId: string): Promise<Location> {
    return this.locationRepository.findOne({ where: { userId } });
  }

  async getNearbyUsers(latitude: number, longitude: number, radius: number): Promise<Location[]> {
    // Implementar búsqueda de usuarios cercanos usando PostGIS o una consulta personalizada
    // Por ahora, retornamos todos los usuarios
    return this.locationRepository.find();
  }

  async calculateETA(etaRequest: EtaRequestDto): Promise<EtaResponseDto> {
    const distance = this.calculateDistance(
      etaRequest.originLatitude,
      etaRequest.originLongitude,
      etaRequest.destinationLatitude,
      etaRequest.destinationLongitude,
    );

    // Determinar nivel de tráfico basado en la hora del día
    const hour = new Date().getHours();
    let trafficLevel: 'low' | 'medium' | 'high';
    if (hour >= 7 && hour <= 9 || hour >= 17 && hour <= 19) {
      trafficLevel = 'high';
    } else if (hour >= 10 && hour <= 16) {
      trafficLevel = 'medium';
    } else {
      trafficLevel = 'low';
    }

    // Calcular velocidad promedio considerando el tráfico
    const averageSpeed = etaRequest.currentSpeed || this.AVERAGE_SPEED;
    const adjustedSpeed = averageSpeed / this.TRAFFIC_FACTORS[trafficLevel];

    // Calcular duración en minutos
    const duration = (distance / adjustedSpeed) * 60;

    // Calcular hora estimada de llegada
    const estimatedArrivalTime = new Date(Date.now() + duration * 60 * 1000);

    return {
      distance,
      duration,
      trafficLevel,
      estimatedArrivalTime,
    };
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