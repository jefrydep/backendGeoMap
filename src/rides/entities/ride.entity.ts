import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum RideStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

@Entity('rides')
export class Ride {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'passengerId' })
  passenger: User;

  @Column()
  passengerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'driverId' })
  driver: User;

  @Column({ nullable: true })
  driverId: string;

  @Column({ type: 'float' })
  pickupLatitude: number;

  @Column({ type: 'float' })
  pickupLongitude: number;

  @Column({ type: 'float' })
  destinationLatitude: number;

  @Column({ type: 'float' })
  destinationLongitude: number;

  @Column({
    type: 'enum',
    enum: RideStatus,
    default: RideStatus.PENDING
  })
  status: RideStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  fare: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
} 