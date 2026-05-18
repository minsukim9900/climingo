export interface FetchSimilarProblemVideosResponseDto {
  aiProblemUrl: string;
  videos: SimilarProblemVideoResponseDto[];
}

export interface SimilarProblemVideoResponseDto {
  nickname: string;
  userProblemId: number;
  videoUrl: string;
}
