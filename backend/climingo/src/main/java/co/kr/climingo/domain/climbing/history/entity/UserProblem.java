package co.kr.climingo.domain.climbing.history.entity;

import co.kr.climingo.common.entity.BaseEntity;
import co.kr.climingo.domain.climbing.problem.entity.Problem;
import co.kr.climingo.domain.user.entity.User;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

import static jakarta.persistence.FetchType.LAZY;
import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "user_problem")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class UserProblem extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "user_problem_id")
    private Long id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "problem_id")
    private Problem problem;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ProblemStatus status;

    @Column(name = "completed_date", nullable = false)
    private LocalDate completedDate;

    @Column(name = "video_object_key", nullable = false)
    private String videoObjectKey;

    @Column(name = "video_url", nullable = false, length = 500)
    private String videoUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "review_status", nullable = false)
    private ReviewStatus reviewStatus;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Builder(access = PRIVATE)
    private UserProblem(
            User user,
            Problem problem,
            ProblemStatus status,
            LocalDate completedDate,
            String videoObjectKey,
            String videoUrl,
            ReviewStatus reviewStatus
    ) {
        this.user = user;
        this.problem = problem;
        this.status = status;
        this.completedDate = completedDate;
        this.videoObjectKey = videoObjectKey;
        this.videoUrl = videoUrl;
        this.reviewStatus = reviewStatus;
    }

    public static UserProblem createPendingUpload(
            User user,
            LocalDate completedDate,
            String videoObjectKey,
            String videoUrl
    ) {
        return UserProblem.builder()
                .user(user)
                .status(ProblemStatus.PENDING_UPLOAD)
                .completedDate(completedDate)
                .videoObjectKey(videoObjectKey)
                .videoUrl(videoUrl)
                .reviewStatus(ReviewStatus.NONE)
                .build();
    }

    public void completeUpload() {
        this.status = ProblemStatus.IN_PROGRESS;
    }

    public void applyAiResult(Problem problem, ProblemStatus problemStatus) {
        this.problem = problem;
        this.status = problemStatus;
    }

    public void requestReview() {
        this.reviewStatus = ReviewStatus.PENDING;
    }

    public void approve() {
        this.status = ProblemStatus.SUCCESS;
        this.reviewStatus = ReviewStatus.APPROVE;
    }

    public void reject() {
        this.reviewStatus = ReviewStatus.REJECT;
    }

    public void softDelete() {
        this.deletedAt = LocalDateTime.now();
    }

    public boolean isDeleted() {
        return this.deletedAt != null;
    }
}