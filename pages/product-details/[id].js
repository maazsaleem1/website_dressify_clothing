import { useEffect } from "react";
import { useRouter } from "next/router";

/** Legacy Multikart PDP URL */
export default function LegacyPdpRedirect() {
  const router = useRouter();
  const { id } = router.query;
  useEffect(() => {
    if (!id) return;
    router.replace(`/product/${id}`);
  }, [id, router]);
  return null;
}
