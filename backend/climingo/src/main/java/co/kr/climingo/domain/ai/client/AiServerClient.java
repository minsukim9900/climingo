package co.kr.climingo.domain.ai.client;

import co.kr.climingo.domain.ai.constants.AiApiEndpoint;
import co.kr.climingo.domain.ai.dto.request.BodyEmbeddingRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
@RequiredArgsConstructor
public class AiServerClient {

    private final RestClient restClient;

    @Value("${app.ai.base-url}")
    private String aiBaseUrl;

    public void requestHealthCheck(){
        restClient.get()
                .uri(AiApiEndpoint.HEALTH.getUrl(aiBaseUrl))
                .retrieve()
                .toBodilessEntity();
    }

    public void requestBodyEmbedding(BodyEmbeddingRequest request) {

        restClient.post()
                .uri(AiApiEndpoint.BODY_EMBEDDING.getUrl(aiBaseUrl))
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }
}
