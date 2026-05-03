package co.kr.climingo.s3.util;

import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class S3ObjectKeyGenerator {

    public String generateBodyImageKey(Long userId, String fileExt) {
        return generate(S3ObjectKeyPrefix.BODY_IMAGE, userId, fileExt);
    }

    public String generate(S3ObjectKeyPrefix prefix, Long userId, String fileExt) {
        return prefix.value()
                + "/" + userId
                + "/" + UUID.randomUUID()
                + "." + fileExt;
    }

    public String generate(S3ObjectKeyPrefix prefix, String fileExt) {
        return prefix.value()
                + "/" + UUID.randomUUID()
                + "." + fileExt;
    }
}
