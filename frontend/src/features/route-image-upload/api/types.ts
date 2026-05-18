export type SearchImagePresignedUrlRequest = {
  contentType: string;
  fileExt: string;
  fileSize: number;
};

export type SearchImagePresignedUrlResponse = {
  uploadUrl: string;
  objectKey: string;
  publicUrl: string;
};

export type SearchImageCompleteRequest = {
  objectKey: string;
};

export type ProblemResult = {
  problemId: number;
  topImageUrl: string;
};

export type SearchImageCompleteResponse = {
  problems: ProblemResult[];
  wallImageUrl?: string;
};
