import type { Metadata } from "next";
import { AdminPortal } from "@/components/AdminPortal";

export const metadata: Metadata = {
  title: "AZAIRE Atelier — Admin Portal",
  description:
    "Separate executive management portal for AZAIRE fragrances, signature duos, orders, guestbook, and waitlist.",
};

export default function AdminPage() {
  return <AdminPortal />;
}
