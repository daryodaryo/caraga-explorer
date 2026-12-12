import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Destination, Favorite } from '../database/entities';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favRepo: Repository<Favorite>,
    @InjectRepository(Destination)
    private readonly destRepo: Repository<Destination>,
  ) {}

  async listByUser(userId: string) {
    const favorites = await this.favRepo.find({
      where: { userId },
      relations: { destination: true },
      order: { createdAt: 'DESC' },
    });
    return favorites.map((fav) => fav.destination);
  }

  async add(userId: string, destinationId: string) {
    const dest = await this.destRepo.findOne({ where: { id: destinationId } });
    if (!dest) {
      throw new NotFoundException(`Destination '${destinationId}' not found`);
    }

    const existing = await this.favRepo.findOne({
      where: { userId, destinationId },
    });
    if (!existing) {
      const favorite = this.favRepo.create({ userId, destinationId });
      await this.favRepo.save(favorite);
    }

    return { saved: true, destinationId };
  }

  async remove(userId: string, destinationId: string) {
    await this.favRepo.delete({ userId, destinationId });
    return { saved: false, destinationId };
  }
}