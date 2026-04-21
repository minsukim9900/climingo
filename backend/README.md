# 🧱 기술 스택 및 의존성

## ⚙️ 기본 환경

- **Java 21**
- **Spring Boot 3.5.13**
- **Gradle**
- **Spring Dependency Management**

---

## 🌐 웹 & API

- `spring-boot-starter-web`  
  → REST API 서버 구성

- `spring-boot-starter-validation`  
  → 요청 데이터 검증

- `springdoc-openapi-starter-webmvc-ui`  
  → Swagger 기반 API 문서 및 테스트 UI 제공

---

## 🔐 인증 / 보안

- `spring-boot-starter-security`  
  → Spring Security 기반 인증/인가

- `spring-boot-starter-oauth2-client`  
  → Google OAuth2 로그인

- `jjwt (0.12.6)`  
  → JWT 기반 인증 처리

---

## 🗄 데이터 처리

- `spring-boot-starter-data-jpa`  
  → JPA 기반 ORM

- `postgresql`  
  → PostgreSQL 드라이버

- `spring-boot-starter-data-redis`  
  → Redis 기반 캐시 및 토큰 관리

---

## 🔍 QueryDSL

- `io.github.openfeign.querydsl:querydsl-jpa`
- `querydsl-apt` (annotationProcessor)

👉 타입 안전한 동적 쿼리 작성 지원

---

## ☁️ AWS

- `spring-cloud-aws-starter-s3`
- `software.amazon.awssdk:s3`

👉 S3 기반 파일 업로드 및 Presigned URL 처리

---

## ⚙️ 배치 처리

- `spring-boot-starter-batch`  
  → 대용량 데이터 처리 및 스케줄링 작업

---

## 📊 모니터링

- `spring-boot-starter-actuator`  
  → 애플리케이션 상태 및 메트릭 확인

---

## 🧰 개발 편의

- `lombok`  
  → 보일러플레이트 코드 제거
