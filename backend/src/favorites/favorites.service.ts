import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async listByUser(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: { destination: true },
      orderBy: { createdAt: 'desc' },
    });
    return favorites.map((fav) => fav.destination);
  }

  async add(userId: string, destinationId: string) {
    const dest = await this.prisma.destination.findUnique({
      where: { id: destinationId },
    });
    if (!dest) {
      throw new NotFoundException(`Destination '${destinationId}' not found`);
    }

    await this.prisma.favorite.upsert({
      where: { userId_destinationId: { userId, destinationId } },
      update: {},
      create: { userId, destinationId },
    });

    return { saved: true, destinationId };
  }

  async remove(userId: string, destinationId: string) {
    await this.prisma.favorite.deleteMany({ where: { userId, destinationId } });
    return { saved: false, destinationId };
  }
}
