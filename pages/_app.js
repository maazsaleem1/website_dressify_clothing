import React from "react";
import Head from "next/head";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CartContextProvider from "../helpers/cart/CartContext";
import SiteLayout from "../components/dressify/SiteLayout";
import BrandJsonLd from "../components/dressify/BrandJsonLd";
import "../styles/dressify.css";

export default function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Dressify Mens Clothing</title>
        <meta
          name="description"
          content="Dressify Mens Clothing — contemporary men's fashion in Pakistan. Men's pants, tees, and streetwear with Cash on Delivery and EasyPaisa. Not women's ethnic wear."
        />
        <meta
          name="keywords"
          content="Dressify Mens Clothing, Dressify, men's clothing Pakistan, menswear, men's pants, men's t-shirts, streetwear Pakistan"
        />
        <meta property="og:site_name" content="Dressify Mens Clothing" />
        <meta property="og:title" content="Dressify Mens Clothing" />
        <meta property="og:type" content="website" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
      </Head>
      <BrandJsonLd />
      <CartContextProvider>
        <SiteLayout>
          <Component {...pageProps} />
        </SiteLayout>
        <ToastContainer
          position="bottom-center"
          autoClose={2200}
          hideProgressBar
          newestOnTop
          theme="dark"
        />
      </CartContextProvider>
    </>
  );
}
