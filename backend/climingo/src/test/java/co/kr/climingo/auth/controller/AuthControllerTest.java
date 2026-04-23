package co.kr.climingo.auth.controller;

import co.kr.climingo.auth.service.AuthService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService authService;

    @Value("${jwt.refresh-token-name}")
    private String refreshTokenName;

    @Test
    @DisplayName("POST /auth/logout - 200 OK 반환")
    void logout_returns200() throws Exception {
        doNothing().when(authService).logout(any(), any());

        mockMvc.perform(post("/auth/logout"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusCode").value(200))
                .andExpect(jsonPath("$.message").value("OK"));

        verify(authService).logout(any(), any());
    }

    @Test
    @DisplayName("POST /auth/logout - RefreshToken 쿠키 있어도 200 OK")
    void logout_withRefreshTokenCookie_returns200() throws Exception {
        doNothing().when(authService).logout(any(), any());

        mockMvc.perform(post("/auth/logout")
                        .cookie(new Cookie(refreshTokenName, "some-refresh-token")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusCode").value(200));
    }
}