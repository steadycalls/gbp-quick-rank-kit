import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: purchases, isLoading } = trpc.kit.myPurchases.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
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
              Please sign in to view your kits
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case "processing":
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case "failed":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Ready";
      case "processing":
        return "Generating...";
      case "failed":
        return "Failed";
      default:
        return "Pending";
    }
  };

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
            <span className="text-sm text-gray-600">Hi, {user?.name}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">My Kits</h1>
              <p className="text-gray-600">View and download your GBP optimization kits</p>
            </div>
            <Link href="/purchase">
              <Button>Get Another Kit</Button>
            </Link>
          </div>

          {!purchases || purchases.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="max-w-md mx-auto">
                  <h3 className="text-xl font-semibold mb-2">No kits yet</h3>
                  <p className="text-gray-600 mb-6">
                    Get started by purchasing your first GBP Quick-Rank Kit
                  </p>
                  <Link href="/purchase">
                    <Button>Get Your First Kit for $49</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {purchases.map((purchase) => (
                <Card key={purchase.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-1">
                          {purchase.businessName}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {purchase.businessAddress}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        {getStatusIcon(purchase.status)}
                        <span className="text-sm font-medium">
                          {getStatusText(purchase.status)}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        <div>Created: {format(new Date(purchase.createdAt), "MMM d, yyyy 'at' h:mm a")}</div>
                        {purchase.businessPhone && (
                          <div className="mt-1">Phone: {purchase.businessPhone}</div>
                        )}
                        {purchase.businessWebsite && (
                          <div className="mt-1">
                            Website:{" "}
                            <a
                              href={purchase.businessWebsite}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              {purchase.businessWebsite}
                            </a>
                          </div>
                        )}
                      </div>
                      {purchase.status === "completed" && (
                        <Button
                          onClick={() => setLocation(`/kit/${purchase.id}`)}
                        >
                          View Kit
                        </Button>
                      )}
                      {purchase.status === "failed" && (
                        <Button variant="outline">
                          Retry
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

