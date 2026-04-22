package co.kr.climingo.common.auth;

import co.kr.climingo.domain.user.entity.User;
import co.kr.climingo.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        OAuth2UserInfo userInfo = OAuth2UserInfo.ofGoogle(oAuth2User.getAttributes());

        userRepository.findByProviderId(userInfo.providerId())
                .orElseGet(() -> userRepository.save(User.builder()
                        .email(userInfo.email())
                        .nickname(userInfo.name())
                        .profileImageUrl(userInfo.profileImageUrl())
                        .providerId(userInfo.providerId())
                        .build()));

        return oAuth2User;
    }
}