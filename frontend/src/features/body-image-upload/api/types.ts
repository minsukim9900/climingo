export interface IssueBodyImagePresignedUrlRequestDto {
  contentType: string;
  fileExt: string;
  fileSize: number;
}

export interface IssueBodyImagePresignedUrlResponseDto {
  uploadUrl: string;
  objectKey: string;
  publicUrl: string;
}

export interface CompleteBodyImageUploadRequestDto {
  objectKey: string;
}

export interface UploadBodyImageRequest {
  file: File;
}
