import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";

export const fetchSliders = async () => {
  try {
    const snapshot = await getDocs(collection(db, "sliders"));
    let list = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        backgroundImageUrl: data.imageUrl || data.backgroundImageUrl || "",
        heading: data.heading || "",
        subheading: data.subheading || "",
        ctaText: data.ctaText || "Shop Now",
        ctaLink:
          data.ctaLink &&
          String(data.ctaLink).trim() !== "" &&
          data.ctaLink !== "---"
            ? data.ctaLink
            : "/shop/left_sidebar",
        status: data.status,
        displayOrder:
          data.order !== undefined ? data.order : data.displayOrder,
        productIds: data.productIds || [],
        productId: data.productId || null,
        categoryId: data.categoryId || null,
        brandId: data.brandId || null,
        createdAt: data.createdAt,
      };
    });

    list = list.filter(
      (slider) =>
        slider.status === true ||
        slider.status === "active" ||
        (slider.status === undefined && slider.backgroundImageUrl)
    );

    list.sort((a, b) => {
      const orderA =
        a.displayOrder !== undefined ? a.displayOrder : Infinity;
      const orderB =
        b.displayOrder !== undefined ? b.displayOrder : Infinity;
      if (orderA !== Infinity && orderB !== Infinity) return orderA - orderB;
      if (orderA !== Infinity) return -1;
      if (orderB !== Infinity) return 1;
      return 0;
    });

    return { success: true, data: list };
  } catch (error) {
    console.error("Error fetching sliders:", error);
    return { success: false, error: error.message, data: [] };
  }
};

export const resolveSliderLink = (slider) => {
  if (!slider) return "/shop/left_sidebar";
  if (slider.productIds?.length) {
    return `/shop/left_sidebar?ids=${slider.productIds.join(",")}`;
  }
  if (slider.productId) {
    return `/product-details/${slider.productId}`;
  }
  if (slider.categoryId) {
    return `/shop/left_sidebar?category=${slider.categoryId}`;
  }
  if (slider.brandId) {
    return `/shop/left_sidebar?brand=${slider.brandId}`;
  }
  if (slider.ctaLink) {
    // convert Dressify /products links to Multikart shop routes
    if (slider.ctaLink.startsWith("/products")) {
      return slider.ctaLink.replace("/products", "/shop/left_sidebar");
    }
    return slider.ctaLink;
  }
  return "/shop/left_sidebar";
};
