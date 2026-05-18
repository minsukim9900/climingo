package co.kr.climingo.domain.climbing.problem.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import static jakarta.persistence.FetchType.LAZY;
import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "ai_problem_video")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class AiProblemVideo extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "ai_problem_video_id")
    private Long id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Column(name = "min_height", nullable = false)
    private Integer minHeight;

    @Column(name = "max_height", nullable = false)
    private Integer maxHeight;

    @Column(name = "ai_problem_object_key", nullable = false, length = 500)
    private String aiProblemObjectKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private AiProblemVideoStatus status;

    @Builder(access = PRIVATE)
    private AiProblemVideo(
            Problem problem,
            Integer minHeight,
            Integer maxHeight,
            String aiProblemObjectKey,
            AiProblemVideoStatus status
    ) {
        this.problem = problem;
        this.minHeight = minHeight;
        this.maxHeight = maxHeight;
        this.aiProblemObjectKey = aiProblemObjectKey;
        this.status = status;
    }

    public static AiProblemVideo createPendingUpload(
            Problem problem,
            Integer minHeight,
            Integer maxHeight,
            String aiProblemObjectKey
    ) {
        return AiProblemVideo.builder()
                .problem(problem)
                .minHeight(minHeight)
                .maxHeight(maxHeight)
                .aiProblemObjectKey(aiProblemObjectKey)
                .status(AiProblemVideoStatus.PENDING_UPLOAD)
                .build();
    }

    public void completeUpload() {
        this.status = AiProblemVideoStatus.SUCCESS;
    }

    public boolean isObjectKeyMismatch(String objectKey) {
        return !this.aiProblemObjectKey.equals(objectKey);
    }
}