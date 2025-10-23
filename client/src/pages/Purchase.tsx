import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Purchase() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessWebsite, setBusinessWebsite] = useState("");

  const createPurchaseMutation = trpc.kit.createPurchase.useMutation({
    onSuccess: async (data) => {
      toast.success("Purchase created! Generating your kit...");
      // Automatically trigger kit generation
      try {
        await generateKitMutation.mutateAsync({ purchaseId: data.purchaseId });
      } catch (error) {
        toast.error("Failed to generate kit. Please try again from your dashboard.");
        setLocation("/dashboard");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create purchase");
    },
  });

  const generateKitMutation = trpc.kit.generateKit.useMutation({
    onSuccess: (data) => {
      toast.success("Your kit is ready!");
      setLocation(`/kit/${data.kitId}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to generate kit");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!businessName.trim() || !businessAddress.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    createPurchaseMutation.mutate({
      businessName: businessName.trim(),
      businessAddress: businessAddress.trim(),
      businessPhone: businessPhone.trim() || undefined,
      businessWebsite: businessWebsite.trim() || undefined,
    });
  };

  const isProcessing = createPurchaseMutation.isPending || generateKitMutation.isPending;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to purchase your GBP Quick-Rank Kit
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <a href={getLoginUrl()} className="block">
                <Button className="w-full">Sign In to Continue</Button>
              </a>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Back to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
              <span className="text-xl font-bold text-blue-600">{APP_TITLE}</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost">My Kits</Button>
            </Link>
            <span className="text-sm text-gray-600">Hi, {user?.name}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Get Your GBP Quick-Rank Kit
            </h1>
            <p className="text-lg text-gray-600">
              Enter your business information below and we'll generate your personalized optimization kit in minutes.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>
                Tell us about your business so we can create a customized kit for you.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="businessName">
                    Business Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="businessName"
                    placeholder="e.g., Smith Plumbing Services"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    disabled={isProcessing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessAddress">
                    Business Address <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="businessAddress"
                    placeholder="e.g., 123 Main St, Chicago, IL 60601"
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    required
                    disabled={isProcessing}
                  />
                  <p className="text-sm text-gray-500">
                    Include street, city, state, and ZIP code
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessPhone">Phone Number (Optional)</Label>
                  <Input
                    id="businessPhone"
                    type="tel"
                    placeholder="e.g., (555) 123-4567"
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(e.target.value)}
                    disabled={isProcessing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessWebsite">Current Website (Optional)</Label>
                  <Input
                    id="businessWebsite"
                    type="url"
                    placeholder="e.g., https://www.yourwebsite.com"
                    value={businessWebsite}
                    onChange={(e) => setBusinessWebsite(e.target.value)}
                    disabled={isProcessing}
                  />
                  <p className="text-sm text-gray-500">
                    If you don't have one, we'll create one for you!
                  </p>
                </div>

                <div className="border-t pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">$49.00</div>
                      <div className="text-sm text-gray-500">One-time payment</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500 line-through">$500+ value</div>
                      <div className="text-sm font-semibold text-green-600">Save over $450</div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {createPurchaseMutation.isPending
                          ? "Processing..."
                          : "Generating Your Kit..."}
                      </>
                    ) : (
                      "Generate My Kit for $49"
                    )}
                  </Button>

                  <p className="text-xs text-gray-500 text-center mt-4">
                    By clicking "Generate My Kit", you agree to our terms of service and privacy policy.
                    30-day money-back guarantee.
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              Questions? Need help? <a href="mailto:support@example.com" className="text-blue-600 hover:underline">Contact us</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

