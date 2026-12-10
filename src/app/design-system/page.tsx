import { notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import DesignSystem from "./DesignSystem";
export default async function Page() { if (process.env.NODE_ENV === "production" && !(await isAdmin())) notFound(); return <DesignSystem />; }
