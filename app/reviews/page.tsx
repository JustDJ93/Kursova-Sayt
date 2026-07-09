import { pageContent } from "../content";
import { getReviewImages } from "./cloudinary";
import SiteHeader from "../SiteHeader";

export const revalidate = 60;

export default async function ReviewsPage() {
  const reviewImages = await getReviewImages();

  return (
    <main className="page-shell reviews-page">
      <SiteHeader />

      <section className="reviews-layout" aria-labelledby="reviews-title">
        <h1 id="reviews-title">{pageContent.reviewsTitle}</h1>
        <div className="reviews-grid reviews-grid--page">
          {reviewImages.map((review) => (
            <figure className="review-card review-card--page" key={review.src}>
              <img
                src={review.src}
                alt={review.alt}
                className="review-image"
              />
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
