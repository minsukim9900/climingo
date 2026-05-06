package co.kr.climingo.s3.util;

import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import com.github.f4b6a3.tsid.TsidCreator;
import org.springframework.stereotype.Component;

@Component
public class S3ObjectKeyGenerator {

    public String generateBodyImageKey(Long userId, String fileExt) {
        return generate(S3ObjectKeyPrefix.BODY_IMAGE, userId, fileExt);
    }

    public String generate(S3ObjectKeyPrefix prefix, Long ownerId, String fileExt) {
        return prefix.value()
                + "/" + ownerId
                + "/" + TsidCreator.getTsid().toString()
                + "." + fileExt;
    }

    public String generate(S3ObjectKeyPrefix prefix, String fileExt) {
        return prefix.value()
                + "/" + TsidCreator.getTsid().toString()
                + "." + fileExt;
    }
}
