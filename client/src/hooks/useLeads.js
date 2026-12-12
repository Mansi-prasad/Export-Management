import { useEffect, useState } from "react";
import { fetchLeads } from "../services/leadService";

const useLeads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getLeads = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetchLeads({ limit: 100 });

      setLeads(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLeads();
  }, []);

  return {
    leads,
    loading,
    error,
    refreshLeads: getLeads,
  };
};

export default useLeads;
