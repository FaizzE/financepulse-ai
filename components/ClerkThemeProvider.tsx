"use client";
import { ClerkProvider } from "@clerk/nextjs";
export default function ClerkThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#205c45",
          colorBackground: "#ffffff",
          colorInputBackground: "#fafbf8",
          colorInputText: "#192620",
          colorText: "#192620",
          colorTextSecondary: "#68736a",
          borderRadius: ".75rem",
          fontFamily: "var(--font-geist-sans), sans-serif",
        },
        elements: {
          card: {
            boxShadow: "0 12px 40px -20px rgba(25,38,32,.18)",
            border: "1px solid #dce2d8",
          },
          formButtonPrimary: {
            backgroundColor: "#205c45",
            "&:hover": { backgroundColor: "#164632" },
          },
          formFieldInput: { border: "1px solid #dce2d8" },
          socialButtonsBlockButton: { border: "1px solid #dce2d8" },
          footer: { background: "#f6f7f3" },
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
