// Logo sources that go through /images/logo (resized, cached for a year, noimageindex):
// our Supabase store-logos bucket, Google favicons, and logos committed under
// /store-logos on the site's own domain (public/store-logos/*.webp).
export const LOGO_PROXY_RE =
  /^(?:https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/store-logos\/|https:\/\/www\.google\.com\/s2\/favicons\?|https:\/\/www\.couponsnoor\.com\/store-logos\/)/;
