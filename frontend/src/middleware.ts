import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  // Protect all dashboard and admin routes, but exclude static assets and authentication APIs
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
