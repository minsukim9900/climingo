package co.kr.climingo.domain.climbing.problem.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.problem.dto.request.CreateAiProblemVideoRequest;
import co.kr.climingo.domain.climbing.problem.dto.response.AiProblemVideoResponse;
import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideo;
import co.kr.climingo.domain.climbing.problem.entity.Problem;
import co.kr.climingo.domain.climbing.problem.repository.AiProblemVideoRepository;
import co.kr.climingo.domain.climbing.problem.repository.ProblemRepository;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminAiProblemVideoService {

    private final ProblemRepository problemRepository;
    private final AiProblemVideoRepository aiProblemVideoRepository;
    private final CdnUrlGenerator cdnUrlGenerator;

    @Transactional
    public AiProblemVideoResponse createAiProblemVideo(
            CreateAiProblemVideoRequest request
    ) {
        validateHeightRange(
                request.minHeight(),
                request.maxHeight()
        );

        Problem problem = problemRepository.findById(request.problemId())
                .orElseThrow(() -> new GlobalException(ErrorCode.PROBLEM_NOT_FOUND));

        AiProblemVideo aiProblemVideo = AiProblemVideo.create(
                problem,
                request.minHeight(),
                request.maxHeight(),
                request.aiProblemObjectKey()
        );

        AiProblemVideo savedAiProblemVideo =
                aiProblemVideoRepository.save(aiProblemVideo);

        String aiProblemUrl =
                cdnUrlGenerator.generate(savedAiProblemVideo.getAiProblemObjectKey());

        return AiProblemVideoResponse.of(
                savedAiProblemVideo,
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
}