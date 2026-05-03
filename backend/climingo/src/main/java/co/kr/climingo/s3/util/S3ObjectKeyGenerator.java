package co.kr.climingo.s3.util;

import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class S3ObjectKeyGenerator {

    public String generateBodyImageKey(Long userId, String fileExt) {
        return S3ObjectKeyPrefix.BODY_IMAGE.value()
                + "/" + userId
                + "/" + UUID.randomUUID()
                + "." + fileExt;
    }
}
