import PaymentPage from "@/app/[locale]/components/appComponents/PaymentPage";

//---------function for product detail component ----------
export default async function PaymentOption({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <PaymentPage slug={slug} />
    </div>
  );
}
