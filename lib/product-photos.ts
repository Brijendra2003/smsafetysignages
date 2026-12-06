/**
 * Stock photos the public website shows for products and categories that have no uploaded image yet.
 * As soon as an image is uploaded in the admin panel, that image is used instead.
 *
 * Files live in public/products/<product-slug>.jpg. To swap one for your own photo, replace the file
 * (keep the name). `position` is the focus point used when the photo is cropped to a square.
 *
 * The current files are temporary placeholders from Wikimedia Commons. Most licences (CC BY / CC BY-SA)
 * require crediting the author wherever the photo is published, so replace them before launch.
 */
export type StockPhoto = { src: string; position: string; credit: string };

const photo = (slug: string, credit: string, position = "50% 50%"): StockPhoto => ({ src: `/products/${slug}.jpg`, position, credit });

export const productPhotos: Record<string, StockPhoto> = {
  "emergency-exit-light": photo("emergency-exit-light", "Saibo, public domain"),
  "twin-beam-emergency-light": photo("twin-beam-emergency-light", "Dave aldr, CC0"),
  "bulkhead-emergency-light": photo("bulkhead-emergency-light", "Bercik, BSD"),
  "prohibition-signs": photo("prohibition-signs", "CEphoto, Uwe Aranas, CC BY-SA 3.0", "47% 52%"),
  "warning-signs": photo("warning-signs", "Pittigrilli, CC BY 4.0"),
  "mandatory-signs": photo("mandatory-signs", "Mark Ahsmann, CC BY-SA 3.0", "50% 35%"),
  "emergency-direction-signs": photo("emergency-direction-signs", "MZaplotnik, CC BY-SA 3.0", "50% 60%"),
  "glow-in-dark-exit-signs": photo("glow-in-dark-exit-signs", "Georg Pik, CC0"),
  "photoluminescent-wayfinding-strips": photo("photoluminescent-wayfinding-strips", "Georg Pik, CC BY-SA 4.0"),
  "fire-extinguisher-signs": photo("fire-extinguisher-signs", "Irvan Ary Maulana, CC BY-SA 4.0", "50% 40%"),
  "fire-exit-door-signs": photo("fire-exit-door-signs", "With Associates, CC BY-SA 2.0", "56% 50%"),
  "floor-wise-evacuation-plans": photo("floor-wise-evacuation-plans", "Andreas Schwarzkopf, CC BY-SA 3.0"),
  "assembly-point-signs": photo("assembly-point-signs", "Yannick Bammert, CC BY 2.0", "78% 50%"),
  "hazard-warning-tapes": photo("hazard-warning-tapes", "Adrian Grycuk, CC BY-SA 3.0 PL", "50% 75%"),
  "anti-skid-tapes": photo("anti-skid-tapes", "John Robert McPherson, CC0"),
  "floor-marking-tapes": photo("floor-marking-tapes", "Adrian Grycuk, CC BY-SA 3.0 PL"),
};

/** Category slug → the product photo that best represents it. */
const categoryProduct: Record<string, string> = {
  "safety-signages": "warning-signs",
  "exit-lights": "emergency-exit-light",
  "photoluminescent-signages": "glow-in-dark-exit-signs",
  "fire-safety-signs": "fire-extinguisher-signs",
  "evacuation-plans": "floor-wise-evacuation-plans",
  "safety-tapes": "hazard-warning-tapes",
};

const defaultPhoto = productPhotos["warning-signs"];

export function categoryPhotoFor(categorySlug?: string | null): StockPhoto {
  const key = categorySlug ? categoryProduct[categorySlug] : undefined;
  return (key && productPhotos[key]) || defaultPhoto;
}

/** The product's own stock photo, else its category's, else a general safety-sign photo. */
export function photoFor(slug: string, categorySlug?: string | null): StockPhoto {
  return productPhotos[slug] ?? categoryPhotoFor(categorySlug);
}
