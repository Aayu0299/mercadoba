import RejectOrderDetail from "@/app/[locale]/components/appComponents/seller/rejectedOrder/RejectOrderDetail";

//---------function for product detail component ----------
export default async function OrderDetail({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <RejectOrderDetail slug={slug} />
    </div>
  );
}
