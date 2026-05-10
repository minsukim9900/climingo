package co.kr.climingo.domain.climbing.video.dto.response;

import co.kr.climingo.domain.climbing.history.entity.ProblemStatus;

import java.util.List;

public record UserProblemMultipartUploadResponse(
        Long userProblemId,
        String fileName,
        String uploadId,
        String objectKey,
        Integer totalParts,
        ProblemStatus status,
        List<MultipartUploadPartResponse> parts
) {

    public static UserProblemMultipartUploadResponse of(
            Long userProblemId,
            String fileName,
            String uploadId,
            String objectKey,
            Integer totalParts,
            ProblemStatus status,
            List<MultipartUploadPartResponse> parts
    ) {
        return new UserProblemMultipartUploadResponse(
                userProblemId,
                fileName,
                uploadId,
                objectKey,
                totalParts,
                status,
                parts
        );
    }
}