import { pageContent } from "../content";

export type ReviewImage = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

type CloudinaryResource = {
  secure_url: string;
  public_id: string;
  created_at?: string;
  width?: number;
  height?: number;
};

type CloudinaryResponse = {
  resources?: CloudinaryResource[];
};

function getCloudinaryCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

export async function getReviewImages(): Promise<ReviewImage[]> {
  const credentials = getCloudinaryCredentials();

  if (!credentials) {
    return pageContent.reviewImages;
  }

  const auth = Buffer.from(
    `${credentials.apiKey}:${credentials.apiSecret}`
  ).toString("base64");
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${credentials.cloudName}/resources/image/upload?max_results=100`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
      next: { revalidate: 60 },
    }
  );

  if (!response.ok) {
    console.warn("Cloudinary reviews fetch failed:", response.status);
    return pageContent.reviewImages;
  }

  const data = (await response.json()) as CloudinaryResponse;
  const resources = data.resources || [];
  const reviewResources = resources.filter((resource) =>
    resource.public_id.startsWith("reviews/")
  );

  if (reviewResources.length === 0) {
    return pageContent.reviewImages;
  }

  return reviewResources
    .sort((first, second) =>
      (second.created_at || "").localeCompare(first.created_at || "")
    )
    .map((resource, index) => ({
      src: resource.secure_url,
      alt: `Отзив от клиент ${index + 1}`,
      width: resource.width,
      height: resource.height,
    }));
}
