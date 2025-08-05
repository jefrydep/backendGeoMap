import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('locations')
export class Location {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column('decimal', { precision: 10, scale: 8 })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  longitude: number;

  @Column({ default: true })
  isAvailable: boolean;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  heading: number;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  speed: number;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  accuracy: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
} 