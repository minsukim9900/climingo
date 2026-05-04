package co.kr.climingo.s3.util;

import co.kr.climingo.s3.config.AwsProps;
import co.kr.climingo.s3.config.ImageProps;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

@Component
@RequiredArgsConstructor
public class S3PutObjectPresignRequestFactory {

    private final AwsProps awsProps;
    private final ImageProps imageProps;

    public PutObjectPresignRequest create(String objectKey, String contentType, Long fileSize) {
        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(awsProps.bucket())
                .key(objectKey)
                .contentType(contentType)
                .contentLength(fileSize)
                .build();

        return PutObjectPresignRequest.builder()
                .signatureDuration(imageProps.presignedPutTtl())
                .putObjectRequest(putObjectRequest)
                .build();
    }
}
