# 공연·전시 일정 추천 시스템 백엔드 리팩토링 계획

## Overview

현재 Event Management System 백엔드를 **공연·전시 일정 추천 시스템**으로 리팩토링합니다.
중간보고서에 정의된 6개 엔티티(User, UserPreference, Category, Venue, Event, Review) 스키마를 구현하고,
사용자 맞춤형 추천 기능을 제공하는 REST API를 구축합니다.

## Problem Statement

### 현재 상태
- 기존 시스템: 단순 이벤트 관리 시스템 (Event, Admin, Attendee 3개 엔티티)
- 추천 기능 없음
- 사용자 선호도 관리 기능 없음
- 리뷰/평점 시스템 없음

### 목표 상태
- 6개 핵심 엔티티 구현 (User, UserPreference, Category, Venue, Event, Review)
- 사용자 선호도 기반 맞춤형 추천
- 평점 기반 인기순 추천
- 복합 추천 (선호도 + 평점)

## Technical Approach

### 데이터베이스 스키마 (중간보고서 기준)

```mermaid
erDiagram
    User ||--o| UserPreference : has
    User ||--o{ Review : writes
    Event ||--o{ Review : has
    Event }o--|| Category : belongs_to
    Event }o--|| Venue : held_at

    User {
        int user_id PK
        varchar name
        char gender
        varchar location
        date join_date
        int age
        varchar username
        varchar password
        varchar email
    }

    UserPreference {
        int preference_id PK
        int user_id FK
        varchar preferred_category
        varchar preferred_region
        int min_budget
        int max_budget
    }

    Category {
        int category_id PK
        varchar name
    }

    Venue {
        int venue_id PK
        varchar name
        varchar address
        varchar region
        int capacity
    }

    Event {
        int event_id PK
        varchar title
        text description
        date start_date
        date end_date
        int venue_id FK
        int category_id FK
        int price
        varchar poster_url
    }

    Review {
        int review_id PK
        int user_id FK
        int event_id FK
        int rating
        text comment
        timestamp created_at
    }
```

### Implementation Phases

---

## Phase 1: Entity 구조 리팩토링

### 1.1 기존 Entity 정리

**삭제할 파일:**
- `model/admin.java` → User로 대체
- `model/Attendee.java` → 삭제 (이 시스템에서는 불필요)

**수정할 파일:**
- `model/Event.java` → 새 스키마로 완전히 재작성

### 1.2 새 Entity 생성

#### User.java
```java
// src/main/java/.../model/User.java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 10)
    private String gender;  // 'M' or 'F'

    @Column(length = 100)
    private String location;

    @Column(nullable = false)
    private LocalDate joinDate = LocalDate.now();

    private Integer age;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String email;

    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL)
    private UserPreference preference;

    @OneToMany(mappedBy = "user")
    private List<Review> reviews;
}
```

#### UserPreference.java
```java
// src/main/java/.../model/UserPreference.java
@Entity
@Table(name = "user_preferences")
public class UserPreference {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long preferenceId;

    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    @Column(length = 100)
    private String preferredCategory;

    @Column(length = 100)
    private String preferredRegion;

    @Column(columnDefinition = "INT DEFAULT 0")
    private Integer minBudget = 0;

    private Integer maxBudget;
}
```

#### Category.java
```java
// src/main/java/.../model/Category.java
@Entity
@Table(name = "categories")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long categoryId;

    @Column(nullable = false, unique = true, length = 50)
    private String name;  // 클래식, 뮤지컬, 전시 등

    @OneToMany(mappedBy = "category")
    private List<Event> events;
}
```

#### Venue.java
```java
// src/main/java/.../model/Venue.java
@Entity
@Table(name = "venues")
public class Venue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long venueId;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, unique = true, length = 300)
    private String address;

    @Column(nullable = false, length = 50)
    private String region;  // 서울, 경기, 부산 등

    private Integer capacity;

    @OneToMany(mappedBy = "venue")
    private List<Event> events;
}
```

#### Event.java (리팩토링)
```java
// src/main/java/.../model/Event.java
@Entity
@Table(name = "events")
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long eventId;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private LocalDate startDate;

    private LocalDate endDate;

    @ManyToOne
    @JoinColumn(name = "venue_id")
    private Venue venue;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(columnDefinition = "INT DEFAULT 0")
    private Integer price = 0;

    @Column(length = 500)
    private String posterUrl;

    @OneToMany(mappedBy = "event")
    private List<Review> reviews;
}
```

#### Review.java
```java
// src/main/java/.../model/Review.java
@Entity
@Table(name = "reviews",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "event_id"}))
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reviewId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Column(nullable = false)
    private Integer rating;  // 1-5

    @Column(columnDefinition = "TEXT")
    private String comment;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
```

---

## Phase 2: Repository 계층

### 2.1 기본 Repository

```java
// UserRepository.java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
}

// UserPreferenceRepository.java
public interface UserPreferenceRepository extends JpaRepository<UserPreference, Long> {
    Optional<UserPreference> findByUser(User user);
    Optional<UserPreference> findByUserUserId(Long userId);
}

// CategoryRepository.java
public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByName(String name);
}

// VenueRepository.java
public interface VenueRepository extends JpaRepository<Venue, Long> {
    List<Venue> findByRegion(String region);
}

// EventRepository.java
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByCategoryCategoryId(Long categoryId);
    List<Event> findByVenueRegion(String region);
    List<Event> findByPriceBetween(Integer minPrice, Integer maxPrice);
    List<Event> findByStartDateAfter(LocalDate date);

    // 복합 조건 쿼리
    @Query("SELECT e FROM Event e WHERE " +
           "(:categoryId IS NULL OR e.category.categoryId = :categoryId) AND " +
           "(:region IS NULL OR e.venue.region = :region) AND " +
           "(:minPrice IS NULL OR e.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR e.price <= :maxPrice) AND " +
           "e.startDate >= :currentDate")
    List<Event> findByFilters(
        @Param("categoryId") Long categoryId,
        @Param("region") String region,
        @Param("minPrice") Integer minPrice,
        @Param("maxPrice") Integer maxPrice,
        @Param("currentDate") LocalDate currentDate
    );
}

// ReviewRepository.java
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByEventEventId(Long eventId);
    List<Review> findByUserUserId(Long userId);
    Optional<Review> findByUserUserIdAndEventEventId(Long userId, Long eventId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.event.eventId = :eventId")
    Double getAverageRatingByEventId(@Param("eventId") Long eventId);
}
```

---

## Phase 3: Service 계층

### 3.1 UserService.java
```java
@Service
public class UserService {
    // 회원가입
    UserDto register(SignUpDto dto);

    // 로그인
    UserDto login(CredentialsDto dto);

    // 사용자 정보 조회
    UserDto findByUsername(String username);

    // 선호도 설정/수정
    UserPreferenceDto setPreference(Long userId, UserPreferenceDto dto);

    // 선호도 조회
    UserPreferenceDto getPreference(Long userId);
}
```

### 3.2 EventService.java
```java
@Service
public class EventService {
    // 이벤트 CRUD
    EventDto createEvent(EventDto dto);
    EventDto updateEvent(Long id, EventDto dto);
    void deleteEvent(Long id);
    EventDto getEvent(Long id);
    List<EventDto> getAllEvents();

    // 필터링
    List<EventDto> getEventsByCategory(Long categoryId);
    List<EventDto> getEventsByRegion(String region);
    List<EventDto> getEventsByPriceRange(Integer min, Integer max);

    // 상세 정보 (평점 포함)
    EventDetailDto getEventDetail(Long id);
}
```

### 3.3 RecommendationService.java (핵심!)
```java
@Service
public class RecommendationService {

    // 1. 선호도 기반 추천
    List<EventDto> getPreferenceBasedRecommendations(Long userId);

    // 2. 평점 기반 인기 추천
    List<EventDto> getTopRatedEvents(int limit);

    // 3. 복합 추천 (선호도 + 평점)
    List<EventDto> getPersonalizedRecommendations(Long userId, int limit);

    // 내부 로직
    private List<Event> filterByPreference(UserPreference pref);
    private List<Event> sortByRating(List<Event> events);
}
```

### 3.4 ReviewService.java
```java
@Service
public class ReviewService {
    // 리뷰 작성
    ReviewDto createReview(Long userId, Long eventId, ReviewDto dto);

    // 리뷰 수정
    ReviewDto updateReview(Long reviewId, ReviewDto dto);

    // 리뷰 삭제
    void deleteReview(Long reviewId);

    // 이벤트별 리뷰 조회
    List<ReviewDto> getReviewsByEvent(Long eventId);

    // 사용자별 리뷰 조회
    List<ReviewDto> getReviewsByUser(Long userId);

    // 평균 평점 조회
    Double getAverageRating(Long eventId);
}
```

---

## Phase 4: Controller 계층 (REST API)

### 4.1 API 엔드포인트 설계

```
# 인증 API
POST   /api/auth/register          - 회원가입
POST   /api/auth/login             - 로그인

# 사용자 API
GET    /api/users/me               - 내 정보 조회
PUT    /api/users/me               - 내 정보 수정
GET    /api/users/me/preference    - 내 선호도 조회
PUT    /api/users/me/preference    - 내 선호도 설정

# 카테고리 API
GET    /api/categories             - 전체 카테고리 조회
POST   /api/categories             - 카테고리 추가 (관리자)

# 공연장 API
GET    /api/venues                 - 전체 공연장 조회
GET    /api/venues?region=서울     - 지역별 공연장 조회
POST   /api/venues                 - 공연장 추가 (관리자)

# 이벤트 API
GET    /api/events                 - 전체 이벤트 조회
GET    /api/events/{id}            - 이벤트 상세 조회 (평점 포함)
POST   /api/events                 - 이벤트 등록 (관리자)
PUT    /api/events/{id}            - 이벤트 수정 (관리자)
DELETE /api/events/{id}            - 이벤트 삭제 (관리자)

# 이벤트 필터링
GET    /api/events?category=1      - 카테고리별 조회
GET    /api/events?region=서울     - 지역별 조회
GET    /api/events?minPrice=0&maxPrice=50000  - 가격 범위 조회

# 추천 API (핵심!)
GET    /api/recommendations        - 사용자 맞춤 추천
GET    /api/recommendations/top    - 인기 이벤트 (평점순)
GET    /api/recommendations/personalized  - 복합 추천

# 리뷰 API
GET    /api/events/{id}/reviews    - 이벤트 리뷰 조회
POST   /api/events/{id}/reviews    - 리뷰 작성
PUT    /api/reviews/{id}           - 리뷰 수정
DELETE /api/reviews/{id}           - 리뷰 삭제
GET    /api/users/me/reviews       - 내 리뷰 조회
```

---

## Phase 5: DTO 계층

### 필요한 DTO 목록

```
# 인증 관련
- SignUpDto (회원가입 요청)
- CredentialsDto (로그인 요청)
- UserDto (사용자 응답)

# 선호도
- UserPreferenceDto

# 카테고리
- CategoryDto

# 공연장
- VenueDto

# 이벤트
- EventDto (기본 정보)
- EventDetailDto (상세 정보 + 평균 평점 + 리뷰 목록)
- EventCreateDto (생성 요청)

# 리뷰
- ReviewDto
- ReviewCreateDto
```

---

## Acceptance Criteria

### Functional Requirements
- [ ] User 회원가입/로그인 기능 동작
- [ ] UserPreference 설정 및 조회 기능 동작
- [ ] Category CRUD 동작
- [ ] Venue CRUD 동작
- [ ] Event CRUD 동작
- [ ] Review CRUD 동작 (중복 방지 포함)
- [ ] 선호도 기반 추천 API 동작
- [ ] 평점 기반 추천 API 동작
- [ ] 복합 추천 API 동작

### Non-Functional Requirements
- [ ] 모든 엔티티 간 관계가 정상 동작 (FK 제약조건)
- [ ] JWT 인증 유지
- [ ] 적절한 에러 핸들링 (404, 400, 409 등)

---

## Implementation Order (구현 순서)

1. **Entity 생성** (model 패키지)
   - User.java
   - UserPreference.java
   - Category.java
   - Venue.java
   - Event.java (수정)
   - Review.java

2. **Repository 생성** (repositories 패키지)
   - 위 순서대로

3. **DTO 생성** (Dto 패키지)
   - 필요한 DTO들

4. **Mapper 수정** (mapper 패키지)
   - 새 Entity에 맞게 수정

5. **Service 생성** (services 패키지)
   - UserService
   - CategoryService
   - VenueService
   - EventService
   - ReviewService
   - RecommendationService

6. **Controller 생성** (controller 패키지)
   - AuthController (수정)
   - UserController
   - CategoryController
   - VenueController
   - EventController
   - ReviewController
   - RecommendationController

7. **테스트 및 검증**

---

## 예상 시간

- Phase 1 (Entity): 30분
- Phase 2 (Repository): 15분
- Phase 3 (Service): 45분
- Phase 4 (Controller): 30분
- Phase 5 (DTO + Mapper): 20분
- 테스트 및 디버깅: 30분

**총 예상: 약 2.5~3시간**

---

## References

### Internal References
- 현재 Entity 구조: `src/main/java/.../model/`
- 현재 Controller: `src/main/java/.../controller/AuthController.java`
- 현재 Service: `src/main/java/.../services/AdminService.java`
- 보안 설정: `src/main/java/.../config/SecurityConfig.java`

### External References
- 중간보고서 ER 다이어그램 및 스키마 정의
- Spring Data JPA 문서: https://docs.spring.io/spring-data/jpa/reference/
