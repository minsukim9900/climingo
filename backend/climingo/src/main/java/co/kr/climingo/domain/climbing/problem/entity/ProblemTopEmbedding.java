package co.kr.climingo.domain.climbing.problem.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Array;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import static jakarta.persistence.FetchType.LAZY;
import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PRIVATE;
import static lombok.AccessLevel.PROTECTED;

@Entity
@Table(name = "problem_top_embedding")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class ProblemTopEmbedding extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "problem_top_embedding_id")
    private Long id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Column(name = "is_default", nullable = false)
    private boolean isDefault;

    @Column(name = "top_image_object_key", nullable = false)
    private String topImageObjectKey;

    @Column(name = "top_image_url", nullable = false, length = 500)
    private String topImageUrl;

    @JdbcTypeCode(SqlTypes.VECTOR)
    @Array(length = 2048)
    @Column(name = "top_embedding")
    private float[] topEmbedding;

    @Builder(access = PRIVATE)
    private ProblemTopEmbedding(
            Problem problem,
            boolean isDefault,
            String topImageObjectKey,
            String topImageUrl
    ) {
        this.problem = problem;
        this.isDefault = isDefault;
        this.topImageObjectKey = topImageObjectKey;
        this.topImageUrl = topImageUrl;
    }

    public static ProblemTopEmbedding create(
            Problem problem,
            boolean isDefault,
            String topImageObjectKey,
            String topImageUrl
    ) {
        return ProblemTopEmbedding.builder()
                .problem(problem)
                .isDefault(isDefault)
                .topImageObjectKey(topImageObjectKey)
                .topImageUrl(topImageUrl)
                .build();
    }

    public void updateTopEmbedding(float[] topEmbedding) {
        this.topEmbedding = topEmbedding;
    }
}