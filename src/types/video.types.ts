export interface Video {
  id: string;
  userId: string;
  url: string;
  thumbnailUrl?: string;
  caption: string;
  likeCount: number;
  commentCount: number;
  createdAt: string;
}
