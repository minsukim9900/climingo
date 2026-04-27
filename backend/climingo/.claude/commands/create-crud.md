---
description: 도메인에 대한 CRUD API 전체를 생성합니다.
argument-hint: "도메인 - 필드정보" (ex: "Attempt - 날짜(LocalDate date), 결과(AttemptResult result)")
---

## 입력
$ARGUMENTS

## 생성할 것
1. CreateXxxRequest (Record, @Valid 어노테이션)
2. UpdateXxxRequest (Record)
3. GetXxxResponse (Record, fromEntity 정적 팩토리)
4. Controller: POST, GET(단건), GET(전체), PUT, DELETE
5. Service: create, findById, findAll, update, delete
6. 도메인 Exception enum에 NOT_FOUND 추가

## 네이밍 규칙
- Controller: get + by, getAll, create, update, delete
- Service: find + by, findAll, create, update, delete
- save 결과: saved + 엔티티명
- DTO: 동사 + 목적어 + Request/Response
