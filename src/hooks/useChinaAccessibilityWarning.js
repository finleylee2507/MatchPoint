import { useEffect } from "react";
import { toast } from "react-toastify";

import { CHINA_ACCESS_WARNING_MESSAGE, CHINA_COUNTRY_CODE, IP_LOOKUP_URLS } from "../constants";

const getCountryCode = (data) => {
  const countryCode = data.country_code || data.country;
  return typeof countryCode === "string" ? countryCode.toUpperCase() : null;
};

const fetchCountryCode = async (url) => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return getCountryCode(data);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
};

export const useChinaAccessibilityWarning = () => {
  useEffect(() => {
    const showWarning = () => {
      toast.warn(CHINA_ACCESS_WARNING_MESSAGE, {
        autoClose: false,
        closeOnClick: true,
        position: toast.POSITION.TOP_RIGHT,
      });
    };

    const checkVisitorCountry = async () => {
      const countryChecks = await Promise.all(IP_LOOKUP_URLS.map((url) => fetchCountryCode(url)));

      if (countryChecks.includes(CHINA_COUNTRY_CODE)) {
        showWarning();
      }

      // Ignore provider failures so startup remains non-blocking.
    };

    checkVisitorCountry();
  }, []);
};
