import { verifyCheckoutPayment } from '@recursion/backend/payment-controller';

export const runtime = 'nodejs';
export async function POST(request: Request) { return verifyCheckoutPayment(request); }
