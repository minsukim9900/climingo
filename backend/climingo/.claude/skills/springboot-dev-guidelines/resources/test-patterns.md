# Test Patterns

## 공통 규칙

- 테스트 폴더 구조 = 프로덕션 코드와 동일
- `@Nested`로 메서드별 해피/예외 케이스 그룹화
- BDD 스타일: `// given` → `// when` → `// then`
- 메서드명: `given조건_when행위_then결과`
- `@DisplayName`으로 한글 설명 필수

---

## Service 테스트 (Mockito 단위 테스트)

```java
@ExtendWith(MockitoExtension.class)
class AttemptServiceTest {

    @InjectMocks
    private AttemptService attemptService;

    @Mock
    private AttemptRepository attemptRepository;

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private ProblemRepository problemRepository;

    @Nested
    @DisplayName("createAttempt 메서드")
    class CreateAttemptTest {

        @Test
        @DisplayName("유효한 요청이면 시도 기록을 생성한다")
        void givenValidRequest_whenCreateAttempt_thenReturnsResponse() {

            // given
            CreateAttemptRequest request = new CreateAttemptRequest(
                    1L, 1L, LocalDate.now(), AttemptResult.SUCCESS, "video-url"
            );
            User user = User.of("tester", 175, 70, 178, Gender.MALE);
            Problem problem = Problem.of(gym, "V3", "빨강", "A");
            Attempt attempt = Attempt.of(user, problem, request.attemptDate(),
                    request.result(), request.videoUrl());

            given(memberRepository.findById(1L)).willReturn(Optional.of(user));
            given(problemRepository.findById(1L)).willReturn(Optional.of(problem));
            given(attemptRepository.save(any(Attempt.class))).willReturn(attempt);

            // when
            CreateAttemptResponse response = attemptService.createAttempt(request);

            // then
            assertThat(response).isNotNull();
            then(attemptRepository).should().save(any(Attempt.class));
        }

        @Test
        @DisplayName("존재하지 않는 사용자면 예외를 던진다")
        void givenNonExistingMember_whenCreateAttempt_thenThrowsException() {

            // given
            CreateAttemptRequest request = new CreateAttemptRequest(
                    999L, 1L, LocalDate.now(), AttemptResult.SUCCESS, null
            );
            given(memberRepository.findById(999L)).willReturn(Optional.empty());

            // when & then
            assertThatThrownBy(() -> attemptService.createAttempt(request))
                    .isInstanceOf(GlobalException.class);
        }
    }

    @Nested
    @DisplayName("findAttemptById 메서드")
    class FindAttemptByIdTest {

        @Test
        @DisplayName("존재하는 ID면 시도 기록을 반환한다")
        void givenExistingId_whenFindById_thenReturnsAttempt() {

            // given
            Long attemptId = 1L;
            given(attemptRepository.findById(attemptId)).willReturn(Optional.of(attempt));

            // when
            GetAttemptResponse response = attemptService.findAttemptById(attemptId);

            // then
            assertThat(response).isNotNull();
        }

        @Test
        @DisplayName("존재하지 않는 ID면 예외를 던진다")
        void givenNonExistingId_whenFindById_thenThrowsException() {

            // given
            given(attemptRepository.findById(999L)).willReturn(Optional.empty());

            // when & then
            assertThatThrownBy(() -> attemptService.findAttemptById(999L))
                    .isInstanceOf(GlobalException.class);
        }
    }
}
```

---

## Controller 테스트 (@SpringBootTest)

> `@WebMvcTest`는 이 프로젝트의 Security 설정과 충돌하므로 `@SpringBootTest + @AutoConfigureMockMvc`를 사용한다.

```java
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AttemptControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AttemptService attemptService;

    @Nested
    @DisplayName("POST /api/v1/attempts")
    class CreateAttemptApiTest {

        @Test
        @DisplayName("유효한 요청이면 201을 반환한다")
        void givenValidRequest_whenCreate_thenReturns201() throws Exception {

            // given
            CreateAttemptRequest request = new CreateAttemptRequest(
                    1L, 1L, LocalDate.now(), AttemptResult.SUCCESS, "url"
            );
            CreateAttemptResponse response = CreateAttemptResponse.of(1L, AttemptResult.SUCCESS);
            given(attemptService.createAttempt(any())).willReturn(response);

            // when & then
            mockMvc.perform(post("/api/v1/attempts")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.attemptId").value(1L));
        }

        @Test
        @DisplayName("필수 필드 누락이면 400을 반환한다")
        void givenMissingField_whenCreate_thenReturns400() throws Exception {

            // given
            String invalidRequest = "{}";

            // when & then
            mockMvc.perform(post("/api/v1/attempts")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(invalidRequest))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @DisplayName("GET /api/v1/attempts/{attemptId}")
    class GetAttemptByIdApiTest {

        @Test
        @DisplayName("존재하는 ID면 200과 데이터를 반환한다")
        void givenExistingId_whenGet_thenReturns200() throws Exception {

            // given
            GetAttemptResponse response = new GetAttemptResponse(
                    1L, LocalDate.now(), AttemptResult.SUCCESS, "url"
            );
            given(attemptService.findAttemptById(1L)).willReturn(response);

            // when & then
            mockMvc.perform(get("/api/v1/attempts/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.attemptId").value(1L));
        }
    }
}
```

---

## Repository 테스트 (@DataJpaTest)

```java
@DataJpaTest
class AttemptRepositoryTest {

    @Autowired
    private AttemptRepository attemptRepository;

    @Autowired
    private TestEntityManager em;

    @Nested
    @DisplayName("findByUserId 메서드")
    class FindByUserIdTest {

        @Test
        @DisplayName("해당 사용자의 시도 기록을 반환한다")
        void givenUserId_whenFind_thenReturnsAttempts() {

            // given
            User user = em.persist(User.of("user", 175, 70, Gender.MALE));
            Gym gym = em.persist(Gym.of("클라이밍파크", "서울"));
            Problem problem = em.persist(Problem.of(gym, "V3", "빨강", "A"));
            em.persist(Attempt.of(user, problem, LocalDate.now(), AttemptResult.SUCCESS, null));
            em.persist(Attempt.of(user, problem, LocalDate.now(), AttemptResult.FAILURE, null));

            // when
            List<Attempt> attempts = attemptRepository.findByUserId(user.getId());

            // then
            assertThat(attempts).hasSize(2);
        }
    }
}
```

---

## 체크리스트

- [ ] `@Nested` + `@DisplayName` 사용
- [ ] given/when/then 주석
- [ ] 메서드명: `given조건_when행위_then결과`
- [ ] Service → `@ExtendWith(MockitoExtension.class)` + `@Mock`
- [ ] Controller → `@SpringBootTest + @AutoConfigureMockMvc + @ActiveProfiles("test")` + `@MockitoBean`
- [ ] Repository → `@DataJpaTest` + `TestEntityManager`
- [ ] 해피 케이스 + 예외 케이스 모두 작성
