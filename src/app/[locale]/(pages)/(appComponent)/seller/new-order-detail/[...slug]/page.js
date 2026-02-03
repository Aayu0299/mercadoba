import OrderDetailPage from "@/app/[locale]/components/appComponents/seller/newOrder/OrderDetailPage";

//---------function for product detail component ----------
export default async function OrderDetail({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <OrderDetailPage slug={slug} />
    </div>
  );
}
