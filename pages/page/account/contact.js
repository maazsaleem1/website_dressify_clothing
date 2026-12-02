import { useEffect } from "react";
import { useRouter } from "next/router";

export default function LegacyContactRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/contact");
  }, [router]);
  return null;
}
