package co.kr.climingo.domain.notification.service;

import co.kr.climingo.domain.ai.dto.request.UserProblemResultRequest;
import co.kr.climingo.domain.ai.dto.request.UserProblemResultState;
import co.kr.climingo.domain.user.entity.UserDevice;
import co.kr.climingo.domain.user.repository.UserDeviceRepository;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class FcmNotificationService {

    private static final String NOTIFICATION_TYPE = "USER_PROBLEM_RESULT";

    private final FirebaseMessaging firebaseMessaging;
    private final UserDeviceRepository userDeviceRepository;

    public void sendUserProblemResultNotification(UserProblemResultRequest request) {
        List<UserDevice> devices = userDeviceRepository.findAllByUserId(request.userId());

        if (devices.isEmpty()) {
            log.info("FCM token not found. userId={}", request.userId());
            return;
        }

        String title = "영상 분석이 완료됐어요";
        String body = createBody(request.state());

        for (UserDevice device : devices) {
            send(device.getFcmToken(), title, body, request);
        }
    }

    private void send(
            String token,
            String title,
            String body,
            UserProblemResultRequest request
    ) {
        try {
            Message message = Message.builder()
                    .setToken(token)
                    .setNotification(Notification.builder()
                            .setTitle(title)
                            .setBody(body)
                            .build())
                    .putData("type", NOTIFICATION_TYPE)
                    .putData("userId", String.valueOf(request.userId()))
                    .putData("problemId", String.valueOf(request.problemId()))
                    .putData("state", request.state().name())
                    .build();

            String response = firebaseMessaging.send(message);

            log.info(
                    "FCM send success. userId={}, problemId={}, state={}, response={}",
                    request.userId(),
                    request.problemId(),
                    request.state(),
                    response
            );
        } catch (Exception e) {
            log.error(
                    "FCM send failed. userId={}, problemId={}, state={}",
                    request.userId(),
                    request.problemId(),
                    request.state(),
                    e
            );
        }
    }

    private String createBody(UserProblemResultState state) {
        return switch (state) {
            case SUCCESS -> "문제 풀이에 성공했어요!";
            case FAIL -> "아쉽지만 실패했어요. 다시 도전해볼까요?";
        };
    }
}