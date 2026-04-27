---
name: springboot-dev-guidelines
description: Spring Boot 백엔드 개발 종합 가이드. Entity 패턴, DTO Record, 예외 처리, Controller/Service/Repository 레이어, 테스트, Validation, 설정을 다룹니다. 백엔드 코드 작성, API 구현, 도메인 모델링, 테스트 작성 시 자동 활성화됩니다.
---

# Spring Boot Development Guidelines

## Purpose

클라이밍 기록/루트 파인딩 서비스의 Spring Boot 백엔드 개발 가이드.
Java 21 + Spring Boot 3.5 + Spring Data JPA + Gradle 기반.

## When to Use This Skill

- Entity, DTO, Controller, Service, Repository 생성/수정
- API 엔드포인트 설계 및 구현
- 예외 처리 코드 작성
- 테스트 코드 작성
- 검증(Validation) 로직 추가
- 설정 및 프로파일 관리

---

## 패키지 구조

```
co.kr.climingo
├── auth/                # JWT 인증/인가 필터, OAuth 클래스, Auth 서비스
│   ├── controller/
│   ├── jwt/
│   └── service/
├── common/              # 공통 설정 및 유틸
│   ├── config/          # Spring 설정 (Cors, Security 등)
│   ├── entity/          # BaseEntity 등 공통 테이블 속성
│   ├── exception/       # 도메인 통합 전역 예외 처리
│   ├── handler/         # 커스텀 핸들러
│   ├── response/        # 공통 응답 형식 Wrapper
│   └── util/            # 유틸리티
├── domain.user/         # 사용자 도메인 (복합명 구조)
│   ├── entity/          # User 등 물리적/논리적 엔티티
│   └── repository/      # UserRepository
│
// 추가 도메인 (예정)
├── attempt/             # 시도 기록 도메인
├── problem/             # 문제 도메인
├── climbing_center/     # 암장 도메인
├── video/               # 영상 업로드/관리
├── statistics/          # 통계 (집계 전용, entity 없음)
└── recommendation/      # 추천 (집계 전용, entity 없음)
```

각 도메인 내부 구조 (domain.\* 또는 단일도메인):

```
{domain}/
├── controller/          # REST API 엔드포인트
├── service/             # 비즈니스 로직
├── repository/          # 데이터 접근
├── entity/              # JPA Entity
│   └── enums/           # 도메인별 enum
├── dto/                 # 요청/응답 Record (분리 및 패키징 자유)
```

---

## Topic Guides

| 주제             | 파일                                                                       | 핵심 내용                                          |
| ---------------- | -------------------------------------------------------------------------- | -------------------------------------------------- |
| Entity           | [entity-patterns.md](resources/entity-patterns.md)                         | @Builder(private), 정적 팩토리, 행위 메서드        |
| DTO & 예외       | [dto-exception-patterns.md](resources/dto-exception-patterns.md)           | Record, BaseException enum, GlobalExceptionHandler |
| Service & Repo   | [service-repository-patterns.md](resources/service-repository-patterns.md) | @Transactional, 조회 메서드 네이밍, 커스텀 쿼리    |
| Controller & API | [controller-api-patterns.md](resources/controller-api-patterns.md)         | RESTful 설계, ResponseEntity, @Valid               |
| 테스트           | [test-patterns.md](resources/test-patterns.md)                             | @Nested, BDD, Mockito, @WebMvcTest, @DataJpaTest   |
| Validation       | [validation-patterns.md](resources/validation-patterns.md)                 | Jakarta Validation, 커스텀 검증                    |
| 설정             | [configuration.md](resources/configuration.md)                             | 프로파일, application.yml, 환경별 설정             |

---

## Core Principles

1. **Controller → Service → Repository** 레이어 준수
2. **Entity 직접 반환 금지** → DTO로 변환
3. **setter 금지** → 행위 메서드
4. **Record DTO** + 정적 팩토리 메서드
5. **ErrorCode enum** → GlobalException 패턴
6. **BDD 테스트** → @Nested + given/when/then
7. **Service는 @Transactional(readOnly = true)** 기본, 변경 메서드만 @Transactional
