import { useEffect } from "react";
import { useRouter } from "next/router";

/** Legacy Multikart URL */
export default function LegacyShopRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace({ pathname: "/shop", query: router.query });
  }, [router]);
  return null;
}
