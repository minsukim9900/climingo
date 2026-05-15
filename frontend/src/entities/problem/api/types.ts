export interface FetchSimilarProblemVideosResponseDto {
  videos: SimilarProblemVideoResponseDto[];
}

export interface SimilarProblemVideoResponseDto {
  nickname: string;
  userProblemId: number;
  videoUrl: string;
}
