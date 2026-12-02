import React from "react";
import Head from "next/head";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CartContextProvider from "../helpers/cart/CartContext";
import SiteLayout from "../components/dressify/SiteLayout";
import "../styles/dressify.css";

export default function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Dressify - Clothing Store</title>
        <link rel="icon" href="/assets/images/favicon/1.png" />
      </Head>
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
