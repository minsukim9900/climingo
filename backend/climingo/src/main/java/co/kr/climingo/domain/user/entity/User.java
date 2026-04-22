package co.kr.climingo.domain.user.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "유저ID")
    private Long id;

    @Column(name = "소셜ID", nullable = false)
    private String providerId;

    @Column(name = "이메일", nullable = false)
    private String email;

    @Column(name = "구글 프로필 이미지 URL", nullable = false)
    private String profileImageUrl;

    @Column(name = "닉네임", unique = true)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @Column(name = "성별")
    private Gender gender;

    @Column(name = "키")
    private Short height;

    @Column(name = "몸무게")
    private Short weight;

    @Column(name = "팔 길이")
    private Short armLength;

    // TODO: pgvector 의존성 추가 후 체형임베딩 작업 필요
//    @Column(name = "체형임베딩")
//    @JdbcTypeCode(SqlTypes.VECTOR)
//    @Array(length = 512) // 실제 모델 차원에 맞게 임베딩 차원 수 수정
//    private float[] bodyEmbedding;

    @Enumerated(EnumType.STRING)
    @Column(name = "역할", nullable = false)
    @Builder.Default
    private Role role = Role.GUEST;

    public enum Gender {
        M, F
    }

    public enum Role {
        GUEST, USER, ADMIN
    }
}