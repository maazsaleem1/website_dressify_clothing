import React from "react";
import Banner from "./layouts/Fashion/Components/Banner";
import CollectionBanner from "./layouts/Fashion/Components/Collection-Banner";
import TopCollection from "../components/common/Collections/Collection3";
import Parallax from "./layouts/Fashion/Components/Parallax";
import SpecialProducts from "../components/common/Collections/TabCollection1";
import ServiceLayout from "../components/common/Service/service1";
import HeaderOne from "../components/headers/header-one";
import { Product4 } from "../services/script";
import Helmet from "react-helmet";
import MasterFooter from "../components/footers/common/MasterFooter";

const Fashion = () => {
  return (
    <>
      <Helmet>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="icon"
          type="image/x-icon"
          href={"/assets/images/favicon/1.png"}
        />
        <title>Dressify - Clothing Store</title>
      </Helmet>
      <HeaderOne logoName={"logo.png"} topClass="top-header" />
      <Banner />
      <CollectionBanner />
      <TopCollection
        noTitle="null"
        backImage={false}
        type="fashion"
        title="top collection"
        subtitle="special offer"
        productSlider={Product4}
        designClass="section-b-space ratio_asos"
        noSlider={false}
        cartClass="cart-info cart-wrap"
      />
      <Parallax />
      <SpecialProducts
        type="fashion"
        backImage={false}
        productSlider={Product4}
        line={true}
        title="title1 section-t-space"
        inner="title-inner1"
        designClass="section-b-space ratio_asos"
        noSlider={true}
        cartClass="cart-info cart-wrap"
      />
      <ServiceLayout sectionClass="border-section small-section" />
      <MasterFooter
        footerClass={`footer-light`}
        footerLayOut={"light-layout upper-footer"}
        footerSection={"small-section border-section border-top-0"}
        belowSection={"section-b-space light-layout"}
        newLatter={true}
        logoName={"logo.png"}
      />
    </>
  );
};

export default Fashion;
