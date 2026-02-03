import MyOrderDetail from "@/app/[locale]/components/appComponents/seller/myOrder/MyOrderDetail";

//---------function for product detail component ----------
export default async function MyOrderDetailPage({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <MyOrderDetail slug={slug} />
    </div>
  );
}
