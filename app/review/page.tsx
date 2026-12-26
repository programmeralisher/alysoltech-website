import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { ReviewForm } from "./ReviewForm";

export const metadata: Metadata = { title: "Leave a review" };

export default function Page() {
  return (
    <>
      <div className="top"><Nav /></div>
      <main className="band mist review-page"><h1>How was working with us?</h1><p className="lead">Your review reaches our team first. We publish it as you wrote it, only if you allow it below.</p><ReviewForm /></main>
      <Footer />
    </>
  );
}
