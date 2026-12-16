"use client";
import { useParams } from "next/navigation";
import VerifyPage from "@/components/verify-page";
export default function VerifyCertPage() {
  const { certId } = useParams();
  return <VerifyPage initialId={(certId as string) || ""} />;
}
