import { useRef, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle,
  AlertCircle,
  X,
 MoveUpRight
} from "lucide-react";

import { importLeadsFromCSV } from "../services/leadService";

const csvTemplate = [
  "companyName,contactName,email,phone,website,country,state,city,buyerType,source,emailStatus,notes",
  "Zen Wellness Store,John Smith,john@example.com,+123456789,https://example.com,USA,Texas,Houston,Retailer,Google,Pending,Potential singing bowl buyer",
  "Global Home Decor,Sarah Wilson,sarah@example.com,+198765432,https://globalexample.com,USA,California,Los Angeles,Wholesaler,LinkedIn,Pending,Wholesale prospect",
].join("\n");

const BuyerDiscovery = () => {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    setError("");
    setResult(null);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setError("Please select a CSV file.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setFile(null);
      setError("File size must be less than 5 MB.");
      return;
    }

    setFile(selectedFile);
  };

  const handleImport = async () => {
  if (!file) {
    setError("Please select a CSV file first.");
    return;
  }

  try {
    setLoading(true);
    setError("");
    setResult(null);


    const response = await importLeadsFromCSV(file);

    setResult(response);
    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  } catch (err) {
    console.error("CSV import Error:", err);

    setError(
      err.response?.data?.message ||
      err.message ||
      "CSV import failed. Please check the console."
    );
  } finally {
    setLoading(false);
  }
};

  const downloadTemplate = () => {
    const blob = new Blob([csvTemplate], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "exportflow-leads-template.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Buyer Discovery</h1>
        <p className="text-gray-500 mt-1">
          Collect potential international buyers and import their details.
        </p>
      </div>

      {/* Discovery sources */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {[
          {
            name: "Google Search",
            description: "Find potential retailers, importers and wholesalers.",
            url: "https://www.google.com",
          },
          {
            name: "Google Maps",
            description: "Discover local showrooms and wellness businesses.",
            url: "https://maps.google.com",
          },
          {
            name: "LinkedIn",
            description: "Research companies and relevant business contacts.",
            url: "https://www.linkedin.com",
          },
          {
            name: "ImportYeti",
            description: "Research US importers and shipment records.",
            url: "https://www.importyeti.com",
          },
          {
            name: "Yelp",
            description: "Discover wellness stores and retail businesses.",
            url: "https://www.yelp.com",
          },
          {
            name: "IndiaMART",
            description: "Research potential business suppliers and buyers.",
            url: "https://www.indiamart.com",
          },
        ].map((source) => (
          <div
            key={source.name}
            className="bg-white border border-gray-200 rounded-xl p-5"
          >
            <h3 className="font-semibold text-gray-800">{source.name}</h3>

            <p className="text-sm text-gray-500 mt-2 min-h-10">
              {source.description}
            </p>

            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 font-medium mt-3 hover:underline"
            >
              Visit source <MoveUpRight size={14} />
            </a>
          </div>
        ))}
      </div>

      {/* CSV import */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
            <FileSpreadsheet size={24} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Import Buyers Using CSV
            </h2>
            <p className="text-sm text-gray-500">
              Upload multiple buyer records at once.
            </p>
          </div>
        </div>

        <button
          onClick={downloadTemplate}
          className="flex items-center gap-2 text-blue-600 text-sm font-medium mb-5 hover:underline"
        >
          <Download size={17} />
          Download CSV Template
        </button>

        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl p-10 text-center cursor-pointer transition"
        >
          <Upload size={36} className="mx-auto text-blue-500" />

          <h3 className="font-medium text-gray-800 mt-4">
            Choose a CSV file to upload
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Click here to select a file (maximum 5 MB)
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {file && (
          <div className="mt-4 bg-blue-50 p-4 rounded-lg flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <FileSpreadsheet className="text-blue-600 shrink-0" />
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{file.name}</p>
                <p className="text-xs text-gray-500">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              className="text-gray-500 hover:text-red-600"
              aria-label="Remove selected file"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 flex gap-2 text-sm">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {result && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-700">CSV Import Results</h3>

            <div className="grid grid-cols-3 gap-3 mt-4 text-center">
              <div>
                <p className="text-2xl font-bold text-green-700">
                  {result.summary.imported}
                </p>
                <p className="text-xs">Imported</p>
              </div>

              <div>
                <p className="text-2xl font-bold text-yellow-600">
                  {result.summary.skipped}
                </p>
                <p className="text-xs">Skipped</p>
              </div>

              <div>
                <p className="text-2xl font-bold text-red-600">
                  {result.summary.invalid}
                </p>
                <p className="text-xs">Invalid</p>
              </div>
            </div>

            {result.invalid?.length > 0 && (
              <div className="mt-5">
                <h4 className="font-semibold text-red-700 mb-2">
                  Invalid Rows
                </h4>

                {result.invalid.map((item, index) => (
                  <p key={index} className="text-sm text-red-600 mb-1">
                    Row {item.row}: {item.reason}
                  </p>
                ))}
              </div>
            )}

            {result.skipped?.length > 0 && (
              <div className="mt-5">
                <h4 className="font-semibold text-yellow-700 mb-2">
                  Skipped Rows
                </h4>

                {result.skipped.map((item, index) => (
                  <p key={index} className="text-sm text-yellow-700 mb-1">
                    Row {item.row}: {item.reason}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleImport}
          disabled={!file || loading}
          className="mt-5 w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
        >
          {loading ? "Importing..." : "Import Buyers"}
        </button>
      </div>

      {/* Workflow instructions */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
        <h3 className="font-semibold text-gray-800">
          Recommended Buyer Discovery Workflow
        </h3>

        <ol className="list-decimal ml-5 mt-3 space-y-2 text-sm text-gray-600">
          <li>Choose a target country, such as the USA.</li>
          <li>Narrow your research to a state and city.</li>
          <li>
            Search for singing bowl retailers, importers and wellness stores.
          </li>
          <li>Collect publicly available business contact details.</li>
          <li>Organize your records using the CSV template.</li>
          <li>Upload the CSV and review imported leads.</li>
        </ol>
      </div>
    </div>
  );
};

export default BuyerDiscovery;
