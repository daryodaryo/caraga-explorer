import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Destination, Favorite } from '../database/entities';
import { FavoritesController } from './favorites.controller';
import { FavoritesService } from './favorites.service';

@Module({
  imports: [TypeOrmModule.forFeature([Favorite, Destination])],
  controllers: [FavoritesController],
  providers: [FavoritesService],
})
export class FavoritesModule {}