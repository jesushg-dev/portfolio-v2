/**
 * YOU PROBABLY DON'T NEED TO EDIT THIS FILE, UNLESS:
 * 1. You want to modify request context (see Part 1).
 * 2. You want to create a new middleware or type of procedure (see Part 3).
 *
 * TL;DR - This is where all the tRPC server stuff is created and plugged in. The pieces you will
 * need to use are documented accordingly near the end.
 */
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { revalidateTag } from "next/cache";
import {
  PRIMARY_PORTFOLIO_TAG,
  publicPortfolioTag,
} from "@/lib/public-site/cache-tags";
import { publishesContent } from "@/lib/public-site/publishes-content";

import { db } from "@/server/db";
import { auth } from "@/lib/auth";
import { resolveTenant } from "@/lib/tenant/resolve";
import { ResumeTailorValidationError } from "@/features/resume-engine/lib/resume-tailor-validation-error";

/**
 * 1. CONTEXT
 *
 * This section defines the "contexts" that are available in the backend API.
 *
 * These allow you to access things when processing a request, like the database, the session, etc.
 *
 * This helper generates the "internals" for a tRPC context. The API handler and RSC clients each
 * wrap this and provides the required context.
 *
 * @see https://trpc.io/docs/server/context
 */
export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth.api.getSession({ headers: opts.headers });
  const tenant = await resolveTenant();

  return {
    db,
    session,
    user: session?.user ?? null,
    tenant,
    ...opts,
  };
};

/**
 * 2. INITIALIZATION
 *
 * This is where the tRPC API is initialized, connecting the context and transformer. We also parse
 * ZodErrors so that you get typesafety on the frontend if your procedure fails due to validation
 * errors on the backend.
 */
const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
        resumeTailorIssues:
          error.cause instanceof ResumeTailorValidationError
            ? error.cause.fieldIssues
            : null,
      },
    };
  },
});

/**
 * Create a server-side caller.
 *
 * @see https://trpc.io/docs/server/server-side-calls
 */
export const createCallerFactory = t.createCallerFactory;

/**
 * 3. ROUTER & PROCEDURE (THE IMPORTANT BIT)
 *
 * These are the pieces you use to build your tRPC API. You should import these a lot in the
 * "/src/server/api/routers" directory.
 */

/**
 * This is how you create new routers and sub-routers in your tRPC API.
 *
 * @see https://trpc.io/docs/router
 */
export const createTRPCRouter = t.router;

const timingMiddleware = t.middleware(async ({ next, path }) => {
  const start = Date.now();
  const isTest = process.env.NODE_ENV === "test";

  if (t._config.isDev && !isTest) {
    const waitMs = Math.floor(Math.random() * 400) + 100;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  const result = await next();

  if (!isTest) {
    const end = Date.now();
    console.log(`[TRPC] ${path} took ${end - start}ms to execute`);
  }

  return result;
});

/**
 * Public (unauthenticated) procedure
 *
 * This is the base piece you use to build new queries and mutations on your tRPC API. It does not
 * guarantee that a user querying is authorized, but you can still access user session data if they
 * are logged in.
 */
export const publicProcedure = t.procedure.use(timingMiddleware);

/**
 * Protected procedure
 *
 * Requires an authenticated session. Procedures using this middleware can rely on
 * `ctx.user` and `ctx.session` being non-null.
 */
export const protectedProcedure = t.procedure
  .use(timingMiddleware)
  .use(({ ctx, next }) => {
    const userId = ctx.user?.id;
    if (
      !ctx.session ||
      !ctx.user ||
      typeof userId !== "string" ||
      userId.length === 0
    ) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }
    return next({
      ctx: {
        ...ctx,
        session: ctx.session,
        user: ctx.user,
      },
    });
  })
  .use(async ({ ctx, next, type, path }) => {
    const result = await next();
    if (result.ok && type === "mutation" && publishesContent(path)) {
      revalidateTag(publicPortfolioTag(ctx.user.id), { expire: 0 });
      if (path.startsWith("appLanguagesAdmin.")) {
        revalidateTag(PRIMARY_PORTFOLIO_TAG, { expire: 0 });
      }
    }
    return result;
  });

/**
 * Tenant-scoped procedure
 *
 * Available when a tenant is resolvable from the request (apex → primary owner,
 * or subdomain → corresponding profile). Procedures using this middleware can
 * rely on `ctx.tenant` being non-null.
 */
export const tenantProcedure = t.procedure
  .use(timingMiddleware)
  .use(({ ctx, next }) => {
    if (!ctx.tenant) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Tenant could not be resolved from the request host",
      });
    }
    return next({
      ctx: {
        ...ctx,
        tenant: ctx.tenant,
      },
    });
  });
