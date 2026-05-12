import type {
  CompleteVideoMultipartUploadPartRequestDto,
  MultipartUploadPartResponseDto,
} from "./types";

interface UploadVideoPartParams {
  file: File;
  part: MultipartUploadPartResponseDto;
  partSizeBytes: number;
}

export async function uploadVideoPart({
  file,
  part,
  partSizeBytes,
}: UploadVideoPartParams): Promise<CompleteVideoMultipartUploadPartRequestDto> {
  const partIndex = part.partNumber - 1;
  const start = partIndex * partSizeBytes;
  const end = Math.min(start + partSizeBytes, file.size);
  const response = await fetch(part.uploadUrl, {
    method: "PUT",
    body: file.slice(start, end),
  });

  if (!response.ok) {
    throw new Error("VIDEO_PART_UPLOAD_FAILED");
  }

  const etag = response.headers.get("ETag");

  if (!etag) {
    throw new Error("VIDEO_PART_ETAG_MISSING");
  }

  return {
    etag,
    partNumber: part.partNumber,
  };
}
