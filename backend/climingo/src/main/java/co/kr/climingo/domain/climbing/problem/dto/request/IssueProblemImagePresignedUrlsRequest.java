package co.kr.climingo.domain.climbing.problem.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record IssueProblemImagePresignedUrlsRequest(

        @NotNull(message = "클라이밍 센터 벽 ID는 필수입니다.")
        Long climbingCenterWallId,

        @NotNull(message = "완등 홀드 X좌표는 필수입니다.")
        Integer topX,

        @NotNull(message = "완등 홀드 Y좌표는 필수입니다.")
        Integer topY,

        @NotNull(message = "난이도는 필수입니다.")
        Integer level,

        @NotEmpty(message = "문제 유형은 최소 1개 이상 선택해야 합니다.")
        List<Long> problemTypes,

        @Valid
        @NotEmpty(message = "문제 이미지는 최소 1개 이상 등록해야 합니다.")
        @Size(max = 10, message = "문제 이미지는 최대 10개까지 등록할 수 있습니다.")
        List<ProblemImageUploadRequest> problemImages
) {
}
