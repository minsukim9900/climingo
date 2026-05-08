package co.kr.climingo.domain.climbing.video.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record IssueVideoMultipartUploadRequest(

        @NotNull
        Long climbingCenterId,

        @NotNull
        LocalDate climbingDate,

        @NotEmpty
        List<@Valid VideoUploadFileRequest> files
) {
}