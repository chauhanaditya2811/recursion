import { updateFees } from '@recursion/backend/fees-controller';

export const runtime = 'nodejs';

export async function PUT(request: Request) {
  return updateFees(request);
}
