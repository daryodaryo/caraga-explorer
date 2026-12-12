import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

export interface GalleryItem {
  src: string;
  alt: string;
}

export interface DestinationPlan {
  overview: Array<{
    icon: 'calendar' | 'clock' | 'leaf' | 'location' | 'wallet';
    label: string;
    value: string;
  }>;
  itineraryEyebrow: string;
  itineraryTitle: string;
  itineraryIntro: string;
  itinerary: Array<{ time: string; title: string; copy?: string }>;
  expenses: Array<{ item: string; amount: string }>;
  budget?: string;
  duration?: string;
  total: string;
  note: string;
}

@Entity('destinations')
export class Destination {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;

  @Column({ type: 'varchar', length: 160, unique: true })
  id: string;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'varchar', length: 160 })
  province: string;

  @Column({ type: 'varchar', length: 60 })
  category: string;

  @Column('text')
  description: string;

  @Column({ type: 'varchar', length: 500 })
  image: string;

  @Column({ type: 'varchar', length: 300 })
  alt: string;

  @Column({ name: 'hidden_gem', default: false })
  hiddenGem: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true })
  budget?: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  gallery: GalleryItem[];

  @Column({ type: 'jsonb', nullable: true })
  plan?: DestinationPlan | null;

  @Column({ name: 'is_published', default: true })
  isPublished: boolean;

  @OneToMany('Review', (review: any) => review.destination)
  reviews: any[];

  @OneToMany('Favorite', (favorite: any) => favorite.destination)
  favorites: any[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}