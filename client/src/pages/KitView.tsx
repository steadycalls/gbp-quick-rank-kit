import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { APP_LOGO, APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Download, Loader2 } from "lucide-react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

export default function KitView() {
  const { id } = useParams<{ id: string }>();
  const purchaseId = parseInt(id || "0");
  const { user, isAuthenticated } = useAuth();

  const { data, isLoading, error } = trpc.kit.getKit.useQuery(
    { purchaseId },
    { enabled: isAuthenticated && !!purchaseId }
  );

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data?.kit) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Kit Not Found</CardTitle>
            <CardDescription>
              This kit doesn't exist or you don't have permission to view it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button className="w-full">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { purchase, kit } = data;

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
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {purchase.businessName}
            </h1>
            <p className="text-gray-600">{purchase.businessAddress}</p>
          </div>

          <Tabs defaultValue="audit" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="audit">GBP Audit</TabsTrigger>
              <TabsTrigger value="website">Website</TabsTrigger>
              <TabsTrigger value="guide">Implementation Guide</TabsTrigger>
              <TabsTrigger value="downloads">Downloads</TabsTrigger>
            </TabsList>

            <TabsContent value="audit" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Completeness Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="text-5xl font-bold text-blue-600">
                      {kit.completenessScore}
                    </div>
                    <div className="text-gray-600">
                      <div className="font-semibold">out of 100</div>
                      <div className="text-sm">Current profile optimization</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Category Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{kit.categoryRecommendations}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Optimized Business Description</CardTitle>
                  <CardDescription>
                    Copy this description to your Google Business Profile
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="whitespace-pre-wrap">{kit.optimizedDescription}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      navigator.clipboard.writeText(kit.optimizedDescription || "");
                      toast.success("Copied to clipboard!");
                    }}
                  >
                    Copy Description
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Photo & Video Strategy</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{kit.photoStrategy}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Review Generation & Response Plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{kit.reviewStrategy}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Q&A Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{kit.qaRecommendations}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="website" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Your SEO-Optimized Website</CardTitle>
                  <CardDescription>
                    This website is ready to deploy. Download the HTML file and follow the implementation guide.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Preview:</h3>
                      <div className="border rounded-lg p-4 bg-white max-h-96 overflow-auto">
                        <div dangerouslySetInnerHTML={{ __html: kit.websiteHtml || "" }} />
                      </div>
                    </div>
                    <Button
                      onClick={() =>
                        downloadFile(
                          kit.websiteHtml || "",
                          `${purchase.businessName.replace(/\s+/g, "-").toLowerCase()}-website.html`,
                          "text/html"
                        )
                      }
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Website HTML
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Schema Markup</CardTitle>
                  <CardDescription>
                    This JSON-LD schema is already embedded in your website HTML
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-auto max-h-96">
                    <pre className="text-sm">{kit.schemaMarkup}</pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="guide" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Step-by-Step Implementation Guide</CardTitle>
                  <CardDescription>
                    Follow these instructions to optimize your Google Business Profile and deploy your website
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap">{kit.implementationGuide}</div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="downloads" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Download Your Complete Kit</CardTitle>
                  <CardDescription>
                    Get all your files in one place
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() =>
                        downloadFile(
                          kit.websiteHtml || "",
                          `${purchase.businessName.replace(/\s+/g, "-").toLowerCase()}-website.html`,
                          "text/html"
                        )
                      }
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Website HTML
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() =>
                        downloadFile(
                          kit.implementationGuide || "",
                          `${purchase.businessName.replace(/\s+/g, "-").toLowerCase()}-implementation-guide.md`,
                          "text/markdown"
                        )
                      }
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Implementation Guide (Markdown)
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => {
                        const fullReport = `# GBP Quick-Rank Kit - ${purchase.businessName}

## Business Information
- Name: ${purchase.businessName}
- Address: ${purchase.businessAddress}
${purchase.businessPhone ? `- Phone: ${purchase.businessPhone}` : ""}
${purchase.businessWebsite ? `- Website: ${purchase.businessWebsite}` : ""}

## Completeness Score
${kit.completenessScore}/100

## Category Recommendations
${kit.categoryRecommendations}

## Optimized Business Description
${kit.optimizedDescription}

## Photo & Video Strategy
${kit.photoStrategy}

## Review Generation & Response Plan
${kit.reviewStrategy}

## Q&A Recommendations
${kit.qaRecommendations}
`;
                        downloadFile(
                          fullReport,
                          `${purchase.businessName.replace(/\s+/g, "-").toLowerCase()}-gbp-audit.md`,
                          "text/markdown"
                        );
                      }}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Complete GBP Audit Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

