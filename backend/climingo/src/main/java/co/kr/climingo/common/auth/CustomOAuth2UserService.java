package co.kr.climingo.common.auth;

import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        OAuth2UserInfo userInfo = OAuth2UserInfo.ofGoogle(oAuth2User.getAttributes());
        log.info("[OAuth2] 구글 로그인 시도 - providerId: {}, email: {}", userInfo.providerId(), userInfo.email());

        boolean isNewUser = userRepository.findByProviderId(userInfo.providerId()).isEmpty();

        userRepository.findByProviderId(userInfo.providerId())
                .orElseGet(() -> userRepository.save(User.builder()
                        .email(userInfo.email())
                        .profileImageUrl(userInfo.profileImageUrl())
                        .providerId(userInfo.providerId())
                        .build()));

        log.info("[OAuth2] {} - email: {}", isNewUser ? "신규 회원 가입" : "기존 회원 로그인", userInfo.email());

        return oAuth2User;
    }
}