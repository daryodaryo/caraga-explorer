import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Destination, Review, User } from '../database/entities';
import {
  CreateDestinationDto,
  CreateReviewDto,
  FilterDestinationsDto,
  UpdateDestinationDto,
} from './dto/destination.dto';

@Injectable()
export class DestinationsService {
  constructor(
    @InjectRepository(Destination)
    private readonly destRepo: Repository<Destination>,
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findAll(query: FilterDestinationsDto) {
    const qb = this.destRepo
      .createQueryBuilder('dest')
      .where('dest.isPublished = :isPublished', { isPublished: true });

    if (query.category && query.category !== 'All') {
      qb.andWhere('dest.category = :category', { category: query.category });
    }

    if (query.hiddenGem === 'true') {
      qb.andWhere('dest.hiddenGem = :hiddenGem', { hiddenGem: true });
    }

    if (query.search?.trim()) {
      const term = `%${query.search.trim()}%`;
      qb.andWhere(
        '(dest.name ILIKE :term OR dest.province ILIKE :term OR dest.description ILIKE :term)',
        { term },
      );
    }

    return qb.orderBy('dest.createdAt', 'ASC').getMany();
  }

  async findOne(id: string) {
    const destination = await this.destRepo.findOne({
      where: { id, isPublished: true },
      relations: { reviews: true },
    });

    if (!destination) {
      throw new NotFoundException(`Destination '${id}' not found`);
    }

    return destination;
  }

  async create(dto: CreateDestinationDto) {
    const budget = dto.budget ?? (dto.plan as any)?.budget ?? null;
    const plan = dto.plan
      ? {
          ...dto.plan,
          ...(budget ? { budget } : {}),
        }
      : dto.plan;

    const dest = this.destRepo.create({
      ...dto,
      budget,
      plan,
      hiddenGem: dto.hiddenGem ?? false,
      gallery: dto.gallery ?? [{ src: dto.image, alt: dto.alt }],
      isPublished: dto.isPublished ?? true,
    });
    return this.destRepo.save(dest);
  }

  async update(id: string, dto: UpdateDestinationDto) {
    const destination = await this.destRepo.findOne({ where: { id } });

    if (!destination) {
      throw new NotFoundException(`Destination '${id}' not found`);
    }

    Object.assign(destination, dto);

    if (dto.budget !== undefined && destination.plan) {
      destination.plan = {
        ...destination.plan,
        budget: dto.budget,
      } as any;
    } else if (dto.budget === undefined && (dto.plan as any)?.budget) {
      destination.budget = (dto.plan as any).budget;
    }

    return this.destRepo.save(destination);
  }

  async remove(id: string) {
    const destination = await this.destRepo.findOne({ where: { id } });

    if (!destination) {
      throw new NotFoundException(`Destination '${id}' not found`);
    }

    await this.destRepo.remove(destination);
    return { deleted: true, id };
  }

  async getReviews(destinationId: string) {
    await this.findOne(destinationId);
    return this.reviewRepo.find({
      where: { destinationId },
      order: { createdAt: 'DESC' },
    });
  }

  async addReview(destinationId: string, userId: string, dto: CreateReviewDto) {
    await this.findOne(destinationId);

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const review = this.reviewRepo.create({
      destinationId,
      userId,
      name: user.fullName,
      rating: dto.rating,
      comment: dto.comment.trim(),
    });
    return this.reviewRepo.save(review);
  }
}
