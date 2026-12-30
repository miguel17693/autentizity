import { draftMode } from "next/headers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PreviewToggle from "@/components/ui/PreviewToggle";
import FondoSwitch from "@/components/ui/FondoSwitch";
import CookieBanner from "@/components/analytics/CookieBanner";
import { FONDO_INLINE_SCRIPT } from "@/lib/fondo";
import { CONSENT_INLINE_SCRIPT } from "@/lib/consent";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isEnabled } = await draftMode();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: FONDO_INLINE_SCRIPT }} />
      <script dangerouslySetInnerHTML={{ __html: CONSENT_INLINE_SCRIPT }} />
      <FondoSwitch />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <PreviewToggle enabled={isEnabled} />
      <CookieBanner />
    </>
  );
}
