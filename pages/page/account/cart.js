import { useEffect } from "react";
import { useRouter } from "next/router";

export default function LegacyCartRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/cart");
  }, [router]);
  return null;
}
