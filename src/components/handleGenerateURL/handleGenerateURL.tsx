import { useState } from "react";
import CryptoJS from "crypto-js";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Copy, Share2 } from "lucide-react";

export default function HandleGenerateURL() {
  const [generatedUrl, setGeneratedUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleGenerateURL = () => {
    setLoading(true);

    try {
      // 🔹 Get current session & local values
      const sessionRaw = sessionStorage.getItem("session");
      const session = sessionRaw ? JSON.parse(sessionRaw) : null;

      const rootUserId = sessionStorage.getItem("userId");
      const rootCompanyId = sessionStorage.getItem("companyId");
      const rootCustomerId = sessionStorage.getItem("customerId");
      const rootEmail = sessionStorage.getItem("emailId");
      const rootAccess = sessionStorage.getItem("jwtToken");
      const rootRoleId = sessionStorage.getItem("roleId");
      const rootUserName = sessionStorage.getItem("userName");
      const rootSubscriptionId = sessionStorage.getItem("subscriptionId");
      const filters = sessionStorage.getItem("dashboardFilters");

      // Validate session
      if (!session && !rootUserId) {
        toast.error("Session not found — please log in again.");
        setLoading(false);
        return;
      }

      // Get siteId from localStorage
      const siteId = localStorage.getItem("selectedSiteId");

      // 🔹 Build a compact but complete payload for the public dashboard
      const sessionData = {
        userId: Number(session?.userId || rootUserId) || null,
        siteId: Number(siteId) || null,
        accesstoken: session?.accesstoken || rootAccess || null,
        customerId: session?.customerId || rootCustomerId || null,
        companyId: session?.companyId || rootCompanyId || null,
        emailId: session?.emailId || rootEmail || null,
        userName: session?.userName || rootUserName || null,
        roleName: session?.roleName || `Role-${rootRoleId}` || null,
        subscriptionId: session?.subscriptionId || rootSubscriptionId || null,
        filters: filters ? JSON.parse(filters) : {},
        timestamp: Date.now(),
      };

      console.log("🧩 Session data to encrypt:", sessionData);

      const secretKey = "ADEUNIS_SECURE_KEY_2023";
      const token = CryptoJS.AES.encrypt(
        JSON.stringify(sessionData),
        secretKey
      ).toString();

      const url = `https://inspirece.com/adeuniseira/#/public/publicDashboard?token=${encodeURIComponent(
        token
      )}`;

      setGeneratedUrl(url);
      toast.success("Public dashboard URL generated successfully!");
    } catch (error) {
      console.error("Error generating URL:", error);
      toast.error("Failed to generate URL. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedUrl) {
      toast.error("Please generate a URL first");
      return;
    }
    navigator.clipboard.writeText(generatedUrl);
    toast.success("URL copied to clipboard!");
  };

  const shareUrl = async () => {
    if (!generatedUrl) {
      toast.error("Please generate a URL first");
      return;
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Adeunis Dashboard",
          text: "Check out this dashboard",
          url: generatedUrl,
        });
        toast.success("URL shared successfully!");
      } catch (error) {
        console.error("Error sharing:", error);
        toast.error("Failed to share URL");
      }
    } else {
      copyToClipboard();
      toast.info(
        "Sharing not supported on this browser. URL copied to clipboard instead."
      );
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <Card className="shadow-lg">
        <CardHeader className="bg-[#2d5475] dark:bg-[#1d293d]
 text-white rounded-t-lg">
          <CardTitle className="text-2xl">
            Generate Public Dashboard URL
          </CardTitle>
          <p className="text-sm opacity-90">
            Create a shareable link to your dashboard with your current settings.
          </p>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-2">What does this do?</h3>
            <p className="text-gray-600 dark:text-gray-300">
              This feature creates a dedicated URL that stores your session
              information securely. Anyone with this link can view your
              dashboard without needing to log in.
            </p>
          </div>

          {generatedUrl && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-900 mb-2">
                Your Dedicated Dashboard URL:
              </label>
              <div className="flex items-center">
                <Input
                  value={generatedUrl}
                  readOnly
                  className="flex-1 pr-10 font-mono text-sm text-gray-700 dark:text-gray-900"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={copyToClipboard}
                  className="ml-2 text-gray-700 dark:text-gray-900"
                >
                  <Copy size={18} />
                </Button>
              </div>
            </div>
          )}
        </CardContent>

        <div className="flex flex-col sm:flex-row gap-2 p-4">
          <Button
            onClick={handleGenerateURL}
            disabled={loading}
            className="bg-[#2d5475] dark:bg-[#1d293d] dark:text-white w-full sm:w-auto"
          >
            {loading ? "Generating..." : "Generate URL"}
          </Button>

          <Button
            variant="outline"
            onClick={copyToClipboard}
            disabled={!generatedUrl}
                        className="bg-[#2d5475] dark:bg-[#1d293d] text-white dark:text-white w-full sm:w-auto"

          >
            <Copy size={16} className="mr-2" />
            Copy URL
          </Button>

          <Button variant="outline" onClick={shareUrl} disabled={!generatedUrl}             className="bg-[#2d5475] dark:bg-[#1d293d] text-white dark:text-white w-full sm:w-auto"
>
            <Share2 size={16} className="mr-2" />
            
            Share
          </Button>
        </div>
      </Card>
    </div>
  );
}
