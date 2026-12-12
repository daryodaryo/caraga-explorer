import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';
import { FavoritesService } from './favorites.service';

@ApiTags('Favorites')
@ApiBearerAuth()
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  list(@CurrentUser() user: JwtUserPayload) {
    return this.favoritesService.listByUser(user.userId);
  }

  @Post(':destinationId')
  add(
    @CurrentUser() user: JwtUserPayload,
    @Param('destinationId') destinationId: string,
  ) {
    return this.favoritesService.add(user.userId, destinationId);
  }

  @Delete(':destinationId')
  remove(
    @CurrentUser() user: JwtUserPayload,
    @Param('destinationId') destinationId: string,
  ) {
    return this.favoritesService.remove(user.userId, destinationId);
  }
}