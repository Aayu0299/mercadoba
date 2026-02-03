// app/sitemap.js
// const BASE_URL = "https://staging.mercadoba.com";
const PROJECT_URL = process.env.NEXT_PROJECT_DOMAIN;

export default async function sitemap() {
  // Common routes available in all languages
  const commonRoutes = [
    "",
    "/login",
    "/supermarket",
    "/combo",
    "/shop",
    "/sell",
    "/stores",
    "/return-policy",
    "/privacy-policy",
    "/terms-condition",
  ];

  // Supported languages
  const languages = ["en", "es"];

  let routes = [];

  // Generate routes for each language
  languages.forEach((lang) => {
    commonRoutes.forEach((route) => {
      routes.push({
        url: `${PROJECT_URL}/${lang}${route === "" ? "" : route}`,
        lastModified: new Date().toISOString(),
        // Optional: add language alternates
        // alternates: {
        //   languages: languages.reduce((acc, l) => {
        //     if (l !== lang) {
        //       acc[l] = `${PROJECT_URL}/${l}${route === '' ? '' : route}`;
        //     }
        //     return acc;
        //   }, {})
        // }
      });
    });
  });

  // If you have dynamic content for product, fetch it here
  // Example:
  // const products = await fetchProducts();
  // products.forEach(product => {
  //   languages.forEach(lang => {
  //     routes.push({
  //       url: `${PROJECT_URL}/${lang}/products/${product.slug}`,
  //       lastModified: product.updatedAt,
  //     });
  //   });
  // });
  return routes;
}
