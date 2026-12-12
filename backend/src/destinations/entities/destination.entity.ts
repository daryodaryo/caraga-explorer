import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';

export interface DetailPlan {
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
  total: string;
  note: string;
}

@Entity('destinations')
export class Destination {
  @PrimaryColumn({ type: 'varchar', length: 160 })
id: string;

  @Column()
  name: string;

  @Column()
  province: string;

  @Column()
  category: string;

  @Column('text')
  description: string;

  @Column()
  image: string;

  @Column()
  alt: string;

  @Column({ default: false })
  hiddenGem: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true })
  budget?: string | null;

  @Column({ nullable: true })
  duration?: string;

  @Column({ type: 'jsonb', nullable: true })
  gallery?: Array<{ src: string; alt: string }>;

  @Column({ type: 'jsonb', nullable: true })
  plan?: DetailPlan;

  @Column({ default: true })
  isPublished: boolean;

  @OneToMany('Review', (review: any) => review.destination)
  reviews: any[];

  @CreateDateColumn()
  createdAt: Date;
}