export interface AdminWallResponseDto {
  climbingCenterWallId: number;
  createdAt: string;
  representativeImageId: number;
  representativeImageObjectKey: string;
  representativeImageUrl: string;
}

export interface AdminWallListResponseDto {
  climbingCenterId: number;
  climbingCenterName: string;
  walls: AdminWallResponseDto[];
}
