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
