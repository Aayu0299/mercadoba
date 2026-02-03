import OfferPage from "@/app/[locale]/components/appComponents/offerPage";
import { useTranslations } from "next-intl";


//---------function for combo component ----------
export default function Offer() {
    const t = useTranslations();
    return (
        <div>
           <OfferPage/>
        </div>
    );
}