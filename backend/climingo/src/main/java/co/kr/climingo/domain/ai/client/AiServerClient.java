package co.kr.climingo.domain.ai.client;

import co.kr.climingo.domain.ai.constants.AiApiEndpoint;
import co.kr.climingo.domain.ai.dto.request.BodyEmbeddingRequest;
import co.kr.climingo.domain.ai.dto.request.ProblemEmbeddingRequest;
import co.kr.climingo.domain.ai.dto.request.UserProblemClassificationRequest;
import co.kr.climingo.domain.ai.dto.request.WallEmbeddingRequest;
import co.kr.climingo.domain.ai.dto.request.WallSearchRequest;
import co.kr.climingo.domain.ai.dto.response.AiErrorResponse;
import co.kr.climingo.domain.ai.dto.response.WallSearchResponse;
import co.kr.climingo.domain.ai.exception.AiServerException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Slf4j
@Component
@RequiredArgsConstructor
public class AiServerClient {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${app.ai.base-url}")
    private String aiBaseUrl;

    public void requestHealthCheck() {
        restClient.get()
                .uri(AiApiEndpoint.HEALTH.getUrl(aiBaseUrl))
                .retrieve()
                .toBodilessEntity();
    }

    public void requestBodyEmbedding(BodyEmbeddingRequest request) {
        String url = AiApiEndpoint.BODY_EMBEDDING.getUrl(aiBaseUrl);
        String body = toJson(request);

        log.info("AI body embedding request url={}", url);
        log.info("AI body embedding request body={}", body);

        try {
            restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();

        } catch (RestClientResponseException e) {
            throw toAiServerException(e);
        }
    }

    public void requestWallEmbedding(WallEmbeddingRequest request) {
        String url = AiApiEndpoint.WALL_EMBEDDING.getUrl(aiBaseUrl);
        String body = toJson(request);

        log.info("AI wall embedding request url={}", url);
        log.info("AI wall embedding request body={}", body);

        restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }

    public void requestProblemEmbedding(ProblemEmbeddingRequest request) {
        String url = AiApiEndpoint.PROBLEM_EMBEDDING.getUrl(aiBaseUrl);
        String body = toJson(request);

        log.info("AI problem embedding request url={}", url);
        log.info("AI problem embedding request body={}", body);

        restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }

    public WallSearchResponse requestWallSearch(WallSearchRequest request) {
        String url = AiApiEndpoint.WALL_SEARCH.getUrl(aiBaseUrl);
        String body = toJson(request);

        log.info("AI wall search request url={}", url);
        log.info("AI wall search request body={}", body);

        return restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(WallSearchResponse.class);
    }

    public void requestUserProblemClassification(UserProblemClassificationRequest request) {
        String url = AiApiEndpoint.CLASSIFY_USER_PROBLEMS.getUrl(aiBaseUrl);
        String body = toJson(request);

        log.info("AI user problem classification request url={}", url);
        log.info("AI user problem classification request body={}", body);

        restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }

    private AiServerException toAiServerException(RestClientResponseException e) {
        String responseBody = e.getResponseBodyAsString();

        try {
            AiErrorResponse errorResponse = objectMapper.readValue(
                    responseBody,
                    AiErrorResponse.class
            );

            String message = errorResponse.message() != null
                    ? errorResponse.message()
                    : "AI 서버 요청에 실패했습니다.";

            return new AiServerException(
                    e.getStatusCode().value(),
                    message
            );

        } catch (Exception parseException) {
            log.warn("AI error response parse failed. statusCode={}, body={}",
                    e.getStatusCode().value(),
                    responseBody,
                    parseException
            );

            return new AiServerException(
                    e.getStatusCode().value(),
                    "AI 서버 요청에 실패했습니다."
            );
        }
    }

    private String toJson(Object request) {
        try {
            return objectMapper.writeValueAsString(request);
        } catch (Exception e) {
            throw new IllegalStateException("AI 서버 요청 JSON 변환에 실패했습니다.", e);
        }
    }
}