import { redirect } from 'react-router';
import type {Route} from './+types/($locale).account_.authorize';

export async function loader({context, request}: Route.LoaderArgs) {
  await context.customerAccount.authorize();

  const redirectTo = request.headers.get("cookie")?.split("; ").find(c => c.startsWith("redirect_to="))?.split("=")[1];
  return redirect(redirectTo || '/account');
}
