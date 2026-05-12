export interface UploadLogbookVideoRequest {
  climbingCenterId: number;
  climbingDate: string;
  file: File;
}

export interface UploadLogbookVideoResponse {
  userProblemId: number;
}

export interface VideoUploadFileRequestDto {
  contentType: string;
  durationSec: number | null;
  fileName: string;
  fileSize: number;
}

export interface IssueVideoMultipartUploadRequestDto {
  climbingCenterId: number;
  climbingDate: string;
  files: VideoUploadFileRequestDto[];
}

export interface MultipartUploadPartResponseDto {
  partNumber: number;
  uploadUrl: string;
}

export interface UserProblemMultipartUploadResponseDto {
  fileName: string;
  objectKey: string;
  parts: MultipartUploadPartResponseDto[];
  status: string;
  totalParts: number;
  uploadId: string;
  userProblemId: number;
}

export interface IssueVideoMultipartUploadResponseDto {
  partSizeBytes: number;
  userProblems: UserProblemMultipartUploadResponseDto[];
}

export interface CompleteVideoMultipartUploadPartRequestDto {
  etag: string;
  partNumber: number;
}

export interface CompleteVideoMultipartUploadRequestDto {
  parts: CompleteVideoMultipartUploadPartRequestDto[];
  uploadId: string;
  userProblemId: number;
}
