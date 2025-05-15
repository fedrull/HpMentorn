import {
    redirect,
    type ActionFunctionArgs,
    type LoaderFunctionArgs,
  } from "@remix-run/node";
  import { destroyToken } from "~/sessions";
  
  // POST /logout  (knappen i navbaren)
  export async function action({ request }: ActionFunctionArgs) {
    return redirect("/", {
      headers: {
        "Set-Cookie": await destroyToken(),   // ❗️ vänta på strängen
      },
    });
  }
  
  // GET /logout  (om någon råkar gå dit direkt)
  export async function loader({ request }: LoaderFunctionArgs) {
    return redirect("/", {
      headers: {
        "Set-Cookie": await destroyToken(),
      },
    });
  }
  
  export const shouldRevalidate = () => false;
  