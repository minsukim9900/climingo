package co.kr.climingo.s3.util;

import co.kr.climingo.s3.config.AwsProps;
import co.kr.climingo.s3.config.VideoProps;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.s3.model.UploadPartRequest;
import software.amazon.awssdk.services.s3.presigner.model.UploadPartPresignRequest;

@Component
@RequiredArgsConstructor
public class S3MultipartUploadPresignRequestFactory {

    private final AwsProps awsProps;
    private final VideoProps videoProps;

    public UploadPartPresignRequest createUploadPartPresignRequest(
            String objectKey,
            String uploadId,
            int partNumber,
            long partSize
    ) {
        UploadPartRequest uploadPartRequest = UploadPartRequest.builder()
                .bucket(awsProps.bucket())
                .key(objectKey)
                .uploadId(uploadId)
                .partNumber(partNumber)
                .contentLength(partSize)
                .build();

        return UploadPartPresignRequest.builder()
                .signatureDuration(videoProps.presignedPutTtl())
                .uploadPartRequest(uploadPartRequest)
                .build();
    }
}