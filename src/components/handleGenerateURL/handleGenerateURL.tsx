// components/handleGenerateURL/handleGenerateURL.tsx
import { useState } from "react";
import CryptoJS from "crypto-js";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Copy, Share2, Link } from "lucide-react";

export default function HandleGenerateURL() {
  const [generatedUrl, setGeneratedUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleGenerateURL = () => {
    setLoading(true);
    
    try {
      // Get all necessary session data for the dashboard
      const sessionData = {
        userId: sessionStorage.getItem("userId"),
        userName: sessionStorage.getItem("userName"),
        userRole: sessionStorage.getItem("userRole"),
        filters: JSON.parse(sessionStorage.getItem("dashboardFilters") || "{}"),
        timestamp: Date.now(),
        // Add any other session data needed for the dashboard
      };
      
      // Use a more secure key (in production, this should be an environment variable)
      const secretKey = "ADEUNIS_SECURE_KEY_2023";
      
      // Encrypt the session data
      const token = CryptoJS.AES.encrypt(JSON.stringify(sessionData), secretKey).toString();
      
      // Generate the URL with the encrypted token
      const url = `https://inspirece.com/webdyn/#/public/publicDashboard?token=${encodeURIComponent(token)}`;
      
      setGeneratedUrl(url);
      toast.success("Dedicated dashboard URL generated successfully!");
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
      toast.info("Sharing not supported on this browser. URL copied to clipboard instead.");
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <Card className="shadow-lg">
        <CardHeader className="bg-[rgb(5,134,142)] text-white rounded-t-lg">
          <CardTitle className="text-2xl">Generate Public Dashboard URL</CardTitle>
          <CardDescription className="text-gray-100">
            Create a shareable link to your dashboard with your current settings
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6 space-y-6">
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-2">What does this do?</h3>
            <p className="text-gray-600 dark:text-gray-300">
              This feature creates a dedicated URL that contains your user information and dashboard preferences.
              Anyone with this link can view your dashboard without needing to log in.
            </p>
          </div>
          
          {generatedUrl && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Your Dedicated Dashboard URL:
              </label>
              <div className="flex items-center">
                <Input 
                  value={generatedUrl} 
                  readOnly 
                  className="flex-1 pr-10 font-mono text-sm"
                />
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={copyToClipboard} 
                  className="ml-2"
                >
                  <Copy size={18} />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex justify-between bg-gray-50 dark:bg-gray-800 p-6 rounded-b-lg">
          <Button 
            onClick={handleGenerateURL} 
            disabled={loading}
            className="bg-[rgb(5,134,142)] hover:bg-[rgb(73,169,169)]"
          >
            {loading ? "Generating..." : "Generate URL"}
          </Button>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={copyToClipboard}
              disabled={!generatedUrl}
            >
              <Copy size={16} className="mr-2" />
              Copy URL
            </Button>
            
            <Button 
              variant="outline" 
              onClick={shareUrl}
              disabled={!generatedUrl}
            >
              <Share2 size={16} className="mr-2" />
              Share
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
