import { invokeLLM } from "../_core/llm";

export interface BusinessInfo {
  businessName: string;
  businessAddress: string;
  businessPhone?: string;
  businessWebsite?: string;
}

export interface GBPAudit {
  completenessScore: number;
  categoryRecommendations: string;
  optimizedDescription: string;
  photoStrategy: string;
  reviewStrategy: string;
  qaRecommendations: string;
}

export interface WebsiteContent {
  websiteHtml: string;
  websiteContent: string;
  schemaMarkup: string;
}

export interface ImplementationGuide {
  implementationGuide: string;
}

export interface GeneratedKitData {
  audit: GBPAudit;
  website: WebsiteContent;
  guide: ImplementationGuide;
}

/**
 * Generate a complete GBP Quick-Rank Kit using AI
 */
export async function generateKit(businessInfo: BusinessInfo): Promise<GeneratedKitData> {
  // Step 1: Generate GBP Audit
  const audit = await generateGBPAudit(businessInfo);
  
  // Step 2: Generate Website Content
  const website = await generateWebsiteContent(businessInfo, audit);
  
  // Step 3: Generate Implementation Guide
  const guide = await generateImplementationGuide(businessInfo, audit, website);
  
  return {
    audit,
    website,
    guide,
  };
}

async function generateGBPAudit(businessInfo: BusinessInfo): Promise<GBPAudit> {
  const prompt = `You are an expert local SEO consultant specializing in Google Business Profile optimization.

Analyze this business and create a comprehensive GBP optimization audit:

Business Name: ${businessInfo.businessName}
Address: ${businessInfo.businessAddress}
${businessInfo.businessPhone ? `Phone: ${businessInfo.businessPhone}` : ''}
${businessInfo.businessWebsite ? `Website: ${businessInfo.businessWebsite}` : ''}

Provide a detailed audit with the following sections:

1. COMPLETENESS SCORE (0-100): Estimate how complete their current GBP likely is based on typical businesses in this category.

2. CATEGORY RECOMMENDATIONS: Suggest the best primary and 2-3 secondary categories for maximum visibility.

3. OPTIMIZED BUSINESS DESCRIPTION: Write a compelling 750-character business description that:
   - Includes relevant local keywords naturally
   - Highlights unique value propositions
   - Includes a clear call-to-action
   - Follows Google's guidelines

4. PHOTO & VIDEO STRATEGY: Provide a detailed checklist of photos they should upload, including:
   - Specific types (team, location, before/after, products/services)
   - Recommended quantities
   - Best practices for each type
   - Posting frequency recommendations

5. REVIEW GENERATION & RESPONSE PLAN: Create a simple strategy including:
   - How to ask for reviews (with example scripts)
   - Response templates for positive reviews
   - Response templates for negative reviews
   - Review generation frequency goals

6. Q&A OPTIMIZATION: List 10 frequently asked questions relevant to this business type that they should proactively add and answer.

Format your response as JSON with these exact keys: completenessScore, categoryRecommendations, optimizedDescription, photoStrategy, reviewStrategy, qaRecommendations`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: "You are an expert local SEO consultant. Provide detailed, actionable recommendations." },
      { role: "user", content: prompt }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "gbp_audit",
        strict: true,
        schema: {
          type: "object",
          properties: {
            completenessScore: { type: "number", description: "Score from 0-100" },
            categoryRecommendations: { type: "string", description: "Recommended categories" },
            optimizedDescription: { type: "string", description: "SEO-optimized business description" },
            photoStrategy: { type: "string", description: "Photo and video strategy" },
            reviewStrategy: { type: "string", description: "Review generation and response plan" },
            qaRecommendations: { type: "string", description: "Q&A recommendations" },
          },
          required: ["completenessScore", "categoryRecommendations", "optimizedDescription", "photoStrategy", "reviewStrategy", "qaRecommendations"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0].message.content;
  if (!content || typeof content !== 'string') throw new Error("No response from AI");
  
  return JSON.parse(content);
}

async function generateWebsiteContent(businessInfo: BusinessInfo, audit: GBPAudit): Promise<WebsiteContent> {
  const prompt = `You are an expert web developer and SEO specialist.

Create a complete, single-page website for this business:

Business Name: ${businessInfo.businessName}
Address: ${businessInfo.businessAddress}
${businessInfo.businessPhone ? `Phone: ${businessInfo.businessPhone}` : ''}
${businessInfo.businessWebsite ? `Website: ${businessInfo.businessWebsite}` : ''}

Business Description: ${audit.optimizedDescription}

Generate:

1. WEBSITE_HTML: Complete, production-ready HTML page including:
   - Modern, mobile-first, responsive design
   - Clean CSS (embedded in <style> tag)
   - Professional color scheme and typography
   - Hero section with compelling headline
   - Services/features section
   - About section
   - Contact section with business info
   - Call-to-action buttons
   - The schema markup (from SCHEMA_MARKUP below) embedded in the <head>
   - No external dependencies (all CSS inline)

2. WEBSITE_CONTENT: Just the text content extracted from the HTML (for easy editing)

3. SCHEMA_MARKUP: Valid JSON-LD LocalBusiness schema including:
   - Business name, address, phone
   - Business type/category
   - Opening hours (assume typical hours for this business type)
   - Service area
   - All relevant LocalBusiness properties

Format as JSON with keys: websiteHtml, websiteContent, schemaMarkup`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: "You are an expert web developer and SEO specialist. Create professional, production-ready code." },
      { role: "user", content: prompt }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "website_content",
        strict: true,
        schema: {
          type: "object",
          properties: {
            websiteHtml: { type: "string", description: "Complete HTML page" },
            websiteContent: { type: "string", description: "Text content only" },
            schemaMarkup: { type: "string", description: "JSON-LD schema markup" },
          },
          required: ["websiteHtml", "websiteContent", "schemaMarkup"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0].message.content;
  if (!content || typeof content !== 'string') throw new Error("No response from AI");
  
  return JSON.parse(content);
}

async function generateImplementationGuide(
  businessInfo: BusinessInfo,
  audit: GBPAudit,
  website: WebsiteContent
): Promise<ImplementationGuide> {
  const prompt = `You are an expert local SEO consultant creating a step-by-step implementation guide.

Create a comprehensive, easy-to-follow implementation guide for this business:

Business: ${businessInfo.businessName}

The guide should include:

1. GOOGLE BUSINESS PROFILE OPTIMIZATION
   - Step-by-step instructions for each audit recommendation
   - How to update categories
   - How to add the optimized description
   - Photo upload instructions
   - Review generation setup
   - Q&A setup

2. WEBSITE DEPLOYMENT
   - How to save the HTML file
   - How to deploy on Netlify (step-by-step with screenshots description)
   - How to deploy on GitHub Pages (alternative option)
   - How to connect a custom domain (optional)

3. LINKING GBP TO WEBSITE
   - How to add the website URL to Google Business Profile
   - How to verify the website
   - Best practices for consistency

4. ONGOING MAINTENANCE
   - Weekly tasks
   - Monthly tasks
   - What to monitor

Make it beginner-friendly with clear, numbered steps. Include tips and warnings where appropriate.

Format as JSON with key: implementationGuide (markdown formatted string)`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: "You are an expert consultant creating clear, actionable guides for non-technical users." },
      { role: "user", content: prompt }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "implementation_guide",
        strict: true,
        schema: {
          type: "object",
          properties: {
            implementationGuide: { type: "string", description: "Complete implementation guide in markdown" },
          },
          required: ["implementationGuide"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0].message.content;
  if (!content || typeof content !== 'string') throw new Error("No response from AI");
  
  return JSON.parse(content);
}

