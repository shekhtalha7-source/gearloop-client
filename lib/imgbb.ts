// Uploads one image file to imgbb and returns the image URL.
// Used by the sign-up page for the profile photo.

const API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

export async function uploadToImgbb(file: File): Promise<string> {
  // Stop early with a clear message if the key is missing
  if (!API_KEY) {
    throw new Error("Image upload key is missing (NEXT_PUBLIC_IMGBB_API_KEY)");
  }

  // imgbb wants the image inside form data
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${API_KEY}`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.success) {
    throw new Error(data?.error?.message || "Image upload failed");
  }

  // The final public link of the image
  return data.data.url as string;
}