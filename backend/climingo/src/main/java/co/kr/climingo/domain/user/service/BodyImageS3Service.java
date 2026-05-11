package co.kr.climingo.domain.user.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.ai.client.AiServerClient;
import co.kr.climingo.domain.ai.dto.request.BodyEmbeddingRequest;
import co.kr.climingo.domain.user.dto.request.CompleteBodyImageUploadRequest;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.s3.config.ImageProps;
import co.kr.climingo.domain.user.dto.request.IssueBodyImagePresignedUrlRequest;
import co.kr.climingo.domain.user.dto.response.IssueBodyImagePresignedUrlResponse;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import co.kr.climingo.s3.util.S3ObjectKeyGenerator;
import co.kr.climingo.s3.util.S3PutObjectPresignRequestFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.task.TaskExecutor;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import static co.kr.climingo.s3.util.ImageFileValidator.validateFileSize;

@Slf4j
@Service
@RequiredArgsConstructor
public class BodyImageS3Service {

    private final S3Presigner s3Presigner;
    private final ImageProps imageProps;
    private final S3PutObjectPresignRequestFactory presignRequestFactory;
    private final UserRepository userRepository;
    private final AiServerClient aiServerClient;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;

    @Qualifier("applicationTaskExecutor")
    private final TaskExecutor taskExecutor;

    public void completeBodyImageUpload(Long userId, CompleteBodyImageUploadRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        user.updateBodyObjectKey(request.objectKey());
        userRepository.flush();

        BodyEmbeddingRequest embeddingRequest = BodyEmbeddingRequest.of(
                userId,
                user.getHeight(),
                user.getReach(),
                user.getWeight(),
                request.objectKey()
        );

        taskExecutor.execute(() -> {
            try {
                aiServerClient.requestBodyEmbedding(embeddingRequest);
            } catch (Exception e) {
                log.warn("사용자 바디 이미지 임베딩 AI 서버 요청 실패. userId={}", userId, e);
            }
        });
    }

    public IssueBodyImagePresignedUrlResponse createPresignedUrl(Long userId, IssueBodyImagePresignedUrlRequest request) {

        validateFileSize(request.fileSize(), imageProps.maxFileSize());

        String objectKey = objectKeyGenerator.generateBodyImageKey(userId, request.fileExt());

        PutObjectPresignRequest presignRequest = presignRequestFactory.create(
                objectKey,
                request.contentType(),
                request.fileSize()
        );

        PresignedPutObjectRequest presigned = s3Presigner.presignPutObject(presignRequest);
        String publicUrl = cdnUrlGenerator.generate(objectKey);

        return IssueBodyImagePresignedUrlResponse.of(
                presigned.url().toString(),
                objectKey,
                publicUrl
        );
    }
}
