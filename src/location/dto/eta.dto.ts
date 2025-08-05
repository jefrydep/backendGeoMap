import { IsNumber, IsNotEmpty, IsOptional } from 'class-validator';

export class EtaRequestDto {
  @IsNumber()
  @IsNotEmpty()
  originLatitude: number;

  @IsNumber()
  @IsNotEmpty()
  originLongitude: number;

  @IsNumber()
  @IsNotEmpty()
  destinationLatitude: number;

  @IsNumber()
  @IsNotEmpty()
  destinationLongitude: number;

  @IsNumber()
  @IsOptional()
  currentSpeed?: number;
}

export class EtaResponseDto {
  distance: number; // en kilómetros
  duration: number; // en minutos
  trafficLevel: 'low' | 'medium' | 'high';
  estimatedArrivalTime: Date;
} 