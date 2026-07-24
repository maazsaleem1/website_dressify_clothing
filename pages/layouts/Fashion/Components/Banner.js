import React, { Fragment, useEffect, useState } from "react";
import Slider from "react-slick";
import MasterBanner from "./MasterBanner";
import {
  fetchSliders,
  resolveSliderLink,
} from "../../../../helpers/firebase/sliderService";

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

const Banner = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await fetchSliders();
      if (!mounted) return;

      const fromFirebase = (result.data || [])
        .filter((s) => s.backgroundImageUrl)
        .map((s) => ({
          backgroundImage: s.backgroundImageUrl,
          title: s.subheading || "welcome to Dressify",
          desc: s.heading || "new collection",
          link: resolveSliderLink(s),
          btn: s.ctaText || "Shop Now",
        }));

      await Promise.all(
        fromFirebase.map((s) => preloadImage(s.backgroundImage))
      );

      if (!mounted) return;

      if (fromFirebase.length) {
        setSlides(fromFirebase);
      } else {
        setSlides([
          {
            backgroundImage: "/assets/images/home-banner/1.jpg",
            title: "welcome to Dressify",
            desc: "new collection",
            link: "/shop/left_sidebar",
            btn: "Shop Now",
          },
        ]);
        await preloadImage("/assets/images/home-banner/1.jpg");
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading || !slides.length) {
    return (
      <section className="p-0">
        <div
          className="home text-center"
          style={{
            height: "75vh",
            background: "#1a1a1a",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ color: "#999", letterSpacing: "0.2em" }}>
            DRESSIFY
          </span>
        </div>
      </section>
    );
  }

  return (
    <Fragment>
      <section className="p-0">
        <Slider className="slide-1 home-slider">
          {slides.map((data, i) => (
            <MasterBanner
              key={`${data.backgroundImage}-${i}`}
              backgroundImage={data.backgroundImage}
              desc={data.desc}
              title={data.title}
              link={data.link}
              btn={data.btn}
            />
          ))}
        </Slider>
      </section>
    </Fragment>
  );
};

export default Banner;
