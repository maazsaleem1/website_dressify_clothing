import React, { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { Container, Row, Col, Media } from "reactstrap";
import { fetchCategories } from "../../../../helpers/firebase/inventoryService";

const isWomenCategory = (name = "") =>
  /women|woman|ladies|girls/i.test(String(name));

const formatCategoryName = (name = "") =>
  String(name)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

/** Fixed men’s visuals for the two collection tiles below the hero */
const MEN_LAYOUT = [
  {
    img: "/assets/images/sub-banner1.jpg",
    fallbackAbout: "T-Shirts",
    offer: "10% off",
  },
  {
    img: "/assets/images/sub-banner2.jpg",
    fallbackAbout: "Trousers",
    offer: "shop now",
  },
];

const preloadImage = (url) =>
  new Promise((resolve) => {
    if (!url) {
      resolve();
      return;
    }
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });

const MasterCollectionBanner = ({ img, about, offer, link, classes }) => {
  return (
    <Col md="6">
      <Link href={link}>
        <div className={`collection-banner ${classes}`}>
          <Media src={img} className="img-fluid" alt={about || ""} />
          <div className="contain-banner">
            <div>
              <h4>{offer}</h4>
              <h2>{about}</h2>
            </div>
          </div>
        </div>
      </Link>
    </Col>
  );
};

const CollectionBanner = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await fetchCategories();
      if (!mounted) return;

      const cats = (result.data || [])
        .filter((c) => c.name && !isWomenCategory(c.name))
        .filter((c) => {
          const pid = c.parentCategoryId;
          return pid === null || pid === undefined || pid === "" || pid === "null";
        })
        .slice(0, 2);

      const bannerCats =
        cats.length > 0
          ? cats
          : (result.data || [])
              .filter((c) => c.name && !isWomenCategory(c.name))
              .slice(0, 2);

      // Always use men’s t-shirt / trousers photos (not admin women images)
      let next = MEN_LAYOUT.map((layout, i) => {
        const cat = bannerCats[i];
        return {
          img: layout.img,
          about: cat
            ? formatCategoryName(cat.name)
            : layout.fallbackAbout,
          offer: layout.offer,
          link: cat
            ? `/shop/left_sidebar?category=${cat.id}`
            : "/shop/left_sidebar",
          class: "p-right text-center",
        };
      });

      await Promise.all(next.map((b) => preloadImage(b.img)));
      if (!mounted) return;
      setBanners(next);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading || !banners.length) {
    return (
      <section className="pb-0 section-t-space">
        <Container>
          <Row className="partition2">
            <Col md="6">
              <div
                style={{
                  minHeight: 220,
                  background: "#222",
                  borderRadius: 2,
                }}
              />
            </Col>
            <Col md="6">
              <div
                style={{
                  minHeight: 220,
                  background: "#2a2a2a",
                  borderRadius: 2,
                }}
              />
            </Col>
          </Row>
        </Container>
      </section>
    );
  }

  return (
    <Fragment>
      <section className="pb-0 section-t-space">
        <Container>
          <Row className="partition2">
            {banners.map((data, i) => (
              <MasterCollectionBanner
                key={`${data.img}-${i}`}
                img={data.img}
                about={data.about}
                link={data.link}
                offer={data.offer}
                classes={data.class}
              />
            ))}
          </Row>
        </Container>
      </section>
    </Fragment>
  );
};

export default CollectionBanner;
