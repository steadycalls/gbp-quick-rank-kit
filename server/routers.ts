import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  kit: router({
    // Create a new purchase and generate the kit
    createPurchase: protectedProcedure
      .input(z.object({
        businessName: z.string().min(1),
        businessAddress: z.string().min(1),
        businessPhone: z.string().optional(),
        businessWebsite: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createPurchase } = await import("./db");
        
        // Create purchase record
        const purchaseId = await createPurchase({
          userId: ctx.user.id,
          businessName: input.businessName,
          businessAddress: input.businessAddress,
          businessPhone: input.businessPhone,
          businessWebsite: input.businessWebsite,
          status: "pending",
          amount: 4900, // $49.00 in cents
        });
        
        return { purchaseId };
      }),
    
    // Generate the kit for a purchase
    generateKit: protectedProcedure
      .input(z.object({
        purchaseId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getPurchaseById, updatePurchaseStatus, createGeneratedKit } = await import("./db");
        const { generateKit } = await import("./services/kitGenerator");
        
        // Verify purchase belongs to user
        const purchase = await getPurchaseById(input.purchaseId);
        if (!purchase || purchase.userId !== ctx.user.id) {
          throw new Error("Purchase not found");
        }
        
        if (purchase.status !== "pending") {
          throw new Error("Purchase already processed");
        }
        
        // Update status to processing
        await updatePurchaseStatus(input.purchaseId, "processing");
        
        try {
          // Generate the kit using AI
          const kitData = await generateKit({
            businessName: purchase.businessName,
            businessAddress: purchase.businessAddress,
            businessPhone: purchase.businessPhone || undefined,
            businessWebsite: purchase.businessWebsite || undefined,
          });
          
          // Save generated kit
          const kitId = await createGeneratedKit({
            purchaseId: input.purchaseId,
            userId: ctx.user.id,
            completenessScore: kitData.audit.completenessScore,
            categoryRecommendations: kitData.audit.categoryRecommendations,
            optimizedDescription: kitData.audit.optimizedDescription,
            photoStrategy: kitData.audit.photoStrategy,
            reviewStrategy: kitData.audit.reviewStrategy,
            qaRecommendations: kitData.audit.qaRecommendations,
            websiteHtml: kitData.website.websiteHtml,
            websiteContent: kitData.website.websiteContent,
            schemaMarkup: kitData.website.schemaMarkup,
            implementationGuide: kitData.guide.implementationGuide,
          });
          
          // Update purchase status to completed
          await updatePurchaseStatus(input.purchaseId, "completed");
          
          return { kitId, success: true };
        } catch (error) {
          // Update purchase status to failed
          await updatePurchaseStatus(input.purchaseId, "failed");
          throw error;
        }
      }),
    
    // Get user's purchases
    myPurchases: protectedProcedure.query(async ({ ctx }) => {
      const { getUserPurchases } = await import("./db");
      return getUserPurchases(ctx.user.id);
    }),
    
    // Get a specific kit
    getKit: protectedProcedure
      .input(z.object({
        purchaseId: z.number(),
      }))
      .query(async ({ ctx, input }) => {
        const { getPurchaseById, getKitByPurchaseId } = await import("./db");
        
        // Verify purchase belongs to user
        const purchase = await getPurchaseById(input.purchaseId);
        if (!purchase || purchase.userId !== ctx.user.id) {
          throw new Error("Purchase not found");
        }
        
        const kit = await getKitByPurchaseId(input.purchaseId);
        return { purchase, kit };
      }),
  }),
});

export type AppRouter = typeof appRouter;
