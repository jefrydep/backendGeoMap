import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocationGateway } from './location.gateway';
import { LocationService } from './location.service';
import { Location } from './entities/location.entity';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Location]),
    UsersModule,
    AuthModule,
  ],
  providers: [LocationGateway, LocationService],
  exports: [LocationService],
})
export class LocationModule {}
