import StoreDetailPage from "@/app/[locale]/components/appComponents/StoreDetailPage";

//---------function for store component ----------
export default async function StoreDetail({ params }) {
  const slug = (await params?.slug) || null;

  return (
    <div className="mt-[-10px]">
      <StoreDetailPage slug={slug} />
    </div>
  );
}
