export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ScanInterface from "@/components/admin/ScanInterface";

export default async function AdminScanPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/dashboard");

  return (
    <DashboardLayout role="admin" userName={session.name}>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Scan Parcel</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload a parcel image to automatically identify the recipient using OCR and AI matching
        </p>
      </div>
      <ScanInterface />
    </DashboardLayout>
  );
}
