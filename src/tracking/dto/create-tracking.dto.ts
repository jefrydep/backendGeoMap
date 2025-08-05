// src/tracking/dto/create-tracking.dto.ts
import { IsString, IsNumber } from 'class-validator';

export class CreateTrackingDto {
  @IsString()
  unitId: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;
}
