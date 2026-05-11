package co.kr.climingo.domain.climbing.problem.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.ai.client.AiServerClient;
import co.kr.climingo.domain.ai.dto.request.ProblemEmbeddingRequest;
import co.kr.climingo.domain.climbing.center.entity.ClimbingCenterWall;
import co.kr.climingo.domain.climbing.center.repository.ClimbingCenterWallRepository;
import co.kr.climingo.domain.climbing.problem.dto.request.CompleteProblemImageRequest;
import co.kr.climingo.domain.climbing.problem.dto.request.CompleteProblemImageUploadRequest;
import co.kr.climingo.domain.climbing.problem.dto.request.IssueProblemImagePresignedUrlsRequest;
import co.kr.climingo.domain.climbing.problem.dto.request.ProblemImageUploadRequest;
import co.kr.climingo.domain.climbing.problem.dto.response.IssueProblemImagePresignedUrlsResponse;
import co.kr.climingo.domain.climbing.problem.dto.response.ProblemImagePresignedUrlResponse;
import co.kr.climingo.domain.climbing.problem.entity.Problem;
import co.kr.climingo.domain.climbing.problem.entity.ProblemTopEmbedding;
import co.kr.climingo.domain.climbing.problem.repository.ProblemRepository;
import co.kr.climingo.domain.climbing.problem.repository.ProblemTopEmbeddingRepository;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemType;
import co.kr.climingo.domain.climbing.problemtype.entity.ProblemTypeMapping;
import co.kr.climingo.domain.climbing.problemtype.repository.ProblemTypeMappingRepository;
import co.kr.climingo.domain.climbing.problemtype.repository.ProblemTypeRepository;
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

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminProblemImageService {

    private static final int MAX_PROBLEM_IMAGE_COUNT = 10;

    private final S3Presigner s3Presigner;
    private final ImageProps imageProps;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;
    private final S3PutObjectPresignRequestFactory presignRequestFactory;

    private final ClimbingCenterWallRepository climbingCenterWallRepository;
    private final ProblemRepository problemRepository;
    private final ProblemTopEmbeddingRepository problemTopEmbeddingRepository;
    private final ProblemTypeRepository problemTypeRepository;
    private final ProblemTypeMappingRepository problemTypeMappingRepository;

    private final AiServerClient aiServerClient;

    @Qualifier("applicationTaskExecutor")
    private final TaskExecutor taskExecutor;

    @Transactional
    public IssueProblemImagePresignedUrlsResponse createProblemImagePresignedUrls(
            IssueProblemImagePresignedUrlsRequest request
    ) {
        validateImageCount(request.problemImages());
        validateDefaultImageCount(request.problemImages());
        validateProblemTypes(request.problemTypes());

        ClimbingCenterWall wall = climbingCenterWallRepository.findById(request.climbingCenterWallId())
                .orElseThrow(() -> new GlobalException(ErrorCode.CLIMBING_CENTER_WALL_NOT_FOUND));

        Problem problem = problemRepository.save(
                Problem.create(
                        wall,
                        request.level(),
                        request.topX(),
                        request.topY()
                )
        );

        saveProblemTypeMappings(problem, request.problemTypes());

        List<ProblemImagePresignedUrlResponse> images = request.problemImages().stream()
                .map(imageRequest -> createProblemImagePresignedUrl(problem, imageRequest))
                .toList();

        return IssueProblemImagePresignedUrlsResponse.of(
                problem.getId(),
                images
        );
    }

    @Transactional(readOnly = true)
    public void completeProblemImageUpload(CompleteProblemImageUploadRequest request) {
        Problem problem = problemRepository.findById(request.problemId())
                .orElseThrow(() -> new GlobalException(ErrorCode.INVALID_REQUEST));

        List<Long> embeddingIds = request.images().stream()
                .map(CompleteProblemImageRequest::problemTopEmbeddingId)
                .toList();

        List<ProblemTopEmbedding> embeddings = problemTopEmbeddingRepository.findAllById(embeddingIds);

        if (embeddings.size() != embeddingIds.size()) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }

        Map<Long, ProblemTopEmbedding> embeddingMap = embeddings.stream()
                .collect(Collectors.toMap(ProblemTopEmbedding::getId, Function.identity()));

        for (CompleteProblemImageRequest imageRequest : request.images()) {
            ProblemTopEmbedding embedding = embeddingMap.get(imageRequest.problemTopEmbeddingId());

            if (!embedding.getProblem().getId().equals(problem.getId())) {
                throw new GlobalException(ErrorCode.INVALID_REQUEST);
            }

            if (!embedding.getTopImageObjectKey().equals(imageRequest.objectKey())) {
                throw new GlobalException(ErrorCode.INVALID_REQUEST);
            }
        }

        ProblemEmbeddingRequest aiRequest = ProblemEmbeddingRequest.of(
                request.images().stream()
                        .map(image -> ProblemEmbeddingRequest.ProblemTopImage.of(
                                image.problemTopEmbeddingId(),
                                image.objectKey()
                        ))
                        .toList()
        );

        taskExecutor.execute(() -> {
            try {
                aiServerClient.requestProblemEmbedding(aiRequest);
            } catch (Exception e) {
                log.warn("문제 Top 이미지 임베딩 AI 서버 요청 실패. problemId={}", request.problemId(), e);
            }
        });
    }

    private void saveProblemTypeMappings(Problem problem, List<Long> problemTypeIds) {
        List<ProblemType> problemTypes = problemTypeRepository.findAllById(problemTypeIds);

        if (problemTypes.size() != problemTypeIds.size()) {
            throw new GlobalException(ErrorCode.PROBLEM_TYPE_NOT_FOUND);
        }

        List<ProblemTypeMapping> mappings = problemTypes.stream()
                .map(problemType -> ProblemTypeMapping.create(problem, problemType))
                .toList();

        problemTypeMappingRepository.saveAll(mappings);
    }

    private ProblemImagePresignedUrlResponse createProblemImagePresignedUrl(
            Problem problem,
            ProblemImageUploadRequest request
    ) {
        validateFileSize(request.fileSize(), imageProps.maxFileSize());

        String objectKey = objectKeyGenerator.generate(
                S3ObjectKeyPrefix.PROBLEM_TOP_IMAGE,
                problem.getId(),
                request.fileExt()
        );

        String publicUrl = cdnUrlGenerator.generate(objectKey);

        ProblemTopEmbedding problemTopEmbedding = problemTopEmbeddingRepository.save(
                ProblemTopEmbedding.create(
                        problem,
                        Boolean.TRUE.equals(request.isDefault()),
                        objectKey,
                        publicUrl
                )
        );

        PutObjectPresignRequest presignRequest = presignRequestFactory.create(
                objectKey,
                request.contentType(),
                request.fileSize()
        );

        PresignedPutObjectRequest presigned = s3Presigner.presignPutObject(presignRequest);

        return ProblemImagePresignedUrlResponse.of(
                problemTopEmbedding.getId(),
                presigned.url().toString(),
                objectKey,
                publicUrl
        );
    }

    private void validateImageCount(List<ProblemImageUploadRequest> images) {
        if (images == null || images.isEmpty()) {
            throw new GlobalException(ErrorCode.PROBLEM_IMAGE_REQUIRED);
        }

        if (images.size() > MAX_PROBLEM_IMAGE_COUNT) {
            throw new GlobalException(ErrorCode.PROBLEM_IMAGE_COUNT_EXCEEDED);
        }
    }

    private void validateDefaultImageCount(List<ProblemImageUploadRequest> images) throws GlobalException {
        long defaultImageCount = images.stream()
                .filter(image -> Boolean.TRUE.equals(image.isDefault()))
                .count();

        if (defaultImageCount != 1) {
            throw new GlobalException(ErrorCode.INVALID_DEFAULT_PROBLEM_IMAGE_COUNT);
        }
    }

    private void validateProblemTypes(List<Long> problemTypeIds) {
        if (problemTypeIds == null || problemTypeIds.isEmpty()) {
            throw new GlobalException(ErrorCode.PROBLEM_TYPE_REQUIRED);
        }

        long distinctCount = problemTypeIds.stream()
                .distinct()
                .count();

        if (distinctCount != problemTypeIds.size()) {
            throw new GlobalException(ErrorCode.DUPLICATE_PROBLEM_TYPE);
        }
    }
}