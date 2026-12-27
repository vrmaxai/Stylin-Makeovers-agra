/* =====================================================================
   ROOT LAYOUT — STYLIN MAKEOVERS (Maruti Estate, Shahganj, Agra, UP)
   Bridal & Party Makeup · Haircut · Balayage · Facials · Nails & Spa
   ===================================================================== */

export const metadata = {
  title: "STYLIN MAKEOVERS | AI Review Generator",
  description:
    "Share your experience with STYLIN MAKEOVERS at Maruti Estate, Badla Ki Sarai, Shahganj, Agra, Uttar Pradesh 282010 — bridal & wedding prep, party makeup, eyelashes, haircuts, hairstyling, balayage, braids, facials, clean-ups, waxing, body polishing, eyebrow threading, acrylic nails, manicure, pedicure, spa and massage.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#fdf6f7",
        }}
      >
        {children}
      </body>
    </html>
  );
}
