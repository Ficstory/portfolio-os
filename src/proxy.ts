import { NextRequest, NextResponse } from "next/server";
import { selectedProjects } from "./components/pm-improved/content";
import { pmHomePath } from "./components/pm-improved/paths";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/PM/print-fnda/" || pathname === "/pm-improved/print-fnda/") {
    const destination = request.nextUrl.clone();
    destination.pathname = "/PM/print/";
    return NextResponse.redirect(destination, 308);
  }

  if (pathname === "/" || pathname === "/archive/" || pathname === "/PM/archive/") {
    const destination = new URL(request.url);
    destination.pathname = pmHomePath;
    return NextResponse.redirect(destination, 308);
  }

  if (pathname === "/PM" || pathname.startsWith("/PM/")) {
    const slug = pathname === "/PM" || pathname === "/PM/"
      ? ""
      : pathname.slice(4).replace(/\/$/, "");
    // Validate before filesystem lookup: Windows can otherwise serve an SSG
    // file for a differently cased slug even with dynamicParams disabled.
    const isKnownProject = selectedProjects.some((project) => project.slug === slug);
    if (pathname.includes("//") || (slug !== "" && slug !== "print" && !isKnownProject)) {
      return new NextResponse("Not Found", { status: 404 });
    }
    const destination = request.nextUrl.clone();
    destination.pathname = slug ? `/pm-improved/${slug}/` : "/pm-improved/";
    return NextResponse.rewrite(destination);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/archive/", "/PM/:path*", "/pm-improved/print-fnda/:path*"],
};
