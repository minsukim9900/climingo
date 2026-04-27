# Configuration & Profiles

## application.yml 기본 구조

현재 `climingo` 프로젝트의 기본 설정 구조입니다.

```yaml
spring:
  application:
    name: climingo

  datasource:
    driver-class-name: org.postgresql.Driver
    url: jdbc:postgresql://localhost:${POSTGRES_PORT}/${POSTGRES_DB}
    username: ${POSTGRES_USER}
    password: ${POSTGRES_PASSWORD}

  data:
    redis:
      host: localhost
      port: 6379

  jpa:
    hibernate:
      ddl-auto: update
    properties:
      hibernate:
        show_sql: false
        format_sql: true
        use_sql_comments: false
        highlight_sql: true
        default_batch_fetch_size: 100 # N+1 문제 완화용
    open-in-view: false               # OSIV 비활성화 (성능상 중요)

  jackson:
    time-zone: Asia/Seoul
    serialization:
      write-dates-as-timestamps: false

  security:
    oauth2:
      client:
        registration:
          google:
            client-id: ${GOOGLE_CLIENT_ID}
            client-secret: ${GOOGLE_CLIENT_SECRET}
            redirect-uri: "{baseUrl}/login/oauth2/code/{registrationId}"
            scope:
              - profile
              - email

jwt:
  key: ${JWT_SECRET}
  access-token-name: ACCESS_TOKEN
  access-token-ttl: ${JWT_ACCESS_TOKEN_EXPIRE}
  refresh-token-name: REFRESH_TOKEN
  refresh-token-ttl: ${JWT_REFRESH_TOKEN_EXPIRE}

app:
  aws:
    region: ${AWS_REGION}
    bucket: ${AWS_S3_BUCKET}
    prefix: images
  domain: ${DOMAIN}
  base-url: ${APP_BASE_URL}
  cdn:
    base-url: ${CDN_BASE_URL}
  images:
    presigned-put-ttl: ${PRESIGNED_PUT_TTL}
    max-file-size: ${MAX_FILE_SIZE}

springdoc:
  swagger-ui:
    path: /swagger-ui.html

logging:
  level:
    org.hibernate.SQL: debug
    org.hibernate.orm.jdbc.bind: trace
    org.hibernate.orm.jdbc.extract: trace
```

---

## 핵심 의존성 (build.gradle 기준)

```groovy
dependencies {
    // Spring Boot & Web
    implementation 'org.springframework.boot:spring-boot-starter-web'
    implementation 'org.springframework.boot:spring-boot-starter-data-jpa'
    implementation 'org.springframework.boot:spring-boot-starter-validation'
    
    // Security & Auth
    implementation 'org.springframework.boot:spring-boot-starter-security'
    implementation 'org.springframework.boot:spring-boot-starter-oauth2-client'
    implementation 'org.springframework.boot:spring-boot-starter-data-redis'
    // JWT 라이브러리 추가 필요 (jjwt 등)

    // Database
    runtimeOnly 'org.postgresql:postgresql'

    // Documentation
    implementation 'org.springdoc:springdoc-openapi-starter-webmvc-ui'

    // AWS S3 (영상/이미지 업로드)
    implementation 'io.awspring.cloud:spring-cloud-aws-starter-s3'
}
```

---

## 주의사항 및 체크리스트

### 1. OSIV (Open Session In View) 끄기
현재 공유해주신 `yaml`에는 누락되어 있으나, Spring Boot에서 성능 저하 및 커넥션 풀 고갈을 막기 위해 반드시 `open-in-view: false`를 수동으로 지정해야 합니다.

```yaml
spring:
  jpa:
    open-in-view: false
```

### 2. N+1 방어용 batch_fetch_size 활성화
주석 처리된 `default_batch_fetch_size: 100` 주석을 해제하여, 컬렉션 조회 시 IN 쿼리가 정상 작동하도록 설정합니다.

### 3. 민감 정보 환경 변수화
현재 `application.yaml`은 `${POSTGRES_PASSWORD}`, `${JWT_SECRET}`, `${GOOGLE_CLIENT_ID}` 등 환경 변수 치환을 완벽하게 잘 사용하고 있습니다. 절대 이 공간에 실제 평문 키를 커밋하지 마세요.

### 4. Jackson 시간 설정
`time-zone: Asia/Seoul` 및 `write-dates-as-timestamps: false` 처리가 잘 되어 있으므로, API 응답 시 `LocalDateTime`이 ISO-8601의 읽기 편한 문자열 포맷으로 직렬화됩니다.

### 5. 로깅 레벨
Hibernate의 쿼리 바인딩 파라미터를 보기 위해 `org.hibernate.orm.jdbc.bind: trace`가 잘 적용되어 있어 개발 환경 디버깅에 매우 좋습니다. 단, 운영(prod) 환경에서는 리소스 낭비가 심하므로 `info`나 `error` 레벨로 내리는 것을 권장합니다.
