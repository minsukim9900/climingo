package co.kr.climingo.domain.user.service;

import co.kr.climingo.s3.config.AwsProps;
import co.kr.climingo.s3.config.CdnProps;
import co.kr.climingo.s3.config.ImageProps;
import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import co.kr.climingo.domain.user.dto.request.IssueBodyImagePresignedUrlRequest;
import co.kr.climingo.domain.user.dto.response.IssueBodyImagePresignedUrlResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BodyImageS3Service {

    private final S3Presigner s3Presigner;
    private final AwsProps awsProps;
    private final CdnProps cdnProps;
    private final ImageProps imageProps;

    public IssueBodyImagePresignedUrlResponse createPresignedUrl(Long userId, IssueBodyImagePresignedUrlRequest request) {

        validateFileSize(request.fileSize());

        String objectKey = buildObjectKey(userId, request.fileExt());

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(awsProps.bucket())
                .key(objectKey)
                .contentType(request.contentType())
                .contentLength(request.fileSize())
                .build();

        PutObjectPresignRequest presignRequest = PutObjectPresignRequest.builder()
                .signatureDuration(imageProps.presignedPutTtl())
                .putObjectRequest(putObjectRequest)
                .build();

        PresignedPutObjectRequest presigned = s3Presigner.presignPutObject(presignRequest);
        String publicUrl = cdnProps.baseUrl() + "/" + objectKey;

        return new IssueBodyImagePresignedUrlResponse(
                presigned.url().toString(),
                objectKey,
                publicUrl
        );
    }

    private void validateFileSize(long fileSize) {

        if (fileSize > imageProps.maxFileSize()) {
            throw new IllegalArgumentException(
                    "파일 크기가 허용 범위를 초과했습니다. 최대: " + imageProps.maxFileSize() + " bytes"
            );
        }
    }

    private String buildObjectKey(Long userId, String fileExt) {

        return S3ObjectKeyPrefix.BODY_IMAGE.value()
                + "/" + userId
                + "/" + UUID.randomUUID()
                + "." + fileExt;
    }
}