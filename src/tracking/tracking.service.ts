// src/tracking/tracking.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Tracking } from './entities/tracking.entity';
import { Repository } from 'typeorm';
import { CreateTrackingDto } from './dto/create-tracking.dto';

@Injectable()
export class TrackingService {
  constructor(
    @InjectRepository(Tracking)
    private trackingRepo: Repository<Tracking>,
  ) {}

  // En memoria: posiciones actuales
  private currentLocations = new Map<string, CreateTrackingDto>();

  async saveLocation(data: CreateTrackingDto) {
    const entity = this.trackingRepo.create(data);
    await this.trackingRepo.save(entity);
  }

  updateCurrentLocation(data: CreateTrackingDto) {
    this.currentLocations.set(data.unitId, data);
  }

  getAllCurrentLocations(): CreateTrackingDto[] {
    return Array.from(this.currentLocations.values());
  }

  removeLocation(unitId: string) {
    this.currentLocations.delete(unitId);
  }
}
