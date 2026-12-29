import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "교회사무실 예약 현황 (관리자)",
  description: "병촌성결교회 순교지 방문 예약 현황, 임시 휴관일 및 공지사항 관리",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
