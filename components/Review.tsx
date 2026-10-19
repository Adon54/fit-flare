import { useEffect, useRef, useState } from 'react';

import { useUserStore } from '../lib/user';

import { useReviewStore } from '../lib/review';

import '../styles/review.css';

export const RatingView = ({ PID, rate }) => {
  const rated = useReviewStore((state) => state.rated);
  const justRated = useReviewStore((state) => state.justRated);

  const { stars, setRated, hasJustRated } = useReviewStore.getState();

  console.log('hello from rating 🤗');

  console.log(rate, PID);
  useEffect(() => {
    async function fetchRating() {
      setRated(null);

      const reviewRes = await fetch('/api/review-stats', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: [PID] }),
      });
      const reviewData = await reviewRes.json();

      const hasRating = reviewData[0]?.rating;

      hasRating &&
        setRated({
          rating: reviewData[0].rating,
          total: reviewData[0].totalReviews,
        });

      hasJustRated(false);
    }

    !rate && fetchRating();
  }, [justRated]);

  return (
    (rated || rate) && (
      <div className="review-view">
        <div
          className="stars-view"
          style={{
            width: `calc(${rate?.rating.toFixed(2) || rated.rating.toFixed(2)} / 5 * 100%)`,
          }}
        >
          {stars.map((_, i) => (
            <i className="fa-solid fa-star" key={`f-${i}`}></i>
          ))}
        </div>

        <div className="stars-view" style={{ position: 'absolute' }}>
          {stars.map((_, i) => (
            <i className="fa-regular fa-star" key={`e-${i}`}></i>
          ))}
        </div>

        <span className="review-rating">
          {rate?.rating.toFixed(2) || rated.rating.toFixed(2)}
        </span>
        <span className="review-count">({rate?.total || rated.total})</span>
      </div>
    )
  );
};

let uiColors = [
  'yellowgreen',
  'green',
  'crimson',
  'violet',
  'blueviolet',
  'chocolate',
  'darkgray',
  'darkkhaki',
  'blue',
  'red',
];

let recycle = [];

export const UL = ({ name }: { name }) => {
  const i = Math.floor(Math.random() * uiColors.length);
  const color = uiColors.splice(i, 1)[0];

  recycle.push(color);

  if (!uiColors.length) {
    uiColors = recycle;
    recycle = [];
  }

  return (
    <span className="user-avatar" style={{ background: color }}>
      {name?.charAt(0).toUpperCase()}
    </span>
  );
};

export const RC = ({ text }: { text: string }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="review-comment">
      <p className={expanded ? '' : 'review-comment-collapsed'}>{text}</p>

      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="review-toggle"
      >
        {expanded ? 'See less' : 'See more'}
      </button>
    </div>
  );
};

export default function Review({
  PID,
  shouldScroll,
}: {
  PID: string;
  shouldScroll: boolean;
}) {
  const [showReview, setShowReview] = useState(false);
  const reviewRef = useRef<HTMLDivElement>(null);
  const [inspect, setInspect] = useState(true);

  const [rating, setRating] = useState(null);
  const [defaultCom, setDefaultCom] = useState('');
  const commentRef = useRef(null);

  const [upload, setUpload] = useState(true);
  const [edit, setEdit] = useState(false);
  const [action, updateAction] = useState('Upload');

  const stars = useReviewStore((state) => state.stars);
  const { hasJustRated, selectRate } = useReviewStore.getState();

  // Review upload function
  const rateHandler = (rateStar: number) => {
    setRating(rateStar);
    selectRate(rateStar);
  };

  // REview edit & upload function
  const reviewHandler = async () => {
    if (!upload) {
      return;
    }
    console.log('i am review handler, called ----');

    if (!edit) {
      setEdit(true);
      updateAction('Upload');
      return;
    }

    setUpload(false);
    setEdit(false);
    updateAction('Uploading...');

    const { username, photoUrl } = useUserStore.getState().user;

    const res = await fetch(`/api/auth/review?id=${PID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rating,
        comment: commentRef.current.value,
        name: username,
        photo: photoUrl,
      }),
    });

    setUpload(true);
    updateAction('Edit');

    if (res.ok) {
      hasJustRated(true);
      console.log('signalled ;)');
    }
  };

  useEffect(() => {
    // Getting users product review options
    async function fetchReview() {
      const res = await fetch(`/api/auth/review-stats?id=${PID}`);
      const reviewStat = await res.json();
      console.log(reviewStat);

      setInspect(false);

      if (!reviewStat.purchased) {
        return;
      }

      setShowReview(true);

      if (!reviewStat.reviewed) {
        setEdit(true);
        selectRate(0);
        return;
      }

      const { rating, comment } = reviewStat;
      console.log(rating, comment);

      rateHandler(rating);
      setDefaultCom(comment);
      updateAction('Edit');
    }

    inspect && fetchReview();

    console.log(shouldScroll, reviewRef.current);
    shouldScroll &&
      reviewRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  }, [showReview]);

  return (
    showReview && (
      <div className="review-box" ref={reviewRef}>
        <h3 className="review-heading">Review this product</h3>
        <div className="rating-stars">
          <h4 className="rating-heading">Rating: </h4>
          {stars.map((type, i) => (
            <i
              key={`star-${i}`}
              className={`fa-${type} fa-star`}
              onClick={() => edit && rateHandler(i + 1)}
            ></i>
          ))}
          {/*  */}
        </div>
        <div className="comment-container">
          <h4 className="comment-heading">Comment:</h4>
          <textarea
            className="comment-box"
            name="comment"
            defaultValue={defaultCom}
            ref={commentRef}
            disabled={!edit}
          />
        </div>

        <button className="review-up-btn" onClick={reviewHandler}>
          {!upload && <i className="fa-solid fa-spinner fa-spin"></i>}
          {` ${action}`}
        </button>
        {/* <p>Lorem ipsum dolor sit, amet consectetur adipisicing elit. Libero fugit totam dolorem fugiat necessitatibus consequuntur assumenda alias. Tempore cum nam aspernatur dolores, voluptatem voluptatum vitae quo eum provident delectus nemo</p> */}
      </div>
    )
  );
}
