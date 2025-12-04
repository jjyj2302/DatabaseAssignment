import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getEventById } from "../../api/events";

import SectionHeader from "../molecules/SectionHeader";
import { DetailContent } from "../atoms/SectionContent";
import ExInfo from "../organisms/ExInfo";
import ExReservationInfo from "../organisms/ExReservationInfo";
import MoreInfoTabMenu from "../organisms/MoreInfoTabMenu";

// 날짜 포맷 헬퍼 함수
function formatDate(dateArray) {
  if (!dateArray) return "";
  if (Array.isArray(dateArray)) {
    const [year, month, day] = dateArray;
    return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")}`;
  }
  return dateArray;
}

// 이벤트 데이터를 프론트엔드 형식으로 변환
function mapEventToFrontend(event) {
  return {
    id: event.eventId,
    title: event.title,
    location: event.venueName,
    start: formatDate(event.startDate),
    end: formatDate(event.endDate),
    category: event.categoryName,
    src: event.posterUrl || "/images/poster1.png",
    bookmarked: event.reviewCount || 0,
    description: event.description,
    price: event.price,
    region: event.venueRegion,
    averageRating: event.averageRating,
    // 상세 정보
    runtime: event.runtime,
    view_age: event.ageLimit,
    cast: event.castInfo,
    crew: event.crewInfo,
    priceInfo: event.priceInfo,
    time: event.showTime,
  };
}

export default function ExDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetail = async () => {
      try {
        const eventData = await getEventById(id);
        setData(mapEventToFrontend(eventData));
      } catch (error) {
        console.error("이벤트 상세 조회 실패:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetail();
  }, [id]);

  if (loading) return <div style={{ padding: "2rem", textAlign: "center" }}>로딩 중...</div>;
  if (!data) return <div style={{ padding: "2rem", textAlign: "center" }}>이벤트를 찾을 수 없습니다.</div>;

  return (
    <>
      <SectionHeader exhibition />
      <DetailContent>
        <ExInfo data={data} />
        <ExReservationInfo data={data} />
        <MoreInfoTabMenu data={data} />
      </DetailContent>
    </>
  );
}
