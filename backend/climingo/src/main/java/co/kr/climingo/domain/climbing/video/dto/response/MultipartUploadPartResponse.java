package co.kr.climingo.domain.climbing.video.dto.response;

public record MultipartUploadPartResponse(
        Integer partNumber,
        String uploadUrl
) {

    public static MultipartUploadPartResponse of(
            Integer partNumber,
            String uploadUrl
    ) {
        return new MultipartUploadPartResponse(partNumber, uploadUrl);
    }
}