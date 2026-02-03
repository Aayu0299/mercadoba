import MyProductDetailPage from "@/app/[locale]/components/appComponents/seller/myProducts/MyProductDetailPage";

//---------function for Chat component ----------
export default async function MyProductDetail({ params }) {
  const slug = params?.slug || null;

  return (
    <div className="mt-[-10px]">
      <MyProductDetailPage slug={slug} />
    </div>
  );
}