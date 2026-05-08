package co.kr.climingo.domain.climbing.video.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CompleteVideoMultipartUploadRequest(

        @NotNull
        Long userProblemId,

        @NotBlank
        String uploadId,

        @NotEmpty
        List<@Valid CompleteVideoMultipartUploadPartRequest> parts
) {
}