package co.kr.climingo.s3.util;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import lombok.NoArgsConstructor;

import java.util.Set;

import static lombok.AccessLevel.PRIVATE;

@NoArgsConstructor(access = PRIVATE)
public final class VideoFileValidator {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "video/mp4",
            "video/quicktime",
            "video/webm"
    );

    public static void validateFileSize(long fileSize, long maxFileSize) {
        if (fileSize > maxFileSize) {
            throw new GlobalException(ErrorCode.FILE_SIZE_EXCEEDED);
        }
    }

    public static void validateContentType(String contentType) {
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new GlobalException(ErrorCode.UNSUPPORTED_MEDIA_TYPE);
        }
    }

    public static String extractFileExt(String fileName) {
        int dotIndex = fileName.lastIndexOf(".");

        if (dotIndex == -1 || dotIndex == fileName.length() - 1) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }

        return fileName.substring(dotIndex + 1).toLowerCase();
    }
}