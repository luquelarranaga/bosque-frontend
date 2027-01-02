/**
 * A small copy of a photo saved in Cloudinary, in a format the device can show.
 * The originals are full-size phone photos. Other addresses stay the same.
 */
export const getThumbnail = (imageUrl: string) =>
  imageUrl.replace(
    /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/,
    "$1c_fill,w_500,h_500,f_auto,q_auto/",
  );
