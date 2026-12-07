import type { ReactNode } from "react";
import "@livekit/components-styles";

export const metadata = {
  title: "Telugu Tutor",
  description: "Learn Telugu from Hindi through video practice",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hi">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, 'Noto Sans Telugu', 'Noto Sans Devanagari', sans-serif",
          background: "#0f172a",
          color: "#e2e8f0",
          minHeight: "100vh",
        }}
      >
        {children}
      </body>
    </html>
  );
}
