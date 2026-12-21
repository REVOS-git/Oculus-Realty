# Oculus-Realty

Extract this archive into its own GitHub repository. Import the repository into Vercel with the Other framework preset. The included configuration sets the output directory and build command.

The assumed production domains are https://oculus-realty.vercel.app and https://nautilus-220.vercel.app. If Vercel assigns different domains, replace these hostnames in the HTML, JavaScript, XML sitemaps, robots files and redirect configuration before deploying.

## Inquiry delivery

Configure RESEND_API_KEY, INQUIRY_FROM_EMAIL (verified sender), and INQUIRY_TO_EMAIL (authorized recipient) in Vercel project environment variables. The function submits inquiry emails via Resend and redirects to the existing thank-you page only after delivery is accepted. Until configured, the form reports that online inquiries are unavailable. Test an inquiry with authorized test data before launch.

## Deployment

Run npm run build locally to generate dist. Vercel builds the API function separately. No third-party npm packages are required. Existing media files are under GitHub's 100 MB individual file limit; push the repository using Git.

