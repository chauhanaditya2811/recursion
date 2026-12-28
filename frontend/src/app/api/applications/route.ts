import { createApplication } from '@recursion/backend/application-controller';

export const runtime = 'nodejs';
export async function POST(request: Request) { return createApplication(request); }
