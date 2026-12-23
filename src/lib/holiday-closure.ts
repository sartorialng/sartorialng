import { NextResponse, type NextRequest } from "next/server";

/**
 * The end-of-year closure. While it is on, the home page shows the holiday
 * flier, every other page redirects to it, and the APIs are shut. Separate from
 * the pre-sale lock (store-lock.ts).
 *
 * HOLIDAY_CLOSURE (server-only): "on" closes the store and it stays closed,
 * with no reopening date, until the variable is removed.
 *
 * HOLIDAY_PREVIEW_SECRET lets the team into the real store and /studio meanwhile:
 * visit /?team=<secret> to get a cookie, or /?team=off to drop it.
 */
const CLOSURE_PATH = "/holiday-closure";
const TEAM_PARAM = "team";
const TEAM_COOKIE = "sartorial_holiday_team";

/**
 * Called by Paystack's servers, not visitors. It stays open so an order paid for
 * just as the store closed is still recorded.
 */
const PAYSTACK_WEBHOOK = "/api/paystack/webhook";

const CLOSED_MESSAGE =
	"We are closed for the holidays and will resume operations in January.";

/**
 * Runs first in the proxy. Returns a response when the closure decides what
 * happens to this request, or undefined to carry on as normal.
 */
export function handleHolidayClosure(
	req: NextRequest,
): NextResponse | undefined {
	const { pathname, searchParams } = req.nextUrl;

	if (process.env.HOLIDAY_CLOSURE !== "on") {
		if (pathname === CLOSURE_PATH) {
			return NextResponse.redirect(new URL("/", req.url));
		}
		return;
	}

	const isApi = pathname.startsWith("/api");
	const secret = process.env.HOLIDAY_PREVIEW_SECRET;
	const team = searchParams.get(TEAM_PARAM);
	if (team !== null && !isApi) {
		const url = req.nextUrl.clone();
		url.searchParams.delete(TEAM_PARAM);
		const res = NextResponse.redirect(url);
		if (secret && team === secret) {
			res.cookies.set(TEAM_COOKIE, secret, {
				httpOnly: true,
				sameSite: "lax",
				secure: process.env.NODE_ENV === "production",
				path: "/",
				maxAge: 60 * 60 * 24 * 60,
			});
		} else {
			res.cookies.delete(TEAM_COOKIE);
		}
		return res;
	}
	if (secret && req.cookies.get(TEAM_COOKIE)?.value === secret) return;

	if (isApi) {
		if (pathname === PAYSTACK_WEBHOOK) return;
		return NextResponse.json(
			{ error: CLOSED_MESSAGE, message: CLOSED_MESSAGE },
			// Not a 5xx: DigitalOcean swaps those for its own error page.
			{ status: 403 },
		);
	}

	// no-store keeps browsers and Cloudflare from holding on to either answer
	// after the store reopens.
	const headers = { "Cache-Control": "no-store" };
	if (pathname !== "/") {
		return NextResponse.redirect(new URL("/", req.url), { headers });
	}
	return NextResponse.rewrite(new URL(CLOSURE_PATH, req.url), { headers });
}
