'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import { Product } from '../types/product';
import Review, { RatingView } from './Review';
import ProductReviews from './ProductReviews';

import { useCartStore } from '../lib/cart';
import { useUserStore } from '../lib/user';
import { useReviewStore } from '../lib/review';

import '../styles/product.css';
import { useErrorStore } from '../lib/error';

export default function ProductDetails({ PID }: { PID: string }) {
  // Product and variant status
  const [product, setProduct] = useState<Product | null>(null);
  const [VID, setVID] = useState<string | null>(null);

  const [size, setSize] = useState<string | null>(null);
  const [img, setImg] = useState<string>(null);
  const [quantity, setQuantity] = useState<number>(1);

  const [isOpen, setIsOpen] = useState(false);

  // Add-to-cart zustand handler
  const addItem = useCartStore((state) => state.addItem);

  // Real-time favourites status
  const isFav = useUserStore((state) => state.isFav);
  const modFav = useUserStore((state) => state.modFav);
  const { user, detectFav, updateFav } = useUserStore.getState();

  // Product rating stats
  const rated = useReviewStore((state) => state.rated);

  const showReviews = useReviewStore((state) => state.showReviews);
  const { updateSR } = useReviewStore.getState();

  const showError = useErrorStore.getState().showError;

  // Error
  const [error, setError] = useState<boolean>(false);
  // const [alert, setAlert] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const section = searchParams.get('section');

  // add-to-cart function
  const addHandler = () => {
    if (!VID || !size) {
      // setAlert('Please select a variant and size');
      showError('Please select a variant and size');
      return;
    }
    addItem({
      vId: VID,
      title: product.title,
      singlePrice: product.variants.nodes[0].price.amount,
      totalPrice: product.variants.nodes[0].price.amount * quantity,
      size: size,
      image: img,
      quantity,
      checked: false,
    });
  };

  // Adding & removing product on favourites
  const upFavHandler = (productId: string) => {
    if (!modFav) {
      // setAlert('Wait for a while');
      setTimeout(() => {
        // setAlert(null);
      }, 3000);
      return;
    }
    if (!user) {
      // setAlert('Please login to add to favourites');
      setTimeout(() => {
        // setAlert(null);
      }, 3000);
      return;
    }
    updateFav(productId, isFav);
  };

  useEffect(() => {
    // Getting products details
    async function fetchProduct() {
      const res = await fetch(`/api/product?id=gid://shopify/Product/${PID}`);
      const item = await res.json();
      console.log('this is product', item);

      item.id = PID;

      setProduct(item);
      setImg(item.featuredImage.url);
    }

    if (product) {
      detectFav(PID);
    } else {
      fetchProduct()
        .then(() => detectFav(PID))
        .catch((err) => {
          console.log(err);
          setError(true);
        });
    }
  }, [PID, modFav]);

  return (
    <>
      {error && <p className="product-error">Product not found</p>}
      {product && (
        <section className="product">
          <div className="views">
            {!isOpen ? (
              <img
                src={img}
                className="main-image"
                onClick={() => setIsOpen(true)}
              />
            ) : (
              <div className="image-lightbox">
                <button
                  className="close-button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close image"
                >
                  ×
                </button>

                <div className="lightbox-image">
                  <img
                    className="view-image"
                    src={img}
                    alt="Product image"
                    sizes="100vw"
                  />
                </div>
              </div>
            )}

            <div className="sub-images">
              {product.variants.nodes.map((v, i) => (
                <img
                  key={i}
                  src={v.image.url}
                  onClick={() => {
                    setVID(v.id);
                    setImg(v.image.url);
                  }}
                  className={`${v.id === VID ? 'selected-img' : ''}`}
                />
              ))}
            </div>
          </div>

          <div className="details">
            <h1 className="title">{product.title}</h1>
            <p className="price">
              $ <span>{product.variants.nodes[0].price.amount}</span>
            </p>

            <div className="size">
              {product.variants.nodes[0].selectedOptions[0].value
                .split('/')
                .map((s) => (
                  <span
                    key={s}
                    className={s === size ? 'selected-size' : ''}
                    onClick={() => setSize(s)}
                  >
                    {s.toUpperCase()}
                  </span>
                ))}
            </div>

            <div className="quantity">
              <span id="dec" onClick={() => setQuantity((cur) => cur - 1 || 1)}>
                -
              </span>
              <span id="amount">{quantity}</span>
              <span id="inc" onClick={() => setQuantity((cur) => cur + 1)}>
                +
              </span>
            </div>

            <button className="add-to-cart" onClick={addHandler}>
              Add to Cart
            </button>

            <div className="review-fav">
              <RatingView PID={PID} rate={undefined} />

              {!!rated && (
                <span className="all-r-btn" onClick={() => updateSR(true)}>
                  Show Reviews...
                </span>
              )}

              <i
                className={`${isFav ? 'fa-solid fav-fill' : 'fa-regular'} fa-heart add-to-fav`}
                onClick={() => upFavHandler(product.id)}
              ></i>
            </div>

            {/* {alert && <span className="alert-msg">{alert}</span>} */}
          </div>

          <div className="product-description">
            <h3 className="heading-description">Description</h3>
            <br />
            <div
              className="description-content"
              dangerouslySetInnerHTML={{
                __html: product.descriptionHtml,
              }}
            />
          </div>

          {showReviews && <ProductReviews PID={PID} />}

          {<Review PID={PID} shouldScroll={section === 'my-review'} />}
        </section>
      )}
    </>
  );
}
