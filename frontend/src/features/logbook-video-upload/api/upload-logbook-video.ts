import type {
  UploadLogbookVideoRequest,
  UploadLogbookVideoResponse,
} from "../model/types";
import { getVideoContentType } from "../lib/get-video-content-type";
import { readVideoDurationSec } from "../lib/read-video-duration-sec";
import { completeVideoMultipartUpload } from "./complete-video-multipart-upload";
import { issueVideoMultipartUpload } from "./issue-video-multipart-upload";
import { uploadVideoPart } from "./upload-video-part";

export async function uploadLogbookVideo({
  climbingCenterId,
  climbingDate,
  file,
}: UploadLogbookVideoRequest): Promise<UploadLogbookVideoResponse> {
  const durationSec = await readVideoDurationSec(file);
  const uploadIssue = await issueVideoMultipartUpload({
    climbingCenterId,
    climbingDate,
    files: [
      {
        contentType: getVideoContentType(file),
        durationSec,
        fileName: file.name,
        fileSize: file.size,
      },
    ],
  });
  const userProblem = uploadIssue.userProblems[0];

  if (!userProblem) {
    throw new Error("VIDEO_UPLOAD_TARGET_MISSING");
  }

  const uploadedParts = await Promise.all(
    userProblem.parts.map((part) =>
      uploadVideoPart({
        file,
        part,
        partSizeBytes: uploadIssue.partSizeBytes,
      }),
    ),
  );

  await completeVideoMultipartUpload({
    parts: uploadedParts.sort(
      (left, right) => left.partNumber - right.partNumber,
    ),
    uploadId: userProblem.uploadId,
    userProblemId: userProblem.userProblemId,
  });

  return {
    userProblemId: userProblem.userProblemId,
  };
}
