// src/tracking/tracking.service.ts
import { Injectable } from '@nestjs/common';

export interface UserLocation {
  socketId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

@Injectable()
export class TrackingService {
  private users: Map<string, UserLocation> = new Map();

  updateUserLocation(socketId: string, latitude: number, longitude: number) {
    const timestamp = new Date().toISOString();
    this.users.set(socketId, { socketId, latitude, longitude, timestamp });
  }

  removeUser(socketId: string) {
    this.users.delete(socketId);
  }

  getAllLocations(): UserLocation[] {
    return Array.from(this.users.values());
  }
}
