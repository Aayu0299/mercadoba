import RecentDeleteProduct from "@/app/[locale]/components/appComponents/seller/recentDeletedProduct/RecentDeleteProduct";
import { useTranslations } from "next-intl";


//---------function for recent deleted product ----------
export default function DeleteProduct() {
    const t = useTranslations();
    return (
        <div>
           <RecentDeleteProduct/>
        </div>
    );
}