import { TriangleAlert } from "lucide-react";
import { useRouteError } from "react-router";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/store";

export default function ErrorPage() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);
  return <div className="wrap-page py-16"><EmptyState icon={TriangleAlert} title="This page couldn't load" body="Try again. If it keeps happening, reset the demo data saved in this browser." action={<><Button onClick={() => window.location.reload()}>Try again</Button><Button variant="outline" onClick={() => { store.reset(); window.location.assign("/"); }}>Reset demo data</Button></>} /></div>;
}
