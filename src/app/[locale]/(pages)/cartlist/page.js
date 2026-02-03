import ProductCartList from "../../components/appComponents/header/ProductCartList";

export default async function page({ params }) {
  const slug = (await params).slug;
  return <ProductCartList slug={slug} />;
}
