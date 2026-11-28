import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { client, db } from "@/lib/mongodb";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: ["https://gearloop-client-liart.vercel.app"],
  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  user: {
    additionalFields: {
      role: {
        type: ["customer", "owner", "admin"],
        required: false,
        defaultValue: "customer",
        input: true,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requestedRole = user.role;

          // At signup a user can only become customer or owner, never admin
          if (
            requestedRole !== undefined &&
            requestedRole !== "customer" &&
            requestedRole !== "owner"
          ) {
            throw new APIError("BAD_REQUEST", {
              message: "Invalid signup role.",
            });
          }

          return {
            data: {
              ...user,
              role: requestedRole ?? "customer",
            },
          };
        },
      },

      update: {
        before: async (data) => {
          // Roles are changed only by an admin through the Express server
          if ("role" in data) {
            throw new APIError("BAD_REQUEST", {
              message: "You cannot change your role directly.",
            });
          }

          return { data };
        },
      },
    },
  },

  database: mongodbAdapter(db, {
    client,
  }),
});