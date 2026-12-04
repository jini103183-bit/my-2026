import { PrintingScreen } from "@/components/printing-screen";

// 결과를 불러오는 동안 보여주는 자리. [영수증 뽑기] 화면에서 끊김 없이 이어진다
export default function Loading() {
  return <PrintingScreen done message="기록을 불러오고 있어요…" />;
}
