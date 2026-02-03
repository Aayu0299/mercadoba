import CheckoutPage from "@/app/[locale]/components/appComponents/CheckoutPage";

//---------function for product detail component ----------
export default async function Checkout({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <CheckoutPage slug={slug} />
    </div>
  );
}
