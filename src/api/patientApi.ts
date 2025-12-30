import {
  Patient,
  ApiResponse,
  AssessmentResults,
  ProgressInfo
} from "../types";

const API_BASE_URL = "https://assessment.ksensetech.com/api";
const API_KEY = "ak_4d5fdf7b53331754f593c153983ed6fea8adb778105cec49";

// Delay utility for retry logic
const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetch with retry logic for handling intermittent failures
 * @param url - The URL to fetch
 * @param options - Fetch options
 * @param maxRetries - Maximum number of retries
 * @param retryDelay - Delay between retries in ms
 */
async function fetchWithRetry<T>(
  url: string,
  options: RequestInit = {},
  maxRetries: number = 3,
  retryDelay: number = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // Handle rate limiting (429)
      if (response.status === 429) {
        const waitTime = 2000 * (attempt + 1); // Exponential backoff
        console.warn(`Rate limited. Waiting ${waitTime}ms before retry...`);
        await delay(waitTime);
        continue;
      }

      // Retry on server errors (500, 503)
      if (response.status === 500 || response.status === 503) {
        console.warn(
          `Server error ${response.status}. Attempt ${attempt + 1}/${
            maxRetries + 1
          }`
        );
        if (attempt < maxRetries) {
          await delay(retryDelay * (attempt + 1)); // Exponential backoff
          continue;
        }
      }

      // Success or client error (don't retry)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      lastError = error as Error;
      console.error(`Fetch attempt ${attempt + 1} failed:`, lastError.message);

      if (attempt < maxRetries) {
        await delay(retryDelay * (attempt + 1));
      }
    }
  }

  throw new Error(
    `Failed after ${maxRetries + 1} attempts: ${lastError?.message}`
  );
}

/**
 * Fetch all patients with pagination
 */
export async function fetchAllPatients(
  onProgress?: (progressInfo: ProgressInfo) => void
): Promise<Patient[]> {
  const allPatients: Patient[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    try {
      if (onProgress) {
        onProgress({ message: `Fetching page ${page}...`, page });
      }

      const data = await fetchWithRetry<ApiResponse<Patient[]>>(
        `${API_BASE_URL}/patients?page=${page}&limit=10`,
        {
          method: "GET",
          headers: {
            "x-api-key": API_KEY,
            "Content-Type": "application/json"
          }
        }
      );

      if (data.data && Array.isArray(data.data)) {
        allPatients.push(...data.data);
        console.log(
          `Page ${page}: Fetched ${data.data.length} patients. Total so far: ${allPatients.length}`
        );
      }

      // Check if there are more pages
      hasMore = data.pagination?.hasNext || false;
      console.log(
        `Page ${page} pagination:`,
        data.pagination,
        `hasMore: ${hasMore}`
      );
      page++;

      // Small delay to avoid rate limiting
      if (hasMore) {
        await delay(300);
      }
    } catch (error) {
      console.error(`Error fetching page ${page}:`, error);
      throw error;
    }
  }

  return allPatients;
}

/**
 * Submit assessment results
 */
export async function submitAssessment(
  results: AssessmentResults
): Promise<any> {
  try {
    const response = await fetchWithRetry<any>(
      `${API_BASE_URL}/submit-assessment`,
      {
        method: "POST",
        headers: {
          "x-api-key": API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(results)
      },
      2, // Fewer retries for submission
      1500
    );

    return response;
  } catch (error) {
    console.error("Submission failed:", error);
    throw error;
  }
}
