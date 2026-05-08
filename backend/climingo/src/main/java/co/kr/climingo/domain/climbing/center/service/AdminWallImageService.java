package co.kr.climingo.domain.climbing.center.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.ai.client.AiServerClient;
import co.kr.climingo.domain.ai.dto.request.WallEmbeddingRequest;
import co.kr.climingo.domain.climbing.center.dto.request.CompleteWallImageRequest;
import co.kr.climingo.domain.climbing.center.dto.request.CompleteWallImageUploadRequest;
import co.kr.climingo.domain.climbing.center.dto.request.IssueWallImagePresignedUrlsRequest;
import co.kr.climingo.domain.climbing.center.dto.request.WallImageUploadRequest;
import co.kr.climingo.domain.climbing.center.dto.response.IssueWallImagePresignedUrlsResponse;
import co.kr.climingo.domain.climbing.center.dto.response.WallImagePresignedUrlResponse;
import co.kr.climingo.domain.climbing.center.entity.ClimbingCenter;
import co.kr.climingo.domain.climbing.center.entity.ClimbingCenterWall;
import co.kr.climingo.domain.climbing.center.entity.ClimbingCenterWallImage;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterRepository;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterWallImageRepository;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterWallRepository;
import co.kr.climingo.s3.config.ImageProps;
import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import co.kr.climingo.s3.util.S3ObjectKeyGenerator;
import co.kr.climingo.s3.util.S3PutObjectPresignRequestFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.task.TaskExecutor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import static co.kr.climingo.s3.util.ImageFileValidator.validateFileSize;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminWallImageService {

    private static final int MAX_WALL_IMAGE_COUNT = 10;

    private final S3Presigner s3Presigner;
    private final ImageProps imageProps;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;
    private final S3PutObjectPresignRequestFactory presignRequestFactory;

    private final ClimbingCenterRepository climbingCenterRepository;
    private final ClimbingCenterWallRepository climbingCenterWallRepository;
    private final ClimbingCenterWallImageRepository climbingCenterWallImageRepository;

    private final AiServerClient aiServerClient;

    @Qualifier("applicationTaskExecutor")
    private final TaskExecutor taskExecutor;

    @Transactional
    public IssueWallImagePresignedUrlsResponse createWallImagePresignedUrls(
            IssueWallImagePresignedUrlsRequest request
    ) {
        validateImageCount(request.climbingWallImages());
        validateDefaultImageCount(request.climbingWallImages());

        ClimbingCenter center = climbingCenterRepository.findById(request.climbingCenterId())
                .orElseThrow(() -> new GlobalException(ErrorCode.CLIMBING_CENTER_NOT_FOUND));

        ClimbingCenterWall wall = climbingCenterWallRepository.save(
                ClimbingCenterWall.create(center)
        );

        List<WallImagePresignedUrlResponse> images = request.climbingWallImages().stream()
                .map(imageRequest -> createWallImagePresignedUrl(wall, imageRequest))
                .toList();

        return IssueWallImagePresignedUrlsResponse.of(
                wall.getId(),
                images
        );
    }

    @Transactional(readOnly = true)
    public void completeWallImageUpload(CompleteWallImageUploadRequest request) {
        ClimbingCenterWall wall = climbingCenterWallRepository.findById(request.climbingCenterWallId())
                .orElseThrow(() -> new GlobalException(ErrorCode.CLIMBING_CENTER_WALL_NOT_FOUND));

        List<Long> imageIds = request.images().stream()
                .map(CompleteWallImageRequest::climbingCenterWallImageId)
                .toList();

        List<ClimbingCenterWallImage> wallImages = climbingCenterWallImageRepository.findAllById(imageIds);

        if (wallImages.size() != imageIds.size()) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }

        Map<Long, ClimbingCenterWallImage> wallImageMap = wallImages.stream()
                .collect(Collectors.toMap(ClimbingCenterWallImage::getId, Function.identity()));

        for (CompleteWallImageRequest imageRequest : request.images()) {
            ClimbingCenterWallImage wallImage = wallImageMap.get(imageRequest.climbingCenterWallImageId());

            if (!wallImage.getWall().getId().equals(wall.getId())) {
                throw new GlobalException(ErrorCode.INVALID_REQUEST);
            }

            if (!wallImage.getWallImageObjectKey().equals(imageRequest.objectKey())) {
                throw new GlobalException(ErrorCode.INVALID_REQUEST);
            }
        }

        WallEmbeddingRequest aiRequest = WallEmbeddingRequest.of(
                request.images().stream()
                        .map(image -> WallEmbeddingRequest.ClimbingWallImage.of(
                                image.climbingCenterWallImageId(),
                                image.objectKey()
                        ))
                        .toList()
        );

        taskExecutor.execute(() -> {
            try {
                aiServerClient.requestWallEmbedding(aiRequest);
            } catch (Exception e) {
                log.warn("벽 이미지 임베딩 AI 서버 요청 실패. climbingCenterWallId={}",
                        request.climbingCenterWallId(), e);
            }
        });
    }

    private WallImagePresignedUrlResponse createWallImagePresignedUrl(
            ClimbingCenterWall wall,
            WallImageUploadRequest request
    ) {
        validateFileSize(request.fileSize(), imageProps.maxFileSize());

        String objectKey = objectKeyGenerator.generate(
                S3ObjectKeyPrefix.WALL_IMAGE,
                wall.getId(),
                request.fileExt()
        );

        String publicUrl = cdnUrlGenerator.generate(objectKey);

        ClimbingCenterWallImage wallImage = climbingCenterWallImageRepository.save(
                ClimbingCenterWallImage.create(
                        wall,
                        objectKey,
                        publicUrl,
                        request.isDefault()
                )
        );

        PutObjectPresignRequest presignRequest = presignRequestFactory.create(
                objectKey,
                request.contentType(),
                request.fileSize()
        );

        PresignedPutObjectRequest presigned = s3Presigner.presignPutObject(presignRequest);

        return WallImagePresignedUrlResponse.of(
                wallImage.getId(),
                presigned.url().toString(),
                objectKey,
                publicUrl
        );
    }

    private void validateImageCount(List<WallImageUploadRequest> images) {
        if (images == null || images.isEmpty()) {
            throw new GlobalException(ErrorCode.WALL_IMAGE_REQUIRED);
        }

        if (images.size() > MAX_WALL_IMAGE_COUNT) {
            throw new GlobalException(ErrorCode.WALL_IMAGE_COUNT_EXCEEDED);
        }
    }

    private void validateDefaultImageCount(List<WallImageUploadRequest> images) {
        long defaultCount = images.stream()
                .filter(image -> Boolean.TRUE.equals(image.isDefault()))
                .count();

        if (defaultCount != 1) {
            throw new GlobalException(ErrorCode.INVALID_DEFAULT_WALL_IMAGE_COUNT);
        }
    }
}
