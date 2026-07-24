import { useEffect, useState } from "react";
import Link from "next/link";
import { Col, Container, Row } from "reactstrap";

const getImageBrightness = (src) =>
  new Promise((resolve) => {
    if (!src || typeof window === "undefined") {
      resolve(128);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const size = 40;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(128);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        let total = 0;
        let count = 0;
        // sample center (heading area)
        for (let y = 10; y < 30; y++) {
          for (let x = 10; x < 30; x++) {
            const i = (y * size + x) * 4;
            total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            count++;
          }
        }
        resolve(count ? total / count : 128);
      } catch (e) {
        resolve(80); // assume darker → white text
      }
    };
    img.onerror = () => resolve(80);
    img.src = src;
  });

const MasterBanner = ({
  img,
  backgroundImage,
  title,
  desc,
  link,
  classes,
  btn,
  btnClass,
}) => {
  const [textColor, setTextColor] = useState("#111111");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!backgroundImage) {
        setTextColor("#111111");
        return;
      }
      const brightness = await getImageBrightness(backgroundImage);
      if (cancelled) return;
      setTextColor(brightness < 140 ? "#ffffff" : "#111111");
    })();
    return () => {
      cancelled = true;
    };
  }, [backgroundImage]);

  const style = backgroundImage
    ? {
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
      }
    : undefined;

  const homeClass = backgroundImage
    ? `home ${classes ? classes : "text-center"}`
    : `home ${img || ""} ${classes ? classes : "text-center"}`;

  const textShadow =
    textColor === "#ffffff"
      ? "0 2px 10px rgba(0,0,0,0.55)"
      : "0 1px 3px rgba(255,255,255,0.7)";

  const headingStyle = { color: textColor, textShadow };

  return (
    <div>
      <div className={homeClass} style={style}>
        <Container>
          <Row>
            <Col>
              <div className="slider-contain">
                <div>
                  {title ? <h4 style={headingStyle}>{title}</h4> : null}
                  {desc ? <h1 style={headingStyle}>{desc}</h1> : null}
                  <Link
                    href={link || "/shop/left_sidebar"}
                    className={`btn ${btnClass ? btnClass : "btn-solid"}`}
                  >
                    {btn ? btn : "Shop Now"}
                  </Link>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default MasterBanner;
