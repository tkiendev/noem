import type { GreetingData, ThemeConfig, ThemeKey } from "../types/christmas";

export const THEMES: Record<ThemeKey, ThemeConfig> = {
  classic: {
    key: "classic",
    label: "Đêm Ấm Áp",
    skyTop: "#040914",
    skyBottom: "#10213d",
    auroraPrimary: "#16a34a",
    auroraSecondary: "#f59e0b",
    fogColor: "#091528",
    accentHex: "#f6d365",
    cardCoverBg:
      "linear-gradient(145deg, #6f111c 0%, #3d0811 55%, #230409 100%)",
    cardAccent: "#f5c76b",
  },
  aurora: {
    key: "aurora",
    label: "Cực Quang",
    skyTop: "#030b12",
    skyBottom: "#0a2a36",
    auroraPrimary: "#10b981",
    auroraSecondary: "#8b5cf6",
    fogColor: "#071b24",
    accentHex: "#6ee7b7",
    cardCoverBg:
      "linear-gradient(145deg, #0b3b36 0%, #072227 55%, #041317 100%)",
    cardAccent: "#7ef2c8",
  },
  frost: {
    key: "frost",
    label: "Băng Giá Hoàng Gia",
    skyTop: "#05081a",
    skyBottom: "#172554",
    auroraPrimary: "#38bdf8",
    auroraSecondary: "#c084fc",
    fogColor: "#0b1433",
    accentHex: "#93c5fd",
    cardCoverBg:
      "linear-gradient(145deg, #132952 0%, #0b1936 55%, #060e21 100%)",
    cardAccent: "#bae6fd",
  },
};

export interface GreetingPreset {
  id: string;
  label: string;
  title: string;
  message: string;
}

export const GREETING_PRESETS: GreetingPreset[] = [
  {
    id: "warm",
    label: "Ấm Áp & An Lành",
    title: "Giáng Sinh An Lành",
    message:
      "Chúc bạn một mùa đông đầy ấm áp và một ngày giáng sinh thật vui vẻ. Chỉ còn vài nữa là hết một năm đầy nhứng thăng trầm của cuộc sống chúc bạn với những ngày cuối cùng của năm 2026 thật nhiều niềm vui và chuẩn bị hành trang bước sang năm 2027 với những dự định mới, thành công mới trong tương lai.",
  },
  {
    id: "romantic",
    label: "Ngọt Ngào Yêu Thương",
    title: "Mùa Đông Có Nhau",
    message:
      "Tuyết rơi ngoài khung cửa nhưng trái tim luôn ấm áp vì có sự hiện diện của bạn. Chúc người thương một đêm Giáng Sinh ngọt ngào, hạnh phúc và mãi giữ vẹn nguyên những khoảnh khắc đẹp này.",
  },
  {
    id: "friends",
    label: "Rộn Ràng Bạn Bè",
    title: "Merry Christmas!",
    message:
      "Cảm ơn bạn đã luôn đồng hành suốt một năm thật đáng nhớ! Chúc bạn mùa lễ hội thật rực rỡ, thật nhiều sức khỏe, may mắn và mọi dự định trong năm mới đều tỏa sáng như ánh sao trên đỉnh cây thông.",
  },
];

export const DEFAULT_GREETING: GreetingData = {
  recipient: "Bạn Thân Mến",
  sender: "Người Gửi Yêu Thương",
  title: GREETING_PRESETS[0].title,
  message: GREETING_PRESETS[0].message,
  theme: "classic",
};

export function parseGreetingFromUrl(): GreetingData {
  if (typeof window === "undefined") return DEFAULT_GREETING;
  const params = new URLSearchParams(window.location.search);
  const rawTheme = params.get("theme");
  const theme: ThemeKey =
    rawTheme === "aurora" || rawTheme === "frost" || rawTheme === "classic"
      ? rawTheme
      : DEFAULT_GREETING.theme;

  return {
    recipient: params.get("to")?.trim() || DEFAULT_GREETING.recipient,
    sender: params.get("from")?.trim() || DEFAULT_GREETING.sender,
    title: params.get("title")?.trim() || DEFAULT_GREETING.title,
    message: params.get("msg")?.trim() || DEFAULT_GREETING.message,
    theme,
  };
}

export function buildShareUrl(data: GreetingData): string {
  const url = new URL(window.location.href);
  url.searchParams.set("to", data.recipient);
  url.searchParams.set("from", data.sender);
  url.searchParams.set("title", data.title);
  url.searchParams.set("msg", data.message);
  url.searchParams.set("theme", data.theme);
  return url.toString();
}
