/* Level Up settings. The anon key is safe to publish: the database rules decide what each person can see.
   Never put the service_role key or the VAPID private key here. */
window.LU_CONFIG = {
  supabaseUrl: 'https://aeljuixnwrrfdvsgmkam.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlbGp1aXhud3JyZmR2c2dta2FtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MDYzODcsImV4cCI6MjExMzA4MjM4N30.PQWX86E-v3efgFla2iSW3jTJEQ55oAO4rwBDRFhk0Bg',
  vapidPublicKey: '',     // optional, for push reminders (see README step 6)
  providers: ['google']   // sign-in buttons to show, e.g. ['google','github'] once set up in Supabase
};
