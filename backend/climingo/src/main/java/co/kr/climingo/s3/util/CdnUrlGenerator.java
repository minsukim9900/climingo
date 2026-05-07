package co.kr.climingo.s3.util;

import co.kr.climingo.s3.config.CdnProps;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CdnUrlGenerator {

    private final CdnProps cdnProps;

    public String generate(String objectKey) {
        return cdnProps.baseUrl() + "/" + objectKey;
    }
}