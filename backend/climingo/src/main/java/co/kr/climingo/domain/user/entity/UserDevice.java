package co.kr.climingo.domain.user.entity;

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
@Table(name = "user_device")
@Getter
@NoArgsConstructor(access = PROTECTED)
public class UserDevice extends BaseEntity {

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "device_id")
    private Long id;

    @ManyToOne(fetch = LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "fcm_token", nullable = false, length = 500)
    private String fcmToken;

    @Builder(access = PRIVATE)
    private UserDevice(User user, String fcmToken) {
        this.user = user;
        this.fcmToken = fcmToken;
    }

    public static UserDevice create(User user, String fcmToken) {
        return UserDevice.builder()
                .user(user)
                .fcmToken(fcmToken)
                .build();
    }

    public void updateUser(User user) {
        this.user = user;
    }

    public void updateFcmToken(String fcmToken) {
        this.fcmToken = fcmToken;
    }
}
