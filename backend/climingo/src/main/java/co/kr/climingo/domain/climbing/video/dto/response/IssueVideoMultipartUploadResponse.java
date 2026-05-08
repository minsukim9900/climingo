package co.kr.climingo.domain.climbing.video.dto.response;

import java.util.List;

public record IssueVideoMultipartUploadResponse(
        Long partSizeBytes,
        List<UserProblemMultipartUploadResponse> userProblems
) {

    public static IssueVideoMultipartUploadResponse of(
            Long partSizeBytes,
            List<UserProblemMultipartUploadResponse> userProblems
    ) {
        return new IssueVideoMultipartUploadResponse(partSizeBytes, userProblems);
    }
}