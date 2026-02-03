import ProductOfferDetail from "@/app/[locale]/components/appComponents/ProductOfferDetail";


//---------function for product detail component ----------
export default async function OfferDetail({ params }) {
    const slug = (await params).slug
    return (
        <div>
           <ProductOfferDetail slug={slug}/>
        </div>
    );
}