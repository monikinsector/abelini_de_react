import { redirect } from 'react-router';
import type {Route} from './+types/($locale).account_.authorize';

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.authorize();
  return redirect('/account');
}
