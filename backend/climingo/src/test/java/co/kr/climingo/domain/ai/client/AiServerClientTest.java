package co.kr.climingo.domain.ai.client;

import co.kr.climingo.domain.ai.client.AiServerClient;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;

@ExtendWith(MockitoExtension.class)
class AiServerClientTest {

    @InjectMocks
    private AiServerClient aiServerClient;

    @Mock
    private RestClient restClient;

    @Nested
    @DisplayName("requestHealthCheck 메서드")
    class RequestHealthCheckTest {

        @Test
        @DisplayName("AI 서버가 정상 응답하면 예외 없이 완료된다")
        void givenHealthyAiServer_whenRequestHealthCheck_thenCompletesWithoutException() {

            // given
            RestClient.RequestHeadersUriSpec requestHeadersUriSpec = mock(RestClient.RequestHeadersUriSpec.class);
            RestClient.RequestHeadersSpec requestHeadersSpec = mock(RestClient.RequestHeadersSpec.class);
            RestClient.ResponseSpec responseSpec = mock(RestClient.ResponseSpec.class);

            given(restClient.get()).willReturn(requestHeadersUriSpec);
            given(requestHeadersUriSpec.uri(anyString())).willReturn(requestHeadersSpec);
            given(requestHeadersSpec.retrieve()).willReturn(responseSpec);

            // when & then
            assertThatCode(() -> aiServerClient.requestHealthCheck())
                    .doesNotThrowAnyException();
        }

        @Test
        @DisplayName("AI 서버가 응답하지 않으면 예외를 던진다")
        void givenUnhealthyAiServer_whenRequestHealthCheck_thenThrowsException() {

            // given
            RestClient.RequestHeadersUriSpec requestHeadersUriSpec = mock(RestClient.RequestHeadersUriSpec.class);
            RestClient.RequestHeadersSpec requestHeadersSpec = mock(RestClient.RequestHeadersSpec.class);
            RestClient.ResponseSpec responseSpec = mock(RestClient.ResponseSpec.class);

            given(restClient.get()).willReturn(requestHeadersUriSpec);
            given(requestHeadersUriSpec.uri(anyString())).willReturn(requestHeadersSpec);
            given(requestHeadersSpec.retrieve()).willReturn(responseSpec);
            given(responseSpec.toBodilessEntity()).willThrow(new ResourceAccessException("AI 서버 연결 실패"));

            // when & then
            assertThatThrownBy(() -> aiServerClient.requestHealthCheck())
                    .isInstanceOf(ResourceAccessException.class)
                    .hasMessageContaining("AI 서버 연결 실패");
        }
    }

}
