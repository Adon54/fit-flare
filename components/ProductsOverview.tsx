'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { RatingView } from './Review';

import '../styles/collection.css';

export default function ProductsOverview({ list }: { list: string }) {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    async function fetchProducts() {
      const response = await fetch(`/api/collection?title=${list}`);
      const data = await response.json();

      data.forEach((p) => (p.node.id = p.node.id.split('/').pop()));
      console.log('got this data:', data);
      setProducts(data);

      const reviewRes = await fetch('/api/review-stats', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: data.map((p) => p.node.id) }),
      });
      const reviewData = await reviewRes.json();

      setReviews(reviewData);
    }

    fetchProducts().catch((err) => {
      console.log(err);
      setError(true);
    });
  }, [list]);

  const pathname = usePathname();

  return (
    <>
      {error && <p className="overview-error">Collection not found</p>}
      {products.length && (
        <section className="products">
          <h3 className="heading-tertiary">{`Explore our ${list}`}</h3>
          <div className={`product-container contain-${products.length}`}>
            {products?.map((p, i) => (
              <Link
                className="product-box"
                key={p.node.id}
                href={`${pathname}/${p.node.id}`}
              >
                <img
                  className="product-img"
                  src={`${p.node.featuredImage.url}`}
                />
                <h4 className="product-title">{`${p.node.title}`}</h4>
                <div className="product-insights">
                  {!!reviews[i]?.rating && (
                    <RatingView
                      rate={{
                        rating: reviews[i].rating,
                        total: reviews[i].totalReviews,
                      }}
                      PID
                    />
                  )}
                  <p className="product-price">
                    ${`${p.node.variants.nodes[0].price.amount}`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
