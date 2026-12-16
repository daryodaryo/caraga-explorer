import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateDestinationDto,
  CreateReviewDto,
  FilterDestinationsDto,
  UpdateDestinationDto,
} from './dto/destination.dto';

@Injectable()
export class DestinationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FilterDestinationsDto) {
    const where: Prisma.DestinationWhereInput = { isPublished: true };

    if (query.category && query.category !== 'All') {
      where.category = query.category;
    }
    if (query.hiddenGem === 'true') {
      where.hiddenGem = true;
    }

    const term = query.search?.trim();
    if (term) {
      where.OR = [
        { name: { contains: term, mode: 'insensitive' } },
        { province: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      ];
    }

    return this.prisma.destination.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const destination = await this.prisma.destination.findFirst({
      where: { id, isPublished: true },
      include: { reviews: true },
    });
    if (!destination) {
      throw new NotFoundException(`Destination '${id}' not found`);
    }
    return destination;
  }

  async create(dto: CreateDestinationDto) {
    const budget = dto.budget ?? (dto.plan as any)?.budget ?? null;
    const plan = dto.plan
      ? { ...dto.plan, ...(budget ? { budget } : {}) }
      : undefined;

    return this.prisma.destination.create({
      data: {
        id: dto.id,
        name: dto.name,
        province: dto.province,
        category: dto.category,
        description: dto.description,
        image: dto.image,
        alt: dto.alt,
        duration: dto.duration,
        budget,
        hiddenGem: dto.hiddenGem ?? false,
        isPublished: dto.isPublished ?? true,
        gallery: (dto.gallery ?? [
          { src: dto.image, alt: dto.alt },
        ]) as unknown as Prisma.InputJsonValue,
        plan: plan as unknown as Prisma.InputJsonValue | undefined,
      },
    });
  }

  async update(id: string, dto: UpdateDestinationDto) {
    const existing = await this.prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Destination '${id}' not found`);
    }

    const { plan: dtoPlan, gallery, budget: dtoBudget, ...rest } = dto;
    const data: Prisma.DestinationUpdateInput = { ...rest };

    let plan: any = dtoPlan !== undefined ? dtoPlan : existing.plan;
    let budget = dtoBudget;

    if (dtoBudget !== undefined && plan) {
      plan = { ...plan, budget: dtoBudget };
    } else if (dtoBudget === undefined && (dtoPlan as any)?.budget) {
      budget = (dtoPlan as any).budget;
    }

    if (budget !== undefined) data.budget = budget;
    if (dtoPlan !== undefined || dtoBudget !== undefined) {
      data.plan = plan ?? Prisma.DbNull;
    }
    if (gallery !== undefined) {
      data.gallery = gallery as unknown as Prisma.InputJsonValue;
    }

    return this.prisma.destination.update({ where: { id }, data });
  }

  async remove(id: string) {
    const existing = await this.prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Destination '${id}' not found`);
    }
    await this.prisma.destination.delete({ where: { id } });
    return { deleted: true, id };
  }

  async getReviews(destinationId: string) {
    await this.findOne(destinationId);
    return this.prisma.review.findMany({
      where: { destinationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addReview(destinationId: string, userId: string, dto: CreateReviewDto) {
    await this.findOne(destinationId);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.prisma.review.create({
      data: {
        destinationId,
        userId,
        name: user.fullName,
        rating: dto.rating,
        comment: dto.comment.trim(),
      },
    });
  }
}
