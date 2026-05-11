package co.kr.climingo.domain.user.entity;

import co.kr.climingo.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Array;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import static jakarta.persistence.GenerationType.*;
import static lombok.AccessLevel.*;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "user_id")
    private Long id;

    @Column(name = "provider_id", nullable = false, unique = true)
    private String providerId;

    @Column(name = "email", nullable = false)
    private String email;

    @Column(name = "profile_image_url", nullable = false)
    private String profileImageUrl;

    @Column(name = "nickname", unique = true, length = 20)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender", length = 1)
    private Gender gender;

    @Column(name = "height")
    private Integer height;

    @Column(name = "weight")
    private Integer weight;

    @Column(name = "reach")
    private Integer reach;

    @Column(name = "body_object_key")
    private String bodyObjectKey;

    @Column(name = "body_embedding")
    @JdbcTypeCode(SqlTypes.VECTOR)
    @Array(length = 7) // 실제 모델 차원에 맞게 임베딩 차원 수 수정
    private float[] bodyEmbedding;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private Role role = Role.GUEST;

    @Builder(access = PRIVATE)
    private User(String providerId, String email, String profileImageUrl) {
        this.providerId = providerId;
        this.email = email;
        this.profileImageUrl = profileImageUrl;
    }

    public static User of(String providerId, String email, String profileImageUrl) {
        return User.builder()
                .providerId(providerId)
                .email(email)
                .profileImageUrl(profileImageUrl)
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

    public void updateBodyObjectKey(String bodyObjectKey) {
        this.bodyObjectKey = bodyObjectKey;
    }

    public void updateRole(Role role) {
        this.role = role;
    }
}
