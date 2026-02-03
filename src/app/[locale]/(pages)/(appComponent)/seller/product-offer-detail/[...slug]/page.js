import OfferDetail from "@/app/[locale]/components/appComponents/seller/productOffers/OfferDetail";

//---------function for product detail component ----------
export default async function ProductOfferDetail({ params }) {
  const slug = (await params).slug;
  return (
    <div>
      <OfferDetail slug={slug} />
    </div>
  );
}
