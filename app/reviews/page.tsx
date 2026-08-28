import type { Metadata } from "next";
import Image from "next/image";
import { pageContent } from "../content";
import { getReviewImages } from "./cloudinary";
import SiteHeader from "../SiteHeader";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Отзиви | Учебна помощ за студенти",
  description:
    "Отзиви от студенти за съдействие при курсови работи, дипломни работи, изпити, реферати, есета, презентации и казуси.",
  openGraph: {
    title: "Отзиви | Учебна помощ за студенти",
    description:
      "Вижте реални отзиви за учебна помощ и съдействие по студентски задания.",
    locale: "bg_BG",
    type: "website",
  },
};

export default async function ReviewsPage() {
  const reviewImages = await getReviewImages();

  return (
    <main className="page-shell reviews-page">
      <SiteHeader />

      <section className="reviews-layout" aria-labelledby="reviews-title">
        <h1 id="reviews-title">{pageContent.reviewsTitle}</h1>
        <div className="reviews-grid reviews-grid--page">
          {reviewImages.map((review, index) => (
            <figure className="review-card review-card--page" key={review.src}>
              <Image
                src={review.src}
                alt={review.alt}
                width={review.width || 900}
                height={review.height || 1600}
                sizes="(max-width: 640px) 46vw, (max-width: 1200px) 22vw, 180px"
                loading={index < 4 ? "eager" : "lazy"}
                className="review-image"
              />
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
