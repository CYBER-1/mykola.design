// Where the visit log lives. On a developer's own machine the page talks to the local stand-in
// that serves it; anywhere else, to the project behind mykola.design.
const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost';

export const SB = local ? location.origin : 'https://planmkjamhinlptlkgli.supabase.co';

// The project's publishable key. It is meant to be public: it only says which project a sign-in is
// for, and gives no access to the log by itself. Every read goes through the owner's own sign-in.
export const KEY = local ? 'local' : 'sb_publishable_KF04wufP0vTfuOjmcT_Vwg_qj9Mcqs8';

export const LOCAL = local;

// The page as it runs on the site reads the real log. A preview build sets this to true: then
// there is no sign-in, and every number comes from made-up sample visits shipped with the preview.
export const SAMPLE = false;
