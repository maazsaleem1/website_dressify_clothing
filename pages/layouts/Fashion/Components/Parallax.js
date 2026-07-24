import React, { Fragment } from "react";
import MasterParallaxBanner from "./MasterParallaxBanner";

const Parallax = () => {
  return (
    <Fragment>
      {/* Text lives in the banner image; avoid double overlay */}
      <MasterParallaxBanner
        bg="parallax-banner1"
        parallaxClass="text-center p-left"
        title=""
        subTitle1=""
        subTitle2=""
      />
    </Fragment>
  );
};

export default Parallax;
