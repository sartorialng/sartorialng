import Image from "next/image";
import flier from "@/assets/images/holiday-closure.webp";

// Rendered per request so it is never cached: a stored copy would keep
// showing the flier after the store reopens.
export const dynamic = "force-dynamic";

/**
 * Shown as the home page during the holiday closure. Visitors never see this
 * URL: the proxy rewrites "/" to it (src/lib/holiday-closure.ts).
 */
export default function HolidayClosurePage() {
	return (
		<main className="flex min-h-svh items-center justify-center bg-linear-to-b from-[#df232c] to-[#bd0d1c]">
			<Image
				src={flier}
				alt="Sartorial. We will be closed from 23rd December and will resume operations in 2027. Thank you for your continued support. Wishing you a wonderful holiday season."
				priority
				sizes="min(100vw, 100svh)"
				className="h-auto w-[min(100vw,100svh)] sm:w-[min(92vw,92svh)] sm:rounded-2xl sm:shadow-2xl"
			/>
		</main>
	);
}
