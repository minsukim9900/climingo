package co.kr.climingo.domain.climbing.center.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.ai.client.AiServerClient;
import co.kr.climingo.domain.ai.dto.request.WallSearchRequest;
import co.kr.climingo.domain.ai.dto.response.WallSearchResponse;
import co.kr.climingo.domain.climbing.center.dto.request.CompleteSearchWallImageRequest;
import co.kr.climingo.domain.climbing.center.dto.request.IssueSearchWallImagePresignedUrlRequest;
import co.kr.climingo.domain.climbing.center.dto.response.CompleteSearchWallImageResponse;
import co.kr.climingo.domain.climbing.center.dto.response.IssueSearchWallImagePresignedUrlResponse;
import co.kr.climingo.domain.climbing.center.dto.response.SearchWallProblemResponse;
import co.kr.climingo.domain.climbing.center.entity.ClimbingCenterWallImage;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterWallImageRepository;
import co.kr.climingo.domain.climbing.problem.repository.ProblemTopEmbeddingRepository;
import co.kr.climingo.s3.config.ImageProps;
import co.kr.climingo.s3.constant.S3ObjectKeyPrefix;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import co.kr.climingo.s3.util.S3ObjectKeyGenerator;
import co.kr.climingo.s3.util.S3PutObjectPresignRequestFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.util.List;

import static co.kr.climingo.s3.util.ImageFileValidator.validateFileSize;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SearchWallImageS3Service {

    private final S3Presigner s3Presigner;
    private final ImageProps imageProps;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;
    private final S3PutObjectPresignRequestFactory presignRequestFactory;
    private final AiServerClient aiServerClient;
    private final ProblemTopEmbeddingRepository problemTopEmbeddingRepository;
    private final ClimbingCenterWallImageRepository climbingCenterWallImageRepository;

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

    public CompleteSearchWallImageResponse completeSearchWallImage(
            CompleteSearchWallImageRequest request
    ) {
        WallSearchResponse aiResponse = aiServerClient.requestWallSearch(
                WallSearchRequest.of(request.objectKey())
        );

        Long climbingCenterWallId = extractClimbingCenterWallId(aiResponse);

        String wallImageUrl = climbingCenterWallImageRepository
                .findByWall_IdAndIsDefaultTrue(climbingCenterWallId)
                .map(ClimbingCenterWallImage::getWallImageUrl)
                .orElseThrow(() -> new GlobalException(ErrorCode.CLIMBING_CENTER_WALL_NOT_FOUND));

        List<SearchWallProblemResponse> problems =
                problemTopEmbeddingRepository.findDefaultProblemTopImagesByWallId(climbingCenterWallId);

        return CompleteSearchWallImageResponse.of(wallImageUrl, problems);
    }

    private Long extractClimbingCenterWallId(WallSearchResponse aiResponse) {
        if (aiResponse == null || aiResponse.data() == null) {
            throw new GlobalException(ErrorCode.CLIMBING_CENTER_WALL_NOT_FOUND);
        }

        Long climbingCenterWallId = aiResponse.data().climbingCenterWallId();

        if (climbingCenterWallId == null) {
            throw new GlobalException(ErrorCode.CLIMBING_CENTER_WALL_NOT_FOUND);
        }

        return climbingCenterWallId;
    }
}