import { withAuth } from "next-auth/middleware";

// The middleware does not read authOptions, so the custom sign-in page has to
// be passed here too — otherwise unauthenticated users land on NextAuth's
// built-in unstyled page instead of /login. Routes not listed here are still
// protected by the (app) layout's server-side session check.
export default withAuth({ pages: { signIn: "/login" } });

export const config = {
  matcher: ["/dashboard/:path*", "/workouts/:path*", "/profile/:path*"],
};
