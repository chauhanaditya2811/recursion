import { reviewApplicationRequest } from '@recursion/backend/application-controller';

export const runtime = 'nodejs';
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return reviewApplicationRequest(request, (await params).id);
}
