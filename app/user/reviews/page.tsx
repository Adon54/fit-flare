'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { formatDate } from '../orders/page';

import '../../../styles/reviewed.css';
import Loader from '../../../components/Loader';

export default function ReviewsPage() {
  const [myReviews, setMyReviews] = useState([]);
  const [deleting, setDeleting] = useState([]);

  const deleteReview = async (productId, idx) => {
    const ds = deleting.map((st, i) => (i === idx ? true : st));
    setDeleting(ds);

    const res = await fetch(`/api/auth/review?id=${productId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ delete: true }),
    });

    const newDs = deleting.map(() => false);
    setDeleting(newDs);

    if (res.status !== 200) {
      return;
    }

    const newReviews = myReviews.filter((review) => review.pId !== productId);
    setMyReviews(newReviews);
  };

  useEffect(() => {
    async function getMyreviews() {
      const res = await fetch('/api/auth/my-reviews');
      const reviews = await res.json();

      setMyReviews(reviews);

      console.log(reviews);

      const deleteState = reviews.map(() => false);
      setDeleting(deleteState);
    }

    getMyreviews();
  }, []);

  return (
    <div className="reviewed-ones">
      {myReviews.length ? (
        myReviews?.map((review, i) => (
          <div className="own-review" key={`mr-${i}`}>
            <img className="product-image" src={review.coverImg} alt="" />
            <h4 className="review-title">{review.title}</h4>
            <div className="given-rating">
              {Array.from({ length: 5 }, (_, idx) => (
                <i
                  key={`r-${idx}`}
                  className={`fa-${idx < review.rating ? 'solid' : 'regular'} fa-star`}
                ></i>
              ))}
            </div>
            <p className="given-comment">{review.comment}</p>
            <div className="actions">
              <Link
                className="update-btn send"
                href={`/shop/${review.collection}/${review.pId}?section=my-review`}
              >
                Edit
              </Link>
              <button
                className="update-btn delete"
                onClick={() => !deleting[i] && deleteReview(review.pId, i)}
              >
                {deleting[i] ? (
                  <i className="fa-solid fa-spinner fa-spin"></i>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
            <span className="reviewed-on">{formatDate(review.createdAt)}</span>
          </div>
        ))
      ) : (
        <Loader />
      )}
    </div>
  );
}
