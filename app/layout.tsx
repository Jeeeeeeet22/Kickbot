import "./global.css"
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Kickbot",
    description: "This is the place to go for all your Football Questions!",
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
        <body>{children}</body>
        </html>
    );
}
