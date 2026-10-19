import { useEffect, useState } from 'react';

import { useReviewStore } from '../lib/review';

import { UL, RC } from './Review';
import { formatDate } from '../app/user/orders/page';
import Loader from './Loader';

export default function ProductReviews({ PID }: { PID: string }) {
  const { stars } = useReviewStore.getState();
  const { updateSR } = useReviewStore.getState();

  const [cursor, setCursor] = useState(null);

  const [rate, setRate] = useState(0);
  const [reviews, setReviews] = useState([]);

  const [lastReview, setLastReview] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadReviews = async () => {
    setLoading(true);

    const res = await fetch(`/api/reviews?id=${PID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rate, cursor }),
    });
    const data = await res.json();
    setCursor(data.nextCursor);

    setLoading(false);
    // console.log(data, rate, cursor);

    return data.reviews;
  };

  const loadMore = async () => {
    const moreRevs = await loadReviews();
    const mergedRevs = reviews.concat(moreRevs);
    console.log(moreRevs, mergedRevs);

    setReviews(mergedRevs);
    setLastReview(moreRevs.length < 10);
  };

  useEffect(() => {
    loadReviews().then((revs) => {
      setReviews(revs);
      setLastReview(revs?.length < 10);
    });
  }, [rate]);

  const filterHandler = (r) => {
    if (loading) {
      return;
    }
    setRate(r);
    setCursor(null);
  };

  return (
    <>
      <div className="pr-overlay" onClick={() => updateSR(false)}></div>
      <div className="product-reviews">
        <h3 className="pr-heading">Reviews</h3>
        <button className="box-close" onClick={() => updateSR(false)}>
          ✕
        </button>

        <div className="reviews-stars">
          <span className="star-rate" onClick={() => filterHandler(0)}>
            ALL
          </span>

          {stars.map((_, i) => (
            <span
              className="star-rate"
              onClick={() => filterHandler(5 - i)}
              key={`filter-${i + 1}`}
            >
              <i className="fa-solid fa-star"></i> {5 - i}
            </span>
          ))}
        </div>

        <div className="user-reviews">
          {reviews?.map((review, i) => (
            <div className="user-review" key={`UR-${i}`}>
              <div className="reviewer">
                {review.photo ? (
                  <img src={review.photo} alt="" className="user-image" />
                ) : (
                  <UL name={review.name} />
                )}
                <span className="user-name">{review.name}</span>
              </div>
              <span className="review-date">
                {formatDate(review.createdAt)}
              </span>
              <div className="user-rating">
                {stars.map((_, idx) => (
                  <i
                    key={`r-${idx}`}
                    className={`fa-${idx < review.rating ? 'solid' : 'regular'} fa-star`}
                  ></i>
                ))}
              </div>
              <RC text={review.comment} />
            </div>
          ))}

          {loading && <Loader />}

          {loading && <i className="fa-solid fa-spinner fa-spin"></i>}
          {!loading && !lastReview && (
            <span className="loader-btn" onClick={loadMore}>
              Show More
            </span>
          )}
        </div>
      </div>
    </>
  );
}
