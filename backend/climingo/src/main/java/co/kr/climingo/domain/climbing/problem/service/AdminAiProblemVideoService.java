package co.kr.climingo.domain.climbing.problem.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.problem.dto.request.CompleteAiProblemVideoUploadRequest;
import co.kr.climingo.domain.climbing.problem.dto.request.IssueAiProblemVideoPresignedUrlRequest;
import co.kr.climingo.domain.climbing.problem.dto.response.AiProblemVideoListResponse;
import co.kr.climingo.domain.climbing.problem.dto.response.AiProblemVideoResponse;
import co.kr.climingo.domain.climbing.problem.dto.response.IssueAiProblemVideoPresignedUrlResponse;
import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideo;
import co.kr.climingo.domain.climbing.problem.entity.Problem;
import co.kr.climingo.domain.climbing.problem.repository.AiProblemVideoRepository;
import co.kr.climingo.domain.climbing.problem.repository.ProblemRepository;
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
public class AdminAiProblemVideoService {

    private static final String AI_PROBLEM_HTML_CONTENT_TYPE = "text/html";
    private static final String AI_PROBLEM_HTML_FILE_EXT = "html";
    private static final long AI_PROBLEM_HTML_MAX_FILE_SIZE = 100L * 1024 * 1024;

    private final S3Presigner s3Presigner;
    private final S3ObjectKeyGenerator objectKeyGenerator;
    private final CdnUrlGenerator cdnUrlGenerator;
    private final S3PutObjectPresignRequestFactory presignRequestFactory;

    private final ProblemRepository problemRepository;
    private final AiProblemVideoRepository aiProblemVideoRepository;

    public AiProblemVideoListResponse fetchAiProblemVideos(
            Long problemId
    ) {
        if (!problemRepository.existsById(problemId)) {
            throw new GlobalException(ErrorCode.PROBLEM_NOT_FOUND);
        }

        List<AiProblemVideoResponse> aiProblemVideos = aiProblemVideoRepository
                .findAllByProblemIdOrderByMinHeightAscMaxHeightAscIdDesc(problemId)
                .stream()
                .map(aiProblemVideo -> AiProblemVideoResponse.of(
                        aiProblemVideo,
                        cdnUrlGenerator.generate(aiProblemVideo.getAiProblemObjectKey())
                ))
                .toList();

        return AiProblemVideoListResponse.from(aiProblemVideos);
    }

    @Transactional
    public IssueAiProblemVideoPresignedUrlResponse issueAiProblemVideoPresignedUrl(
            IssueAiProblemVideoPresignedUrlRequest request
    ) {
        validateHeightRange(
                request.minHeight(),
                request.maxHeight()
        );

        validateHtmlFile(
                request.contentType(),
                request.fileExt()
        );

        validateFileSize(
                request.fileSize(),
                AI_PROBLEM_HTML_MAX_FILE_SIZE
        );

        Problem problem = problemRepository.findById(request.problemId())
                .orElseThrow(() -> new GlobalException(ErrorCode.PROBLEM_NOT_FOUND));

        String objectKey = objectKeyGenerator.generate(
                S3ObjectKeyPrefix.AI_PROBLEM_HTML,
                problem.getId(),
                request.fileExt()
        );

        AiProblemVideo aiProblemVideo = AiProblemVideo.createPendingUpload(
                problem,
                request.minHeight(),
                request.maxHeight(),
                objectKey
        );

        AiProblemVideo savedAiProblemVideo =
                aiProblemVideoRepository.save(aiProblemVideo);

        PutObjectPresignRequest presignRequest = presignRequestFactory.create(
                objectKey,
                request.contentType(),
                request.fileSize()
        );

        PresignedPutObjectRequest presigned =
                s3Presigner.presignPutObject(presignRequest);

        return IssueAiProblemVideoPresignedUrlResponse.of(
                savedAiProblemVideo.getId(),
                presigned.url().toString(),
                objectKey
        );
    }

    @Transactional
    public AiProblemVideoResponse completeAiProblemVideoUpload(
            CompleteAiProblemVideoUploadRequest request
    ) {
        AiProblemVideo aiProblemVideo = aiProblemVideoRepository.findById(request.aiProblemVideoId())
                .orElseThrow(() -> new GlobalException(ErrorCode.AI_PROBLEM_VIDEO_NOT_FOUND));

        if (aiProblemVideo.isObjectKeyMismatch(request.objectKey())) {
            throw new GlobalException(ErrorCode.INVALID_REQUEST);
        }

        aiProblemVideo.completeUpload();

        String aiProblemUrl =
                cdnUrlGenerator.generate(aiProblemVideo.getAiProblemObjectKey());

        return AiProblemVideoResponse.of(
                aiProblemVideo,
                aiProblemUrl
        );
    }

    @Transactional
    public void deleteAiProblemVideo(
            Long aiProblemVideoId
    ) {
        AiProblemVideo aiProblemVideo = aiProblemVideoRepository.findById(aiProblemVideoId)
                .orElseThrow(() -> new GlobalException(ErrorCode.AI_PROBLEM_VIDEO_NOT_FOUND));

        aiProblemVideoRepository.delete(aiProblemVideo);
    }

    private void validateHeightRange(
            Integer minHeight,
            Integer maxHeight
    ) {
        if (minHeight > maxHeight) {
            throw new GlobalException(ErrorCode.INVALID_HEIGHT_RANGE);
        }
    }

    private void validateHtmlFile(
            String contentType,
            String fileExt
    ) {
        if (!AI_PROBLEM_HTML_CONTENT_TYPE.equals(contentType)) {
            throw new GlobalException(ErrorCode.UNSUPPORTED_MEDIA_TYPE);
        }

        if (!AI_PROBLEM_HTML_FILE_EXT.equalsIgnoreCase(fileExt)) {
            throw new GlobalException(ErrorCode.UNSUPPORTED_MEDIA_TYPE);
        }
    }
}