import React, { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteStatusCardPage } from "@/components/dashboard/SiteStatusCardPage";
import { PlantMapCardPage } from "@/components/maps/PlantMapCard";
import { QuickInsightsTable } from "../user/QuickInsightsTable";
import CryptoJS from "crypto-js";

export const Route = createFileRoute("/public/publicDashboard")({
  component: PublicDashboard,
});

export default function PublicDashboard() {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<any>([]);
  const [publicSession, setPublicSession] = useState<any>(null);

  useEffect(() => {
    console.log("🔍 Starting token decryption process...");

    const hash = window.location.hash || "";
    const query = hash.split("?")[1] || "";
    const params = new URLSearchParams(query);
    const token = params.get("token");

    if (!token) {
      console.warn("⚠️ No token found in URL. Using existing session or fallback.");
      const fallback = sessionStorage.getItem("session");
      if (fallback) {
        setPublicSession(JSON.parse(fallback));
      } else {
        setPublicSession({
          userId: 1,
          accesstoken: "FAKE_ACCESS_TOKEN",
          emailId: "demo@adeunis.com",
          companyId: 1,
          customerId: 2,
        });
      }
      return;
    }

    try {
      const secretKey = "ADEUNIS_SECURE_KEY_2023";
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(token), secretKey);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);

      if (!decrypted) {
        console.error("❌ Token decryption failed or empty!");
        return;
      }

      const data = JSON.parse(decrypted);
      console.log("✅ Decrypted token data:", data);

      // 🔹 Store everything in sessionStorage for app-wide use
      sessionStorage.setItem("session", JSON.stringify(data));
      if (data.userId) sessionStorage.setItem("userId", String(data.userId));
      if (data.companyId) sessionStorage.setItem("companyId", String(data.companyId));
      if (data.customerId) sessionStorage.setItem("customerId", String(data.customerId));
      if (data.emailId) sessionStorage.setItem("emailId", data.emailId);
      if (data.accesstoken) sessionStorage.setItem("jwtToken", data.accesstoken);
      if (data.userName) sessionStorage.setItem("userName", data.userName);
      if (data.roleName) sessionStorage.setItem("roleName", data.roleName);
      if (data.subscriptionId)
        sessionStorage.setItem("subscriptionId", String(data.subscriptionId));
      if (data.filters)
        sessionStorage.setItem("dashboardFilters", JSON.stringify(data.filters));

      // 🔹 Also keep siteId for other modules
      if (data.siteId) localStorage.setItem("selectedSiteId", String(data.siteId));

      setPublicSession(data);
    } catch (err) {
      console.error("💥 Failed to decrypt token:", err);
    }
  }, []);

  useEffect(() => {
    if (publicSession?.siteId) {
      setSelectedId([{ siteId: publicSession.siteId }]);
    }
  }, [publicSession]);

  if (!publicSession) {
    return (
      <div className="flex justify-center items-center h-screen text-lg text-gray-600">
        Loading public dashboard...
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 text-gray-900 dark:text-gray-100">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="w-full h-full">
          <div className="h-full bg-white dark:bg-gray-900 rounded-xl shadow p-4">
            <SiteStatusCardPage
              selectStatus={selectedStatus}
              onSelectStatusChange={setSelectedStatus}
              selectedId={selectedId}
            />
          </div>
        </div>

        <div className="w-full h-full">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-1 h-full min-h-[300px]">
            <PlantMapCardPage selectedStatus={selectedStatus} />
          </div>
        </div>
      </div>

      <div className="w-full bg-white dark:bg-gray-900 rounded-xl shadow p-4 overflow-auto">
        <QuickInsightsTable
          selectedStatus={selectedStatus}
          setSelectedId={setSelectedId}
        />
      </div>
    </div>
  );
}
