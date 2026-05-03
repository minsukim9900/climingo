package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.ai.client.AiServerClient;
import co.kr.climingo.domain.ai.dto.request.BodyEmbeddingRequest;
import co.kr.climingo.domain.user.dto.request.CompleteBodyImageUploadRequest;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.s3.config.AwsProps;
import co.kr.climingo.s3.config.ImageProps;
import co.kr.climingo.domain.user.dto.request.IssueBodyImagePresignedUrlRequest;
import co.kr.climingo.domain.user.dto.response.IssueBodyImagePresignedUrlResponse;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import co.kr.climingo.s3.util.S3ObjectKeyGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

@Service
@RequiredArgsConstructor
public class BodyImageS3Service {

    private final S3Presigner s3Presigner;
    private final AwsProps awsProps;
    private final ImageProps imageProps;
    private final UserRepository userRepository;
    private final AiServerClient aiServerClient;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;

    public void completeBodyImageUpload(Long userId, CompleteBodyImageUploadRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        BodyEmbeddingRequest embeddingRequest = BodyEmbeddingRequest.of(
                userId,
                user.getHeight(),
                user.getReach(),
                user.getWeight(),
                request.objectKey()
        );

//        aiServerClient.requestBodyEmbedding(embeddingRequest); // TODO: 체형 임베딩 추출 api 구현 후 활성화
        aiServerClient.requestHealthCheck(); // TODO: 체형 임베딩 추출 api 구현 후 제거
    }

    public IssueBodyImagePresignedUrlResponse createPresignedUrl(Long userId, IssueBodyImagePresignedUrlRequest request) {

        validateFileSize(request.fileSize());

        String objectKey = objectKeyGenerator.generateBodyImageKey(userId, request.fileExt());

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
        String publicUrl = cdnUrlGenerator.generate(objectKey);

        return new IssueBodyImagePresignedUrlResponse(
                presigned.url().toString(),
                objectKey,
                publicUrl
        );
    }

    private void validateFileSize(long fileSize) {
        if (fileSize > imageProps.maxFileSize()) {
            throw new GlobalException(ErrorCode.FILE_SIZE_EXCEEDED);
        }
    }
}
