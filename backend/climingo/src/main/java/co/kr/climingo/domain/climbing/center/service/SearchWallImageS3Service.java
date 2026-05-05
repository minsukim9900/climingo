package co.kr.climingo.domain.climbing.center.service;

import co.kr.climingo.domain.climbing.center.dto.request.IssueSearchWallImagePresignedUrlRequest;
import co.kr.climingo.domain.climbing.center.dto.response.IssueSearchWallImagePresignedUrlResponse;
import co.kr.climingo.s3.config.ImageProps;
import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import co.kr.climingo.s3.util.S3ObjectKeyGenerator;
import co.kr.climingo.s3.util.S3PutObjectPresignRequestFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import static co.kr.climingo.s3.util.ImageFileValidator.validateFileSize;

@Service
@RequiredArgsConstructor
public class SearchWallImageS3Service {

    private final S3Presigner s3Presigner;
    private final ImageProps imageProps;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;
    private final S3PutObjectPresignRequestFactory presignRequestFactory;

    public IssueSearchWallImagePresignedUrlResponse createPresignedUrl(
            IssueSearchWallImagePresignedUrlRequest request
    ) {
        validateFileSize(request.fileSize(), imageProps.maxFileSize());

        String objectKey = objectKeyGenerator.generate(
                S3ObjectKeyPrefix.SEARCH_WALL_IMAGE,
                request.fileExt()
        );

        PutObjectPresignRequest presignRequest = presignRequestFactory.create(
                objectKey,
                request.contentType(),
                request.fileSize()
        );

        PresignedPutObjectRequest presigned = s3Presigner.presignPutObject(presignRequest);
        String publicUrl = cdnUrlGenerator.generate(objectKey);

        return IssueSearchWallImagePresignedUrlResponse.of(
                presigned.url().toString(),
                objectKey,
                publicUrl
        );
    }
}