package co.kr.climingo.domain.user.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long id;

    @Column(name = "provider_id", nullable = false)
    private String providerId;

    @Column(name = "email", nullable = false)
    private String email;

    @Column(name = "profile_image_url", nullable = false)
    private String profileImageUrl;

    @Column(name = "nickname", unique = true)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender")
    private Gender gender;

    @Column(name = "height")
    private Integer height;

    @Column(name = "weight")
    private Integer weight;

    @Column(name = "reach")
    private Integer reach;

    // TODO: pgvector 의존성 추가 후 체형임베딩 작업 필요
//    @Column(name = "체형임베딩")
//    @JdbcTypeCode(SqlTypes.VECTOR)
//    @Array(length = 512) // 실제 모델 차원에 맞게 임베딩 차원 수 수정
//    private float[] bodyEmbedding;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private Role role = Role.GUEST;

    @Builder(access = AccessLevel.PRIVATE)
    private User(String providerId, String email, String profileImageUrl, Role role) {
        this.providerId = providerId;
        this.email = email;
        this.profileImageUrl = profileImageUrl;
        this.role = role;
    }

    public static User of(String providerId, String email, String profileImageUrl) {
        return User.builder()
                .providerId(providerId)
                .email(email)
                .profileImageUrl(profileImageUrl)
                .role(Role.USER)
                .build();
    }

    public void updateNickname(String nickname) {

        this.nickname = nickname;
    }

    public void updateHeight(Integer height) {

        this.height = height;
    }

    public void updateWeight(Integer weight) {

        this.weight = weight;
    }

    public void updateReach(Integer reach) {

        this.reach = reach;
    }


    public void updateBodyInfo(Gender gender, Integer height, Integer weight, Integer reach) {

        this.gender = gender;
        this.height = height;
        this.weight = weight;
        this.reach = reach;
    }

    public void updateRole(Role role) {

        this.role = role;
    }

    public enum Gender {
        M, F
    }

    public enum Role {
        GUEST, USER, ADMIN
    }

}
