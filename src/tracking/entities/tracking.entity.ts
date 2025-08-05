// src/tracking/entities/tracking.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class Tracking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  //   @Column()
  //   unitId: string;

  @Column('float')
  latitude: number;

  @Column('float')
  longitude: number;

  @CreateDateColumn()
  timestamp: Date;
}
