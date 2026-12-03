import { useEffect } from "react";
import { useRouter } from "next/router";

/** Legacy Multikart URL — send visitors (and Google) to home. */
export default function LegacyContactRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);
  return null;
}
