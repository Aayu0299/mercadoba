import MyOrderDetail from "@/app/[locale]/components/appComponents/buyer/MyOrderDetail";

//---------function for product detail component ----------
export default async function BuyerMyOrderDetailPage({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <MyOrderDetail slug={slug} />
    </div>
  );
}
