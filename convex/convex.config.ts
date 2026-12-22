import { defineApp } from "convex/server";
import { v } from "convex/values";
import rateLimiter from "@convex-dev/rate-limiter/convex.config.js";

const app = defineApp({
  env: {
    // Passphrase for the moderation page. Until the owner sets it, moderation is closed to everyone.
    ADMIN_KEY: v.optional(v.string()),
  },
});
app.use(rateLimiter);

export default app;
