import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getAllListings, getListingById, createListing, updateListing, deleteListing, createContactSubmission, getContactSubmissions } from "./db";
import { notifyOwner } from "./_core/notification";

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

  listings: router({
    list: publicProcedure.query(() => getAllListings()),
    get: publicProcedure.input(z.object({ id: z.number() })).query(({ input }) => getListingById(input.id)),
    create: protectedProcedure
      .input(z.object({
        address: z.string(),
        city: z.string(),
        province: z.string(),
        postalCode: z.string(),
        price: z.number(),
        bedrooms: z.number(),
        bathrooms: z.number(),
        squareFeet: z.number(),
        description: z.string().optional(),
        availability: z.enum(["available", "taken"]).default("available"),
        images: z.string().optional(),
      }))
      .mutation(({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return createListing(input);
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        address: z.string().optional(),
        city: z.string().optional(),
        province: z.string().optional(),
        postalCode: z.string().optional(),
        price: z.number().optional(),
        bedrooms: z.number().optional(),
        bathrooms: z.number().optional(),
        squareFeet: z.number().optional(),
        description: z.string().optional(),
        availability: z.enum(["available", "taken"]).optional(),
        images: z.string().optional(),
      }))
      .mutation(({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        const { id, ...data } = input;
        return updateListing(id, data);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return deleteListing(input.id);
      }),
  }),
  contact: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email(),
        message: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        await createContactSubmission(input);
        const notifyResult = await notifyOwner({
          title: "New Contact Form Submission",
          content: `Name: ${input.name}\nEmail: ${input.email}\nMessage: ${input.message}`,
        });
        if (!notifyResult) {
          console.warn("Failed to notify owner of contact submission");
        }
        return { success: true };
      }),
    listSubmissions: protectedProcedure.query(({ ctx }) => {
      if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
      return getContactSubmissions();
    }),
  }),
});

export type AppRouter = typeof appRouter;
