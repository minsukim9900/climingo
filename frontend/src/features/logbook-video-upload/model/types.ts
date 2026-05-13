export interface UploadLogbookVideoRequest {
  climbingCenterId: number;
  climbingDate: string;
  file: File;
}

export interface UploadLogbookVideoResponse {
  userProblemId: number;
}
