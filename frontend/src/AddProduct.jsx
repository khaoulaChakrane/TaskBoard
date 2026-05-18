import React, { useState } from "react";

const AddProductForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    basePrice: "",
    stockQuantity: 0,
    inStock: true,
    tags: "",
  });

  const [files, setFiles] = useState({
    mainImage: null,
    images: [],
  });

  // Characteristics state - more flexible structure
  const [characteristics, setCharacteristics] = useState([]);

  // Global quantity tiers for products without variations
  const [globalQuantityTiers, setGlobalQuantityTiers] = useState([
    { minQuantity: "", maxQuantity: "", price: "" },
  ]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", content: "" });
  const [serverStatus, setServerStatus] = useState({
    testing: false,
    status: "",
  });

  const testServerConnection = async () => {
    setServerStatus({ testing: true, status: "" });
    try {
      console.log("Testing server connection step by step...");

      // Step 1: Test basic server connection
      console.log("Step 1: Testing base URL...");
      const baseResponse = await fetch("http://localhost:4000/", {
        method: "GET",
        credentials: "include",
      });

      console.log("Base response status:", baseResponse.status);

      if (!baseResponse.ok) {
        throw new Error(`Server base URL failed: ${baseResponse.status}`);
      }

      // Step 2: Test products GET endpoint
      console.log("Step 2: Testing GET /api/products...");
      const getResponse = await fetch("http://localhost:4000/api/products", {
        method: "GET",
        credentials: "include",
      });

      console.log("GET /api/products status:", getResponse.status);
      console.log(
        "GET response headers:",
        getResponse.headers.get("content-type")
      );

      // Step 3: Test POST endpoint with empty FormData
      console.log("Step 3: Testing POST /api/products...");
      const testFormData = new FormData();
      testFormData.append("test", "connection");

      const postResponse = await fetch("http://localhost:4000/api/products", {
        method: "POST",
        body: testFormData,
        credentials: "include",
      });

      console.log("POST /api/products status:", postResponse.status);
      console.log(
        "POST response headers:",
        postResponse.headers.get("content-type")
      );

      const postText = await postResponse.text();
      console.log("POST response:", postText.substring(0, 200));

      let statusMessage = "";

      if (baseResponse.ok) {
        statusMessage += "✅ Server is running! ";
      }

      if (getResponse.ok) {
        statusMessage += "✅ GET /api/products works! ";
      } else {
        statusMessage += `⚠️ GET /api/products: ${getResponse.status} `;
      }

      if (postResponse.status === 400) {
        statusMessage +=
          "✅ POST /api/products route exists (validation error expected)";
      } else if (postResponse.status === 404) {
        statusMessage += "❌ POST /api/products route NOT FOUND";
      } else {
        statusMessage += `ℹ️ POST /api/products: ${postResponse.status}`;
      }

      setServerStatus({
        testing: false,
        status: statusMessage,
      });
    } catch (error) {
      console.error("Connection test error:", error);
      setServerStatus({
        testing: false,
        status: `❌ Connection failed: ${error.message}`,
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    if (name === "mainImage") {
      setFiles((prev) => ({ ...prev, mainImage: selectedFiles[0] || null }));
    } else if (name === "images") {
      setFiles((prev) => ({ ...prev, images: Array.from(selectedFiles) }));
    }
  };

  // Characteristic Management
  const addCharacteristic = (type) => {
    const newCharacteristic = {
      name: "",
      type: type,
      sizeOptions:
        type === "size"
          ? [{ value: "", unit: "g", price: "", quantityTiers: [] }]
          : [],
      materialOptions:
        type === "material"
          ? [{ name: "", priceModifier: "", isPercentage: false }]
          : [],
      options: ["weight", "other"].includes(type)
        ? [{ label: "", value: "", price: "", quantityTiers: [] }]
        : [],
    };
    setCharacteristics((prev) => [...prev, newCharacteristic]);
  };

  const removeCharacteristic = (index) => {
    setCharacteristics((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCharacteristic = (charIndex, field, value) => {
    setCharacteristics((prev) =>
      prev.map((char, i) =>
        i === charIndex ? { ...char, [field]: value } : char
      )
    );
  };

  // Size Options Management
  const addSizeOption = (charIndex) => {
    setCharacteristics((prev) =>
      prev.map((char, i) =>
        i === charIndex
          ? {
              ...char,
              sizeOptions: [
                ...char.sizeOptions,
                { value: "", unit: "g", price: "", quantityTiers: [] },
              ],
            }
          : char
      )
    );
  };

  const updateSizeOption = (charIndex, sizeIndex, field, value) => {
    setCharacteristics((prev) =>
      prev.map((char, i) =>
        i === charIndex
          ? {
              ...char,
              sizeOptions: char.sizeOptions.map((size, j) =>
                j === sizeIndex ? { ...size, [field]: value } : size
              ),
            }
          : char
      )
    );
  };

  const removeSizeOption = (charIndex, sizeIndex) => {
    setCharacteristics((prev) =>
      prev.map((char, i) =>
        i === charIndex
          ? {
              ...char,
              sizeOptions: char.sizeOptions.filter((_, j) => j !== sizeIndex),
            }
          : char
      )
    );
  };

  // Material Options Management
  const addMaterialOption = (charIndex) => {
    setCharacteristics((prev) =>
      prev.map((char, i) =>
        i === charIndex
          ? {
              ...char,
              materialOptions: [
                ...char.materialOptions,
                { name: "", priceModifier: "", isPercentage: false },
              ],
            }
          : char
      )
    );
  };

  const updateMaterialOption = (charIndex, materialIndex, field, value) => {
    setCharacteristics((prev) =>
      prev.map((char, i) =>
        i === charIndex
          ? {
              ...char,
              materialOptions: char.materialOptions.map((material, j) =>
                j === materialIndex ? { ...material, [field]: value } : material
              ),
            }
          : char
      )
    );
  };

  const removeMaterialOption = (charIndex, materialIndex) => {
    setCharacteristics((prev) =>
      prev.map((char, i) =>
        i === charIndex
          ? {
              ...char,
              materialOptions: char.materialOptions.filter(
                (_, j) => j !== materialIndex
              ),
            }
          : char
      )
    );
  };

  // Quantity Tiers Management
  const addQuantityTier = (
    charIndex = null,
    sizeIndex = null,
    optionIndex = null
  ) => {
    const newTier = { minQuantity: "", maxQuantity: "", price: "" };

    if (charIndex === null) {
      // Global quantity tiers
      setGlobalQuantityTiers((prev) => [...prev, newTier]);
    } else if (sizeIndex !== null) {
      // Size-specific quantity tiers
      setCharacteristics((prev) =>
        prev.map((char, i) =>
          i === charIndex
            ? {
                ...char,
                sizeOptions: char.sizeOptions.map((size, j) =>
                  j === sizeIndex
                    ? {
                        ...size,
                        quantityTiers: [...(size.quantityTiers || []), newTier],
                      }
                    : size
                ),
              }
            : char
        )
      );
    } else if (optionIndex !== null) {
      // Other option quantity tiers
      setCharacteristics((prev) =>
        prev.map((char, i) =>
          i === charIndex
            ? {
                ...char,
                options: char.options.map((option, j) =>
                  j === optionIndex
                    ? {
                        ...option,
                        quantityTiers: [
                          ...(option.quantityTiers || []),
                          newTier,
                        ],
                      }
                    : option
                ),
              }
            : char
        )
      );
    }
  };

  const updateQuantityTier = (
    tierIndex,
    field,
    value,
    charIndex = null,
    sizeIndex = null,
    optionIndex = null
  ) => {
    if (charIndex === null) {
      // Global quantity tiers
      setGlobalQuantityTiers((prev) =>
        prev.map((tier, i) =>
          i === tierIndex ? { ...tier, [field]: value } : tier
        )
      );
    } else if (sizeIndex !== null) {
      // Size-specific quantity tiers
      setCharacteristics((prev) =>
        prev.map((char, i) =>
          i === charIndex
            ? {
                ...char,
                sizeOptions: char.sizeOptions.map((size, j) =>
                  j === sizeIndex
                    ? {
                        ...size,
                        quantityTiers: size.quantityTiers.map((tier, k) =>
                          k === tierIndex ? { ...tier, [field]: value } : tier
                        ),
                      }
                    : size
                ),
              }
            : char
        )
      );
    }
  };

  const removeQuantityTier = (
    tierIndex,
    charIndex = null,
    sizeIndex = null,
    optionIndex = null
  ) => {
    if (charIndex === null) {
      setGlobalQuantityTiers((prev) => prev.filter((_, i) => i !== tierIndex));
    } else if (sizeIndex !== null) {
      setCharacteristics((prev) =>
        prev.map((char, i) =>
          i === charIndex
            ? {
                ...char,
                sizeOptions: char.sizeOptions.map((size, j) =>
                  j === sizeIndex
                    ? {
                        ...size,
                        quantityTiers: size.quantityTiers.filter(
                          (_, k) => k !== tierIndex
                        ),
                      }
                    : size
                ),
              }
            : char
        )
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", content: "" });

    try {
      console.log("Creating product with advanced features...");

      const submitFormData = new FormData();

      // Add basic form data
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== "") {
          submitFormData.append(key, formData[key]);
        }
      });

      // Add files
      if (files.mainImage) {
        submitFormData.append("mainImage", files.mainImage);
      }
      files.images.forEach((image) => {
        submitFormData.append("images", image);
      });

      // Add characteristics as JSON (full version)
      const validCharacteristics = characteristics.filter(
        (char) =>
          char.name &&
          ((char.sizeOptions &&
            char.sizeOptions.some((size) => size.value && size.price)) ||
            (char.materialOptions &&
              char.materialOptions.some((material) => material.name)) ||
            (char.options &&
              char.options.some((option) => option.label && option.price)))
      );

      if (validCharacteristics.length > 0) {
        submitFormData.append(
          "characteristics",
          JSON.stringify(validCharacteristics)
        );
        console.log("Sending characteristics:", validCharacteristics);
      }

      // Add global quantity tiers
      const validGlobalTiers = globalQuantityTiers.filter(
        (tier) => tier.minQuantity && tier.maxQuantity && tier.price
      );
      if (validGlobalTiers.length > 0) {
        submitFormData.append(
          "quantityTiers",
          JSON.stringify(validGlobalTiers)
        );
        console.log("Sending global quantity tiers:", validGlobalTiers);
      }

      console.log("Sending request to:", "http://localhost:4000/api/products");
      console.log("FormData keys:", Array.from(submitFormData.keys()));

      const response = await fetch("http://localhost:4000/api/products", {
        method: "POST",
        body: submitFormData,
        credentials: "include",
      });

      console.log("Response status:", response.status);

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      console.log("Content-Type:", contentType);

      if (!contentType || !contentType.includes("application/json")) {
        const textResponse = await response.text();
        console.log("Non-JSON response:", textResponse);
        throw new Error(
          `Server returned non-JSON response. Status: ${
            response.status
          }. Response: ${textResponse.substring(0, 200)}...`
        );
      }

      const result = await response.json();
      console.log("Parsed result:", result);

      if (response.ok && result.success) {
        setMessage({
          type: "success",
          content: `✅ Product "${
            result.product?.name || formData.name
          }" created successfully with advanced pricing!`,
        });

        // Reset form
        setFormData({
          name: "",
          description: "",
          category: "",
          basePrice: "",
          stockQuantity: 0,
          inStock: true,
          tags: "",
        });
        setFiles({ mainImage: null, images: [] });
        setCharacteristics([]);
        setGlobalQuantityTiers([
          { minQuantity: "", maxQuantity: "", price: "" },
        ]);

        // Reset file inputs
        const mainImageInput = document.getElementById("mainImage");
        const imagesInput = document.getElementById("images");
        if (mainImageInput) mainImageInput.value = "";
        if (imagesInput) imagesInput.value = "";
      } else {
        setMessage({
          type: "error",
          content: `❌ Error: ${
            result.message ||
            result.errors?.join(", ") ||
            "Something went wrong"
          }`,
        });
      }
    } catch (error) {
      console.error("Full error:", error);
      let errorMessage = error.message;

      // Check for common issues
      if (errorMessage.includes("fetch")) {
        errorMessage =
          "Cannot connect to server. Make sure your backend is running on http://localhost:4000";
      } else if (errorMessage.includes("<!DOCTYPE")) {
        errorMessage =
          "Server returned HTML instead of JSON. Check your API endpoint and server configuration.";
      }

      setMessage({
        type: "error",
        content: `❌ ${errorMessage}`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-5">
      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-400 to-cyan-400 p-8 text-center text-white">
          <h1 className="text-4xl font-bold mb-2">✨ Add New Product</h1>
          <p className="text-lg opacity-90">
            Create amazing products with flexible pricing
          </p>
        </div>

        {/* Form Content */}
        <div className="p-8">
          <div className="space-y-8">
            {/* Server Connection Test */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                🔧 Server Connection Test
              </h3>
              <p className="text-gray-600 mb-4">
                Test if your backend server is running before submitting the
                form.
              </p>

              <button
                type="button"
                onClick={testServerConnection}
                disabled={serverStatus.testing}
                className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-700 text-white rounded-xl hover:from-gray-600 hover:to-gray-800 transition-all duration-300 font-semibold disabled:opacity-50"
              >
                {serverStatus.testing
                  ? "⏳ Testing..."
                  : "🔍 Test Server Connection"}
              </button>

              {serverStatus.status && (
                <div
                  className={`mt-4 p-3 rounded-lg text-sm ${
                    serverStatus.status.includes("✅")
                      ? "bg-green-100 text-green-800"
                      : serverStatus.status.includes("⚠️")
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {serverStatus.status}
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter product name"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 focus:bg-white"
                >
                  <option value="">Select Category</option>
                  <option value="Hydrolate">Hydrolate</option>
                  <option value="Argan Products">Argan Products</option>
                  <option value="Oils">Oils</option>
                  <option value="Para Pharma">Para Pharma</option>
                  <option value="Skin Care">Skin Care</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={4}
                placeholder="Describe your product..."
                className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 focus:bg-white resize-vertical"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Base Price (€) *
                </label>
                <input
                  type="number"
                  name="basePrice"
                  value={formData.basePrice}
                  onChange={handleInputChange}
                  step="0.01"
                  required
                  placeholder="0.00"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  name="stockQuantity"
                  value={formData.stockQuantity}
                  onChange={handleInputChange}
                  placeholder="0"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 focus:bg-white"
                />
              </div>
            </div>

            {/* File Uploads */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Main Product Image *
                </label>
                <div className="border-3 border-dashed border-blue-400 rounded-xl p-6 text-center bg-gradient-to-br from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 transition-all duration-300">
                  <label htmlFor="mainImage" className="cursor-pointer block">
                    <div className="text-blue-500 font-semibold text-lg">
                      {files.mainImage
                        ? `✅ ${files.mainImage.name}`
                        : "📸 Click to upload main image"}
                    </div>
                    <div className="text-gray-500 text-sm mt-2">
                      JPG, PNG or GIF (max 5MB)
                    </div>
                  </label>
                  <input
                    type="file"
                    id="mainImage"
                    name="mainImage"
                    accept="image/*"
                    onChange={handleFileChange}
                    required
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Additional Images
                </label>
                <div className="border-3 border-dashed border-blue-400 rounded-xl p-6 text-center bg-gradient-to-br from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 transition-all duration-300">
                  <label htmlFor="images" className="cursor-pointer block">
                    <div className="text-blue-500 font-semibold text-lg">
                      {files.images.length > 0
                        ? `✅ ${files.images.length} files selected`
                        : "🖼️ Click to upload additional images"}
                    </div>
                    <div className="text-gray-500 text-sm mt-2">
                      Multiple files allowed (max 5MB each)
                    </div>
                  </label>
                  <input
                    type="file"
                    id="images"
                    name="images"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* Stock Info */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="inStock"
                name="inStock"
                checked={formData.inStock}
                onChange={handleInputChange}
                className="w-5 h-5 text-blue-500 rounded focus:ring-blue-400"
              />
              <label htmlFor="inStock" className="text-gray-700 font-semibold">
                Product is in stock
              </label>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                placeholder="organic, pure, natural, morocco"
                className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-300 bg-gray-50 focus:bg-white"
              />
            </div>

            {/* Global Quantity Tiers */}
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border border-yellow-200">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                📊 Global Quantity Pricing
              </h3>
              <p className="text-gray-600 mb-4">
                Set quantity-based pricing when no specific characteristics are
                selected
              </p>

              {globalQuantityTiers.map((tier, index) => (
                <div
                  key={index}
                  className="flex gap-4 mb-4 items-center bg-white p-4 rounded-lg"
                >
                  <input
                    type="number"
                    placeholder="Min Quantity"
                    value={tier.minQuantity}
                    onChange={(e) =>
                      updateQuantityTier(index, "minQuantity", e.target.value)
                    }
                    className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-200"
                  />
                  <input
                    type="number"
                    placeholder="Max Quantity"
                    value={tier.maxQuantity}
                    onChange={(e) =>
                      updateQuantityTier(index, "maxQuantity", e.target.value)
                    }
                    className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-200"
                  />
                  <input
                    type="number"
                    placeholder="Price (€)"
                    value={tier.price}
                    onChange={(e) =>
                      updateQuantityTier(index, "price", e.target.value)
                    }
                    step="0.01"
                    className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-200"
                  />
                  {globalQuantityTiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuantityTier(index)}
                      className="px-4 py-2 bg-gradient-to-r from-red-400 to-pink-400 text-white rounded-lg hover:from-red-500 hover:to-pink-500 transition-all duration-300"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={() => addQuantityTier()}
                className="px-6 py-3 bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-xl hover:from-yellow-500 hover:to-orange-500 transition-all duration-300 font-semibold"
              >
                + Add Quantity Tier
              </button>
            </div>

            {/* Characteristics Section */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                🎯 Product Characteristics & Pricing
              </h3>

              <div className="flex flex-wrap gap-3 mb-6">
                <button
                  type="button"
                  onClick={() => addCharacteristic("size")}
                  className="px-4 py-2 bg-gradient-to-r from-blue-400 to-cyan-400 text-white rounded-lg hover:from-blue-500 hover:to-cyan-500 transition-all duration-300 font-semibold"
                >
                  + Add Size Options
                </button>
                <button
                  type="button"
                  onClick={() => addCharacteristic("material")}
                  className="px-4 py-2 bg-gradient-to-r from-green-400 to-emerald-400 text-white rounded-lg hover:from-green-500 hover:to-emerald-500 transition-all duration-300 font-semibold"
                >
                  + Add Material Options
                </button>
                <button
                  type="button"
                  onClick={() => addCharacteristic("weight")}
                  className="px-4 py-2 bg-gradient-to-r from-purple-400 to-pink-400 text-white rounded-lg hover:from-purple-500 hover:to-pink-500 transition-all duration-300 font-semibold"
                >
                  + Add Weight Options
                </button>
                <button
                  type="button"
                  onClick={() => addCharacteristic("other")}
                  className="px-4 py-2 bg-gradient-to-r from-gray-400 to-gray-600 text-white rounded-lg hover:from-gray-500 hover:to-gray-700 transition-all duration-300 font-semibold"
                >
                  + Add Custom Options
                </button>
              </div>

              {characteristics.map((char, charIndex) => (
                <div
                  key={charIndex}
                  className="bg-white rounded-xl p-6 mb-6 shadow-lg border-l-4 border-blue-400"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 mr-4">
                      <label className="block text-gray-700 font-semibold mb-2">
                        Characteristic Name
                      </label>
                      <input
                        type="text"
                        placeholder={`${
                          char.type.charAt(0).toUpperCase() + char.type.slice(1)
                        } options`}
                        value={char.name}
                        onChange={(e) =>
                          updateCharacteristic(
                            charIndex,
                            "name",
                            e.target.value
                          )
                        }
                        className="w-full p-3 border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-200"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCharacteristic(charIndex)}
                      className="px-4 py-2 bg-gradient-to-r from-red-400 to-pink-400 text-white rounded-lg hover:from-red-500 hover:to-pink-500 transition-all duration-300"
                    >
                      Remove Characteristic
                    </button>
                  </div>

                  {/* Size Options */}
                  {char.type === "size" && (
                    <div>
                      <h5 className="font-semibold text-gray-700 mb-3">
                        Size Options
                      </h5>
                      {char.sizeOptions.map((size, sizeIndex) => (
                        <div
                          key={sizeIndex}
                          className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50"
                        >
                          <div className="flex gap-4 mb-4 items-center">
                            <input
                              type="number"
                              placeholder="Value"
                              value={size.value}
                              onChange={(e) =>
                                updateSizeOption(
                                  charIndex,
                                  sizeIndex,
                                  "value",
                                  e.target.value
                                )
                              }
                              step="0.01"
                              className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                            />
                            <select
                              value={size.unit}
                              onChange={(e) =>
                                updateSizeOption(
                                  charIndex,
                                  sizeIndex,
                                  "unit",
                                  e.target.value
                                )
                              }
                              className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                            >
                              <option value="g">Grams (g)</option>
                              <option value="ml">Milliliters (ml)</option>
                              <option value="L">Liters (L)</option>
                              <option value="kg">Kilograms (kg)</option>
                            </select>
                            <input
                              type="number"
                              placeholder="Base Price (€)"
                              value={size.price}
                              onChange={(e) =>
                                updateSizeOption(
                                  charIndex,
                                  sizeIndex,
                                  "price",
                                  e.target.value
                                )
                              }
                              step="0.01"
                              className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                            />
                            {char.sizeOptions.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  removeSizeOption(charIndex, sizeIndex)
                                }
                                className="px-3 py-2 bg-red-400 text-white rounded-lg hover:bg-red-500 transition-colors"
                              >
                                ×
                              </button>
                            )}
                          </div>

                          {/* Quantity Tiers for this size */}
                          <div className="mt-4">
                            <h6 className="font-medium text-gray-600 mb-2">
                              Quantity Pricing for this Size
                            </h6>
                            {(size.quantityTiers || []).map(
                              (tier, tierIndex) => (
                                <div
                                  key={tierIndex}
                                  className="flex gap-2 mb-2"
                                >
                                  <input
                                    type="number"
                                    placeholder="Min Qty"
                                    value={tier.minQuantity}
                                    onChange={(e) =>
                                      updateQuantityTier(
                                        tierIndex,
                                        "minQuantity",
                                        e.target.value,
                                        charIndex,
                                        sizeIndex
                                      )
                                    }
                                    className="flex-1 p-2 border border-gray-200 rounded text-sm"
                                  />
                                  <input
                                    type="number"
                                    placeholder="Max Qty"
                                    value={tier.maxQuantity}
                                    onChange={(e) =>
                                      updateQuantityTier(
                                        tierIndex,
                                        "maxQuantity",
                                        e.target.value,
                                        charIndex,
                                        sizeIndex
                                      )
                                    }
                                    className="flex-1 p-2 border border-gray-200 rounded text-sm"
                                  />
                                  <input
                                    type="number"
                                    placeholder="Price"
                                    value={tier.price}
                                    onChange={(e) =>
                                      updateQuantityTier(
                                        tierIndex,
                                        "price",
                                        e.target.value,
                                        charIndex,
                                        sizeIndex
                                      )
                                    }
                                    step="0.01"
                                    className="flex-1 p-2 border border-gray-200 rounded text-sm"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeQuantityTier(
                                        tierIndex,
                                        charIndex,
                                        sizeIndex
                                      )
                                    }
                                    className="px-2 py-1 bg-red-400 text-white rounded text-sm hover:bg-red-500"
                                  >
                                    ×
                                  </button>
                                </div>
                              )
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                addQuantityTier(charIndex, sizeIndex)
                              }
                              className="text-sm px-3 py-1 bg-blue-400 text-white rounded hover:bg-blue-500"
                            >
                              + Add Quantity Tier
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addSizeOption(charIndex)}
                        className="px-4 py-2 bg-green-400 text-white rounded-lg hover:bg-green-500 transition-colors"
                      >
                        + Add Size
                      </button>
                    </div>
                  )}

                  {/* Material Options */}
                  {char.type === "material" && (
                    <div>
                      <h5 className="font-semibold text-gray-700 mb-3">
                        Material Options
                      </h5>
                      {char.materialOptions.map((material, materialIndex) => (
                        <div
                          key={materialIndex}
                          className="flex gap-4 mb-4 items-center bg-gray-50 p-4 rounded-lg"
                        >
                          <input
                            type="text"
                            placeholder="Material name (e.g., Glass)"
                            value={material.name}
                            onChange={(e) =>
                              updateMaterialOption(
                                charIndex,
                                materialIndex,
                                "name",
                                e.target.value
                              )
                            }
                            className="flex-[2] p-3 border border-gray-200 rounded-lg focus:border-green-400 focus:outline-none"
                          />
                          <input
                            type="number"
                            placeholder="Price modifier"
                            value={material.priceModifier}
                            onChange={(e) =>
                              updateMaterialOption(
                                charIndex,
                                materialIndex,
                                "priceModifier",
                                e.target.value
                              )
                            }
                            step="0.01"
                            className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-green-400 focus:outline-none"
                          />
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={material.isPercentage}
                              onChange={(e) =>
                                updateMaterialOption(
                                  charIndex,
                                  materialIndex,
                                  "isPercentage",
                                  e.target.checked
                                )
                              }
                              className="w-4 h-4 text-green-500 rounded focus:ring-green-400"
                            />
                            <span className="text-sm text-gray-600">Is %</span>
                          </label>
                          {char.materialOptions.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeMaterialOption(charIndex, materialIndex)
                              }
                              className="px-3 py-2 bg-red-400 text-white rounded-lg hover:bg-red-500 transition-colors"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addMaterialOption(charIndex)}
                        className="px-4 py-2 bg-green-400 text-white rounded-lg hover:bg-green-500 transition-colors"
                      >
                        + Add Material
                      </button>
                    </div>
                  )}

                  {/* Other Options (Weight, Custom) */}
                  {["weight", "other"].includes(char.type) && (
                    <div>
                      <h5 className="font-semibold text-gray-700 mb-3">
                        {char.type === "weight"
                          ? "Weight Options"
                          : "Custom Options"}
                      </h5>
                      {char.options.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50"
                        >
                          <div className="flex gap-4 mb-4 items-center">
                            <input
                              type="text"
                              placeholder="Option label (e.g., Light, Heavy)"
                              value={option.label}
                              onChange={(e) => {
                                const newOptions = [...char.options];
                                newOptions[optionIndex] = {
                                  ...option,
                                  label: e.target.value,
                                };
                                updateCharacteristic(
                                  charIndex,
                                  "options",
                                  newOptions
                                );
                              }}
                              className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                            />
                            <input
                              type="text"
                              placeholder="Value"
                              value={option.value}
                              onChange={(e) => {
                                const newOptions = [...char.options];
                                newOptions[optionIndex] = {
                                  ...option,
                                  value: e.target.value,
                                };
                                updateCharacteristic(
                                  charIndex,
                                  "options",
                                  newOptions
                                );
                              }}
                              className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                            />
                            <input
                              type="number"
                              placeholder="Base Price (€)"
                              value={option.price}
                              onChange={(e) => {
                                const newOptions = [...char.options];
                                newOptions[optionIndex] = {
                                  ...option,
                                  price: e.target.value,
                                };
                                updateCharacteristic(
                                  charIndex,
                                  "options",
                                  newOptions
                                );
                              }}
                              step="0.01"
                              className="flex-1 p-3 border border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                            />
                            {char.options.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newOptions = char.options.filter(
                                    (_, i) => i !== optionIndex
                                  );
                                  updateCharacteristic(
                                    charIndex,
                                    "options",
                                    newOptions
                                  );
                                }}
                                className="px-3 py-2 bg-red-400 text-white rounded-lg hover:bg-red-500 transition-colors"
                              >
                                ×
                              </button>
                            )}
                          </div>

                          {/* Quantity Tiers for this option */}
                          <div className="mt-4">
                            <h6 className="font-medium text-gray-600 mb-2">
                              Quantity Pricing for this Option
                            </h6>
                            {(option.quantityTiers || []).map(
                              (tier, tierIndex) => (
                                <div
                                  key={tierIndex}
                                  className="flex gap-2 mb-2"
                                >
                                  <input
                                    type="number"
                                    placeholder="Min Qty"
                                    value={tier.minQuantity}
                                    onChange={(e) => {
                                      const newOptions = [...char.options];
                                      const newTiers = [
                                        ...(option.quantityTiers || []),
                                      ];
                                      newTiers[tierIndex] = {
                                        ...tier,
                                        minQuantity: e.target.value,
                                      };
                                      newOptions[optionIndex] = {
                                        ...option,
                                        quantityTiers: newTiers,
                                      };
                                      updateCharacteristic(
                                        charIndex,
                                        "options",
                                        newOptions
                                      );
                                    }}
                                    className="flex-1 p-2 border border-gray-200 rounded text-sm"
                                  />
                                  <input
                                    type="number"
                                    placeholder="Max Qty"
                                    value={tier.maxQuantity}
                                    onChange={(e) => {
                                      const newOptions = [...char.options];
                                      const newTiers = [
                                        ...(option.quantityTiers || []),
                                      ];
                                      newTiers[tierIndex] = {
                                        ...tier,
                                        maxQuantity: e.target.value,
                                      };
                                      newOptions[optionIndex] = {
                                        ...option,
                                        quantityTiers: newTiers,
                                      };
                                      updateCharacteristic(
                                        charIndex,
                                        "options",
                                        newOptions
                                      );
                                    }}
                                    className="flex-1 p-2 border border-gray-200 rounded text-sm"
                                  />
                                  <input
                                    type="number"
                                    placeholder="Price"
                                    value={tier.price}
                                    onChange={(e) => {
                                      const newOptions = [...char.options];
                                      const newTiers = [
                                        ...(option.quantityTiers || []),
                                      ];
                                      newTiers[tierIndex] = {
                                        ...tier,
                                        price: e.target.value,
                                      };
                                      newOptions[optionIndex] = {
                                        ...option,
                                        quantityTiers: newTiers,
                                      };
                                      updateCharacteristic(
                                        charIndex,
                                        "options",
                                        newOptions
                                      );
                                    }}
                                    step="0.01"
                                    className="flex-1 p-2 border border-gray-200 rounded text-sm"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newOptions = [...char.options];
                                      const newTiers = (
                                        option.quantityTiers || []
                                      ).filter((_, i) => i !== tierIndex);
                                      newOptions[optionIndex] = {
                                        ...option,
                                        quantityTiers: newTiers,
                                      };
                                      updateCharacteristic(
                                        charIndex,
                                        "options",
                                        newOptions
                                      );
                                    }}
                                    className="px-2 py-1 bg-red-400 text-white rounded text-sm hover:bg-red-500"
                                  >
                                    ×
                                  </button>
                                </div>
                              )
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                const newOptions = [...char.options];
                                const newTiers = [
                                  ...(option.quantityTiers || []),
                                  {
                                    minQuantity: "",
                                    maxQuantity: "",
                                    price: "",
                                  },
                                ];
                                newOptions[optionIndex] = {
                                  ...option,
                                  quantityTiers: newTiers,
                                };
                                updateCharacteristic(
                                  charIndex,
                                  "options",
                                  newOptions
                                );
                              }}
                              className="text-sm px-3 py-1 bg-purple-400 text-white rounded hover:bg-purple-500"
                            >
                              + Add Quantity Tier
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const newOptions = [
                            ...char.options,
                            {
                              label: "",
                              value: "",
                              price: "",
                              quantityTiers: [],
                            },
                          ];
                          updateCharacteristic(
                            charIndex,
                            "options",
                            newOptions
                          );
                        }}
                        className="px-4 py-2 bg-purple-400 text-white rounded-lg hover:bg-purple-500 transition-colors"
                      >
                        + Add {char.type === "weight" ? "Weight" : "Custom"}{" "}
                        Option
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pricing Examples */}
            <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-6 border border-green-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Pricing Examples
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-semibold text-green-600 mb-2">
                    Simple Product
                  </h4>
                  <p className="text-gray-600">
                    Base price only, or with global quantity tiers
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-600 mb-2">
                    Size-Based Pricing
                  </h4>
                  <p className="text-gray-600">
                    Different prices for 100ml, 250ml, 500ml sizes
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-600 mb-2">
                    Material + Size
                  </h4>
                  <p className="text-gray-600">
                    Glass bottle adds 2 euro, Plastic adds 10%
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-semibold text-orange-600 mb-2">
                    Quantity Tiers
                  </h4>
                  <p className="text-gray-600">
                    1-50: 10 euro, 51-100: 8.50 euro, 101+: 7 euro
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xl font-bold rounded-2xl hover:from-blue-600 hover:to-cyan-600 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? "Creating Product..." : "Create Product"}
            </button>
          </div>

          {/* Message Display */}
          {message.content && (
            <div
              className={`mt-6 p-4 rounded-xl font-semibold text-center ${
                message.type === "success"
                  ? "bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200"
                  : "bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200"
              }`}
            >
              {message.content}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddProductForm;
