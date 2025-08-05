export class LocationDto {
  userId: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
  isAvailable?: boolean;
  heading?: number; // Dirección en la que se mueve el usuario (en grados)
  speed?: number; // Velocidad en km/h
  accuracy?: number; // Precisión de la ubicación en metros
} 