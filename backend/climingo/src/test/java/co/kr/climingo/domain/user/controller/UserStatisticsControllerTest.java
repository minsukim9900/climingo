package co.kr.climingo.domain.user.controller;

import co.kr.climingo.domain.user.dto.response.GetUserStatisticsResponse;
import co.kr.climingo.domain.user.dto.response.ProblemTypeCountsResponse;
import co.kr.climingo.domain.user.dto.response.ProblemTypeInfo;
import co.kr.climingo.domain.user.service.UserStatisticsService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserStatisticsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserStatisticsService userStatisticsService;

    private static final Long USER_ID = 1L;

    private UsernamePasswordAuthenticationToken mockAuth() {

        return new UsernamePasswordAuthenticationToken(
                USER_ID,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
    }

    @Nested
    @DisplayName("GET /users/me/statistics")
    class GetUserStatisticsApiTest {

        @Test
        @DisplayName("인증된 사용자면 200과 통계 데이터를 반환한다")
        void givenAuthenticatedUser_whenGetStatistics_thenReturns200WithData() throws Exception {

            // given
            ProblemTypeCountsResponse completedProblems = new ProblemTypeCountsResponse(
                    15L, 12L, 12L, 5L, 3L, 4L
            );
            GetUserStatisticsResponse statisticsResponse = new GetUserStatisticsResponse(
                    "testUser",
                    5L,
                    20L,
                    completedProblems,
                    List.of(new ProblemTypeInfo(1L, "pinch"), new ProblemTypeInfo(2L, "pocket"), new ProblemTypeInfo(3L, "crimp")),
                    List.of(new ProblemTypeInfo(5L, "balance"), new ProblemTypeInfo(6L, "dynamic"), new ProblemTypeInfo(4L, "sloper")),
                    null,
                    null,
                    false
            );
            given(userStatisticsService.findUserStatistics(USER_ID)).willReturn(statisticsResponse);

            // when & then
            mockMvc.perform(get("/users/me/statistics")
                            .with(authentication(mockAuth())))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.statusCode").value(200))
                    .andExpect(jsonPath("$.data.nickname").value("testUser"))
                    .andExpect(jsonPath("$.data.monthlyCount").value(5))
                    .andExpect(jsonPath("$.data.totalCount").value(20))
                    .andExpect(jsonPath("$.data.completedProblems.pinch").value(15))
                    .andExpect(jsonPath("$.data.completedProblems.pocket").value(12))
                    .andExpect(jsonPath("$.data.completedProblems.crimp").value(12))
                    .andExpect(jsonPath("$.data.completedProblems.sloper").value(5))
                    .andExpect(jsonPath("$.data.completedProblems.balance").value(3))
                    .andExpect(jsonPath("$.data.completedProblems.dynamic").value(4))
                    .andExpect(jsonPath("$.data.strength[0].name").value("pinch"))
                    .andExpect(jsonPath("$.data.strength[0].problemTypeId").value(1))
                    .andExpect(jsonPath("$.data.strength[1].name").value("pocket"))
                    .andExpect(jsonPath("$.data.strength[2].name").value("crimp"))
                    .andExpect(jsonPath("$.data.focus[0].name").value("balance"))
                    .andExpect(jsonPath("$.data.aiChat").doesNotExist())
                    .andExpect(jsonPath("$.data.aiChatStatus").doesNotExist())
                    .andExpect(jsonPath("$.data.shouldConnectSse").value(false));
        }

        @Test
        @DisplayName("미인증 요청이면 401 Unauthorized와 에러 응답을 반환한다")
        void givenUnauthenticatedRequest_whenGetStatistics_thenReturns401() throws Exception {

            // when & then
            mockMvc.perform(get("/users/me/statistics"))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.statusCode").value(401));
        }
    }
}
