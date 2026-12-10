import HomePage from "@/components/HomePage";
import {isAdmin} from "@/lib/admin-auth";
import {findTheme} from "@/lib/themes";
import ThemePreview from "@/components/ThemePreview";
export default async function Page({searchParams}:{searchParams:Promise<{themePreview?:string}>}) {
 const id=(await searchParams).themePreview;
 const theme=id && await isAdmin() ? findTheme(id):undefined;
 return <><ThemePreview theme={theme?.id}/><HomePage /></>;
}
