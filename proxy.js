import { clerkMiddleware } from '@clerk/nextjs/server';

const _handler = clerkMiddleware();
export default function proxy(...args) {
  return _handler(...args);
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jte?|svg|png|jpg|jpeg|gif|webp|avif|ico|bmp|tiff?|ttf|otf|woff2?|mp4|webm|wav|mp3|m4a|aac|oga)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/:path*',
  ],
};
