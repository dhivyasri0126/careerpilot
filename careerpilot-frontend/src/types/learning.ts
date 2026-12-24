export interface LearningResource {
  id: number;
  topicId: number;
  topicName: string;
  categoryName: string;
  title: string;
  resourceType: 'LINK' | 'VIDEO' | 'PDF' | 'NOTE';
  url: string;
  external: boolean;
  sourceName: string;
  description?: string;
  createdByUserId?: number;
  createdAt?: string;
}

export interface LearningTopic {
  id: number;
  name: string;
  slug: string;
  description?: string;
  resources: LearningResource[];
}

export interface LearningCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  iconName?: string;
  topics: LearningTopic[];
}

export interface LearningCatalog {
  categories: LearningCategory[];
}

export interface LearningResourcePayload {
  topicId: number;
  title: string;
  resourceType: LearningResource['resourceType'];
  url: string;
  sourceName: string;
  description?: string;
}
