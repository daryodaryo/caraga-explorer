import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { DestinationsService } from './destinations.service';
import {
  CreateDestinationDto,
  CreateReviewDto,
  FilterDestinationsDto,
  UpdateDestinationDto,
} from './dto/destination.dto';

@ApiTags('Destinations')
@Controller('destinations')
export class DestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

  @Public()
  @Get()
  findAll(@Query() query: FilterDestinationsDto) {
    return this.destinationsService.findAll(query);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.destinationsService.findOne(id);
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post()
  create(@Body() dto: CreateDestinationDto) {
    return this.destinationsService.create(dto);
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDestinationDto) {
    return this.destinationsService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.destinationsService.remove(id);
  }

  @Public()
  @Get(':id/reviews')
  getReviews(@Param('id') id: string) {
    return this.destinationsService.getReviews(id);
  }

  @ApiBearerAuth()
  @Post(':id/reviews')
  addReview(
    @Param('id') id: string,
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreateReviewDto,
  ) {
    return this.destinationsService.addReview(id, user.userId, dto);
  }
}
