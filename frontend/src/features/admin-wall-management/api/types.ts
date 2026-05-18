export type WallImageUploadRequestDto = {
  contentType: string;
  fileExt: string;
  fileSize: number;
  isDefault: boolean;
};

export type IssueWallImagePresignedUrlsRequestDto = {
  climbingCenterId: number;
  climbingWallImages: WallImageUploadRequestDto[];
};

export type WallImagePresignedUrlResponseDto = {
  climbingCenterWallImageId: number;
  objectKey: string;
  publicUrl: string;
  uploadUrl: string;
};

export type IssueWallImagePresignedUrlsResponseDto = {
  climbingCenterWallId: number;
  images: WallImagePresignedUrlResponseDto[];
};

export type CompleteWallImageRequestDto = {
  climbingCenterWallImageId: number;
  objectKey: string;
};

export type CompleteWallImageUploadRequestDto = {
  climbingCenterWallId: number;
  images: CompleteWallImageRequestDto[];
};

export type RegisterWallRequest = {
  angleImages: File[];
  climbingCenterId: number;
  representativeImage: File;
};

export type RegisterWallResponse = {
  climbingCenterWallId: number;
};

export type ProblemImageUploadRequestDto = {
  contentType: string;
  fileExt: string;
  fileSize: number;
  isDefault: boolean;
};

export type IssueProblemImagePresignedUrlsRequestDto = {
  climbingCenterWallId: number;
  level: number;
  problemImages: ProblemImageUploadRequestDto[];
  problemTypes: number[];
  topX: number;
  topY: number;
};

export type ProblemImagePresignedUrlResponseDto = {
  objectKey: string;
  problemTopEmbeddingId: number;
  publicUrl: string;
  uploadUrl: string;
};

export type IssueProblemImagePresignedUrlsResponseDto = {
  images: ProblemImagePresignedUrlResponseDto[];
  problemId: number;
};

export type CompleteProblemImageRequestDto = {
  objectKey: string;
  problemTopEmbeddingId: number;
};

export type CompleteProblemImageUploadRequestDto = {
  images: CompleteProblemImageRequestDto[];
  problemId: number;
};

export type RegisterRouteRequest = {
  angleImages: File[];
  climbingCenterWallId: number;
  level: number;
  problemTypeIds: number[];
  representativeImage: File;
  topX: number;
  topY: number;
};

export type RegisterRouteResponse = {
  problemId: number;
  thumbnailUrl?: string;
};
