// The only file to change when the sign-in server is ready.
// Both values are public by design: they are in Supabase under Project settings, API keys.
// Never put the secret key (sb_secret_... or service_role) here.
// While url is empty the site runs as a preview: accounts are pretended and nothing is sent or saved.
export const SUPABASE_URL = 'https://tfhjhhtrtxusyfegnzbe.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_YGxu0fttZYLy5PdMnXxuRQ_Y6PEUpRm';
// Shown in the privacy text. Must be a name and an address that readers can write to.
export const CONTACT = 'Jerry Pettersson, hello@mipika.com';
