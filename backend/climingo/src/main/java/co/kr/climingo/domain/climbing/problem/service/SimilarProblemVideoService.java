package co.kr.climingo.domain.climbing.problem.service;

import co.kr.climingo.common.exception.ErrorCode;
import co.kr.climingo.common.exception.GlobalException;
import co.kr.climingo.domain.climbing.history.dto.SimilarProblemVideoDto;
import co.kr.climingo.domain.climbing.history.dto.response.FetchSimilarProblemVideosResponse;
import co.kr.climingo.domain.climbing.history.dto.response.SimilarProblemVideoResponse;
import co.kr.climingo.domain.climbing.history.repository.UserProblemRepository;
import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideo;
import co.kr.climingo.domain.climbing.problem.entity.AiProblemVideoStatus;
import co.kr.climingo.domain.climbing.problem.repository.AiProblemVideoRepository;
import co.kr.climingo.domain.climbing.problem.repository.ProblemRepository;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import co.kr.climingo.s3.util.CdnUrlGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SimilarProblemVideoService {

    private static final int SIMILAR_VIDEO_LIMIT = 3;

    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;
    private final UserProblemRepository userProblemRepository;
    private final AiProblemVideoRepository aiProblemVideoRepository;
    private final CdnUrlGenerator cdnUrlGenerator;

    public FetchSimilarProblemVideosResponse fetchSimilarProblemVideos(
            Long userId,
            Long problemId
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ErrorCode.USER_NOT_FOUND));

        if (!problemRepository.existsById(problemId)) {
            throw new GlobalException(ErrorCode.PROBLEM_NOT_FOUND);
        }

        float[] bodyEmbedding = user.getBodyEmbedding();

        if (bodyEmbedding == null || bodyEmbedding.length == 0) {
            throw new GlobalException(ErrorCode.BODY_EMBEDDING_NOT_FOUND);
        }

        String aiProblemUrl = findAiProblemUrl(
                problemId,
                user.getHeight()
        );

        List<SimilarProblemVideoDto> similarProblemVideos =
                userProblemRepository.findSimilarProblemVideos(
                        userId,
                        problemId,
                        bodyEmbedding,
                        user.getHeight(),
                        user.getReach(),
                        SIMILAR_VIDEO_LIMIT
                );

        List<SimilarProblemVideoResponse> videos = similarProblemVideos.stream()
                .map(video -> SimilarProblemVideoResponse.of(
                        video.userProblemId(),
                        video.nickname(),
                        video.videoUrl()
                ))
                .toList();

        return FetchSimilarProblemVideosResponse.of(
                aiProblemUrl,
                videos
        );
    }

    private String findAiProblemUrl(
            Long problemId,
            Integer userHeight
    ) {
        if (userHeight == null) {
            return null;
        }

        return aiProblemVideoRepository
                .findFirstByProblemIdAndStatusAndMinHeightLessThanEqualAndMaxHeightGreaterThanEqualOrderByIdDesc(
                        problemId,
                        AiProblemVideoStatus.SUCCESS,
                        userHeight,
                        userHeight
                )
                .map(AiProblemVideo::getAiProblemObjectKey)
                .map(cdnUrlGenerator::generate)
                .orElse(null);
    }
}