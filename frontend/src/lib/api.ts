/**
 * API 호출을 위한 베이스 URL 유틸리티
 * 
 * 외부 접속 시(다른 기기에서 IP로 접속 등)에도 백엔드와 통신할 수 있도록
 * 현재 브라우저의 호스트명을 기반으로 API 주소를 생성합니다.
 */
export const getApiBaseUrl = () => {
    // 서버 사이드 렌더링 시에는 환경변수 사용
    if (typeof window === "undefined") {
        return process.env.NEXT_PUBLIC_API_URL || "http://antigravity-backend:8000/api/v1";
    }

    // 클라이언트 사이드에서는 현재 호스트 기준 (포트 8000 고정)
    const hostname = window.location.hostname;
    return `http://${hostname}:8000/api/v1`;
};

export const API_BASE_URL = getApiBaseUrl();
