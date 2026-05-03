package co.kr.climingo.domain.user.service;

import co.kr.climingo.domain.user.client.AiServerClient;
import co.kr.climingo.domain.user.dto.request.CompleteBodyImageUploadRequest;
import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.ArgumentMatchers.any;

@ExtendWith(MockitoExtension.class)
class BodyImageS3ServiceTest {

    @InjectMocks
    private BodyImageS3Service bodyImageS3Service;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AiServerClient aiServerClient;

    @Nested
    @DisplayName("completeBodyImageUpload 메서드")
    @Disabled("AI 서버 연동 미구현") // TODO: 체형 임베딩 분석 api 내용 적용 후, 테스트 활성화
    class CompleteBodyImageUploadTest {

        @Test
        @DisplayName("유효한 유저와 objectKey이면 AI 서버 체형 임베딩 요청에 성공한다")
        void givenValidUserAndObjectKey_whenCompleteBodyImageUpload_thenRequestsBodyEmbedding() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(userRepository.findById(userId)).willReturn(Optional.of(user));
            given(user.getHeight()).willReturn(175);
            given(user.getReach()).willReturn(180);
            given(user.getWeight()).willReturn(70);

            CompleteBodyImageUploadRequest request = new CompleteBodyImageUploadRequest(
                    "images/body/users/1/uuid.png"
            );

            // when
            bodyImageS3Service.completeBodyImageUpload(userId, request);

            // then
            then(aiServerClient).should().requestBodyEmbedding(any());
        }

        @Test
        @DisplayName("존재하지 않는 유저면 예외를 던진다")
        void givenNonExistingUser_whenCompleteBodyImageUpload_thenThrowsException() {

            // given
            given(userRepository.findById(999L)).willReturn(Optional.empty());

            CompleteBodyImageUploadRequest request = new CompleteBodyImageUploadRequest(
                    "images/body/users/999/uuid.png"
            );

            // when & then
            assertThatThrownBy(() -> bodyImageS3Service.completeBodyImageUpload(999L, request))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessage("존재하지 않는 유저입니다.");
        }

        @Test
        @DisplayName("AI 서버 호출이 실패하면 예외를 던진다")
        void givenAiServerFailure_whenCompleteBodyImageUpload_thenThrowsException() {

            // given
            Long userId = 1L;
            User user = mock(User.class);
            given(userRepository.findById(userId)).willReturn(Optional.of(user));
            given(user.getHeight()).willReturn(175);
            given(user.getReach()).willReturn(180);
            given(user.getWeight()).willReturn(70);
            doThrow(new RuntimeException("AI 서버 호출 실패"))
                    .when(aiServerClient).requestBodyEmbedding(any());

            CompleteBodyImageUploadRequest request = new CompleteBodyImageUploadRequest(
                    "images/body/users/1/uuid.png"
            );

            // when & then
            assertThatThrownBy(() -> bodyImageS3Service.completeBodyImageUpload(userId, request))
                    .isInstanceOf(RuntimeException.class)
                    .hasMessage("AI 서버 호출 실패");
        }
    }
}