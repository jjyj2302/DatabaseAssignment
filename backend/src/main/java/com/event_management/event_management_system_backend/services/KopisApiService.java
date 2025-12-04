package com.event_management.event_management_system_backend.services;

import com.event_management.event_management_system_backend.model.Category;
import com.event_management.event_management_system_backend.model.Event;
import com.event_management.event_management_system_backend.model.Venue;
import com.event_management.event_management_system_backend.repositories.CategoryRepository;
import com.event_management.event_management_system_backend.repositories.EventRepository;
import com.event_management.event_management_system_backend.repositories.VenueRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.w3c.dom.*;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@RequiredArgsConstructor
@Service
public class KopisApiService {

    private final CategoryRepository categoryRepository;
    private final VenueRepository venueRepository;
    private final EventRepository eventRepository;

    @Value("${kopis.api.key:93aa62cd9d74487da4a109f5f5d90474}")
    private String apiKey;

    private static final String KOPIS_BASE_URL = "http://www.kopis.or.kr/openApi/restful/pblprfr";
    private static final String KOPIS_DETAIL_URL = "http://www.kopis.or.kr/openApi/restful/pblprfr";
    private static final DateTimeFormatter KOPIS_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final DateTimeFormatter DB_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy.MM.dd");

    private final RestTemplate kopisRestTemplate;

    /**
     * 매일 새벽 3시에 실행 - 공연 데이터 수집
     */
    @Scheduled(cron = "0 0 3 * * *")
    public void scheduledFetch() {
        log.info("=== KOPIS 데이터 수집 시작 (스케줄) ===");
        fetchAndSavePerformances(30); // 앞으로 30일치
        log.info("=== KOPIS 데이터 수집 완료 ===");
    }

    /**
     * 수동 트리거용 - 공연 데이터 수집
     */
    public int fetchAndSavePerformances(int daysAhead) {
        LocalDate startDate = LocalDate.now();
        LocalDate endDate = startDate.plusDays(daysAhead);

        String url = String.format("%s?service=%s&stdate=%s&eddate=%s&cpage=1&rows=100",
                KOPIS_BASE_URL,
                apiKey,
                startDate.format(KOPIS_DATE_FORMAT),
                endDate.format(KOPIS_DATE_FORMAT));

        log.info("KOPIS API 호출: {}", url);

        try {
            String xmlResponse = kopisRestTemplate.getForObject(url, String.class);
            return parseAndSavePerformances(xmlResponse);
        } catch (Exception e) {
            log.error("KOPIS API 호출 실패: {}", e.getMessage());
            return 0;
        }
    }

    public int fetchPerformancesByDateRange(String startDate, String endDate) {
        String url = String.format("%s?service=%s&stdate=%s&eddate=%s&cpage=1&rows=1000",
                KOPIS_BASE_URL,
                apiKey,
                startDate,
                endDate);

        log.info("KOPIS API 호출 (Range): {}", url);

        try {
            String xmlResponse = kopisRestTemplate.getForObject(url, String.class);
            return parseAndSavePerformances(xmlResponse);
        } catch (Exception e) {
            log.error("KOPIS API 호출 실패: {}", e.getMessage());
            return 0;
        }
    }

    private int parseAndSavePerformances(String xml) {
        int savedCount = 0;

        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document doc = builder.parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));

            NodeList items = doc.getElementsByTagName("db");
            log.info("KOPIS에서 {}개 공연 데이터 수신", items.getLength());

            for (int i = 0; i < items.getLength(); i++) {
                Element item = (Element) items.item(i);

                String mt20id = getTagValue("mt20id", item); // 공연 ID (상세 조회용)
                String title = getTagValue("prfnm", item);
                String startDateStr = getTagValue("prfpdfrom", item);
                String endDateStr = getTagValue("prfpdto", item);
                String venueName = getTagValue("fcltynm", item);
                String genreName = getTagValue("genrenm", item);
                String posterUrl = getTagValue("poster", item);
                String area = getTagValue("area", item); // 지역

                // 필수 데이터 체크
                if (title == null || title.isBlank()) {
                    log.warn("공연 제목이 없어 저장을 건너뜁니다. (Poster: {})", posterUrl);
                    continue;
                }

                // 중복 체크 (제목 + 시작일로)
                if (eventRepository.existsByTitleAndStartDate(title, parseDate(startDateStr))) {
                    continue;
                }

                // Category 처리
                Category category = getOrCreateCategory(genreName);

                // Venue 처리
                Venue venue = getOrCreateVenue(venueName, area);

                // Event 저장
                Event event = new Event();
                event.setTitle(title);
                event.setStartDate(parseDate(startDateStr));
                event.setEndDate(parseDate(endDateStr));
                event.setCategory(category);
                event.setVenue(venue);
                event.setPosterUrl(posterUrl);
                event.setPrice(0);

                // 상세 정보 가져오기
                if (mt20id != null && !mt20id.isBlank()) {
                    fetchAndSetDetailInfo(event, mt20id);
                }

                eventRepository.save(event);
                savedCount++;
            }

            log.info("{}개 공연 데이터 저장 완료", savedCount);
        } catch (Exception e) {
            log.error("XML 파싱 실패: {}", e.getMessage());
        }

        return savedCount;
    }

    /**
     * KOPIS 상세 API를 호출하여 공연 상세 정보를 가져옵니다.
     */
    private void fetchAndSetDetailInfo(Event event, String mt20id) {
        String detailUrl = String.format("%s/%s?service=%s", KOPIS_DETAIL_URL, mt20id, apiKey);

        try {
            String xmlResponse = kopisRestTemplate.getForObject(detailUrl, String.class);
            if (xmlResponse == null) return;

            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document doc = builder.parse(new ByteArrayInputStream(xmlResponse.getBytes(StandardCharsets.UTF_8)));

            NodeList items = doc.getElementsByTagName("db");
            if (items.getLength() > 0) {
                Element detail = (Element) items.item(0);

                // 런타임
                String runtime = getTagValue("prfruntime", detail);
                if (runtime != null && !runtime.isBlank()) {
                    event.setRuntime(runtime);
                }

                // 관람연령
                String ageLimit = getTagValue("prfage", detail);
                if (ageLimit != null && !ageLimit.isBlank()) {
                    event.setAgeLimit(ageLimit);
                }

                // 출연진
                String cast = getTagValue("prfcast", detail);
                if (cast != null && !cast.isBlank()) {
                    event.setCastInfo(cast);
                }

                // 제작진
                String crew = getTagValue("prfcrew", detail);
                if (crew != null && !crew.isBlank()) {
                    event.setCrewInfo(crew);
                }

                // 티켓 가격
                String pcseguidance = getTagValue("pcseguidance", detail);
                if (pcseguidance != null && !pcseguidance.isBlank()) {
                    event.setPriceInfo(pcseguidance);
                    // 가격 정보에서 숫자 추출 시도
                    try {
                        String priceStr = pcseguidance.replaceAll("[^0-9]", " ").trim().split("\\s+")[0];
                        if (!priceStr.isEmpty()) {
                            event.setPrice(Integer.parseInt(priceStr));
                        }
                    } catch (Exception ignored) {}
                }

                // 공연시간
                String showTime = getTagValue("dtguidance", detail);
                if (showTime != null && !showTime.isBlank()) {
                    event.setShowTime(showTime);
                }

                log.debug("공연 '{}' 상세정보 로드 완료", event.getTitle());
            }
        } catch (Exception e) {
            log.warn("공연 '{}' 상세정보 조회 실패: {}", event.getTitle(), e.getMessage());
        }
    }

    private Category getOrCreateCategory(String name) {
        final String categoryName = (name == null || name.isBlank()) ? "기타" : name;
        return categoryRepository.findByName(categoryName)
                .orElseGet(() -> categoryRepository.save(new Category(categoryName)));
    }

    private Venue getOrCreateVenue(String name, String region) {
        if (name == null || name.isBlank()) {
            name = "미정";
        }
        if (region == null || region.isBlank()) {
            region = "기타";
        }

        final String finalName = name;
        final String finalRegion = region;

        return venueRepository.findByName(name)
                .orElseGet(() -> venueRepository.save(
                        new Venue(finalName, finalRegion, finalRegion, null)));
    }

    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isBlank()) {
            return LocalDate.now();
        }
        try {
            // KOPIS 형식: 2024.12.01
            return LocalDate.parse(dateStr, DB_DATE_FORMAT);
        } catch (Exception e) {
            return LocalDate.now();
        }
    }

    private String getTagValue(String tag, Element element) {
        NodeList nodeList = element.getElementsByTagName(tag);
        if (nodeList.getLength() > 0) {
            Node node = nodeList.item(0);
            if (node != null && node.getFirstChild() != null) {
                return node.getFirstChild().getNodeValue();
            }
        }
        return null;
    }
}
