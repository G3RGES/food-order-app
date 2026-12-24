import { useCallback, useEffect, useState } from "react";

async function sendHttpRequest(url, config) {
  const response = await fetch(url, config);

  const resData = await response.json();

  if (!response.ok) {
    throw new Error(
      resData.message || "Something went wrong, failed to send request."
    );
  }

  return resData;
}

export default function useHttp(url, config, initialData) {
  const autoFetch = !config || !config.method || config.method === "GET";
  const [data, setData] = useState(initialData);
  // Auto-fetched (GET) requests start in the loading state, so the effect
  // never needs a synchronous setState to kick loading off.
  const [isLoading, setIsLoading] = useState(autoFetch);
  const [error, setError] = useState();

  function clearData() {
    setData(initialData);
  }

  const fetchData = useCallback(
    async function fetchData(data) {
      try {
        const resData = await sendHttpRequest(url, { ...config, body: data });
        setData(resData);
      } catch (error) {
        setError(error.message || "Something went wrong!");
      }
      setIsLoading(false);
    },
    [url, config]
  );

  const sendRequest = useCallback(
    async function sendRequest(data) {
      setIsLoading(true);
      await fetchData(data);
    },
    [fetchData]
  );

  useEffect(() => {
    if (!autoFetch) return;
    let cancelled = false;
    sendHttpRequest(url, { ...config })
      .then((resData) => {
        if (!cancelled) {
          setData(resData);
          setIsLoading(false);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setError(error.message || "Something went wrong!");
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [url, config, autoFetch]);

  return {
    data,
    isLoading,
    error,
    sendRequest,
    clearData,
  };
}
