package co.kr.climingo.s3.util;


import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import lombok.NoArgsConstructor;

import static lombok.AccessLevel.*;

@NoArgsConstructor(access = PRIVATE)
public final class ImageFileValidator {

    public static void validateFileSize(long fileSize, long maxFileSize) {
        if (fileSize > maxFileSize) {
            throw new GlobalException(ErrorCode.FILE_SIZE_EXCEEDED);
        }
    }
}
