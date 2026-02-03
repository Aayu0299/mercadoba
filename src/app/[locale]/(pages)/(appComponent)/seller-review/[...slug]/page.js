import Review from "@/app/[locale]/components/appComponents/Review";

//---------function for Chat component ----------
export default async function SellerReview({ params }) {
  const slug = params?.slug || null;

  return (
    <div className="mt-[-10px]">
      <Review slug={slug} />
    </div>
  );
}
