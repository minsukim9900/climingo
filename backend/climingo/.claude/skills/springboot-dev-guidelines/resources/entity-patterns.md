# Entity Patterns

## 기본 템플릿

```java
@Entity
@Table(name = "테이블명_단수형")  // 예: attempt, gym, problem — users만 PostgreSQL 예약어로 인해 복수형 예외
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DomainName {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String fieldName;

    @Builder(access = AccessLevel.PRIVATE)
    private DomainName(String fieldName) {
        this.fieldName = fieldName;
    }

    public static DomainName of(String fieldName) {

        return DomainName.builder()
                .fieldName(fieldName)
                .build();
    }

    public void updateFieldName(String fieldName) {

        this.fieldName = fieldName;
    }
}
```

---

## 규칙 상세

### 클래스 어노테이션 순서

`@Entity` → `@Table` → `@Getter` → `@NoArgsConstructor(access = PROTECTED)` 순서.
`@Setter`, `@Data` 절대 사용 금지.

### 생성자 + Builder

`@Builder(access = AccessLevel.PRIVATE)` + `private` 생성자 조합.
외부에서 직접 `new` 또는 `.builder()` 호출 불가하게 만든다.

### 정적 팩토리 메서드

- 파라미터 2개 이상: `of()`
- 파라미터 1개: `from파라미터명()` (ex: `fromEntity()`)
- 선택 필드가 있으면 오버로드 허용

```java
// 리치 포함 생성
public static User of(String nickname, int height, int weight, int reach, Gender gender) { ... }

// 리치 미입력 → 키로 추정
public static User of(String nickname, int height, int weight, Gender gender) { ... }
```

### 행위 메서드 (setter 대신)

변경 의도가 드러나는 이름을 사용한다.

```java
// ❌ 금지
public void setName(String name) { this.name = name; }

// ✅ 허용
public void updateProfile(String nickname, int height, int weight, int reach) { ... }
public void updateResult(AttemptResult result) { ... }
public void addProblemType(ProblemType type) { this.problemTypes.add(type); }
```

### 연관관계

```java
// @ManyToOne은 항상 LAZY
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "member_id", nullable = false)
private User user;
```

- 양방향 매핑은 최소화
- `@Enumerated(EnumType.STRING)` 사용 (ORDINAL 금지)

### 컬렉션 (ElementCollection)

```java
@ElementCollection
@CollectionTable(name = "problem_types", joinColumns = @JoinColumn(name = "problem_id"))
@Enumerated(EnumType.STRING)
@Column(name = "problem_type")
private List<ProblemType> problemTypes = new ArrayList<>();
```

---

## 클라이밍 서비스 Enum 목록

```java
public enum Gender { M, F }
public enum AttemptResult { SUCCESS, FAILURE, NEEDS_REVIEW }
public enum ProblemType { SLAB, OVERHANG, BALANCE, DYNAMIC, REACH, FOOTWORK, CRIMP, PINCH, ENDURANCE }
```

---

## 체크리스트

- [ ] `@NoArgsConstructor(access = PROTECTED)`
- [ ] `@Builder(access = AccessLevel.PRIVATE)` + private 생성자
- [ ] 정적 팩토리 메서드 `of()` 또는 `from()` 제공
- [ ] setter 없음, 행위 메서드만 존재
- [ ] `@Enumerated(EnumType.STRING)` (ORDINAL 금지)
- [ ] `@ManyToOne`에 `fetch = FetchType.LAZY`
- [ ] 테이블명 단수형 (`attempt`, `gym`, `problem`) — `users`만 PostgreSQL 예약어로 인해 복수형 예외
- [ ] 파일 마지막줄 개행문자
