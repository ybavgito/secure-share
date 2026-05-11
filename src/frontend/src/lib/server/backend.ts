import { env } from '$env/dynamic/private';

export const serverBackendApi = env.BACKEND_API ?? 'http://localhost:8000';
