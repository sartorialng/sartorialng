import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
	metadataBase: new URL("https://www.sartorial.ng"),
	title: "Sartorial – Closed for the holidays",
	description:
		"Sartorial is closed from 23rd December and will resume operations in 2027. Thank you for your continued support.",
};

/** Its own root layout, so none of the store's header, footer or popups show. */
export default function ClosedLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body className="antialiased">{children}</body>
		</html>
	);
}
