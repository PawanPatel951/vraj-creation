
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useParams } from "react-router-dom";

import {
  FiX,
  FiSave,
  FiImage,
  FiUpload,
  FiCheckCircle,
  FiAlertCircle,
  FiPackage,
  FiLink,
  FiLoader,
} from "react-icons/fi";

import AdminLayout from "../components/AdminLayout";
import { productAdminAPI } from "../services/api";

// ==========================================
// CONFIGURATION
// ==========================================

const CATEGORY_OPTIONS = [
  "home decor",
  "wall decor",
  "table decor",
  "resin art",
  "ethnic furnishing",
  "desk accessories",
];

const SIZE_UNITS = ["cm", "inch", "mm", "ft"];

const blankForm = {
  name: "",
  sku: "",
  hsnCode: "",
  category: "",
  subcategory: "",
  length: "",
  breadth: "",
  height: "",
  sizeUnit: "cm",
  description: "",
  sellingPrice: "",
  stock: "",
  minimumStock: "5",
  status: "active",
  image: "",
};

// ==========================================
// STYLES
// ==========================================

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8f3424] focus:ring-2 focus:ring-[#8f3424]/10 dark:border-[#44342a] dark:bg-[#18120f] dark:text-[#f3e5d4]";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#38271d] dark:text-[#f3e5d4]";

const sectionClass =
  "rounded-2xl border border-[#eadbc7] bg-white p-4 sm:p-6 dark:border-[#33251d] dark:bg-[#211914]";

// ==========================================
// HELPERS
// ==========================================

const normalizeSku = (value = "") =>
  String(value)
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9-]/g, "")
    .replace(/-+/g, "-");

const normalizeHsn = (value = "") =>
  String(value)
    .replace(/\D/g, "")
    .slice(0, 8);

const getProductImage = (image = "") => {
  const value = String(image || "").trim();

  if (!value) return "";

  if (
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  if (
    /^[a-z][a-z0-9+.-]*:/i.test(value) ||
    value.startsWith("//")
  ) {
    return "";
  }

  return value.startsWith("/")
    ? value
    : `/${value}`;
};

const parseSize = (size = "") => {
  const value = String(size || "").trim();

  const unitMatch = value.match(
    /(cm|inch|mm|ft)\s*$/i
  );

  const dimensions = value
    .replace(/(cm|inch|mm|ft)\s*$/i, "")
    .trim()
    .split(/\s*[×xX*]\s*/);

  return {
    length: dimensions[0] || "",
    breadth: dimensions[1] || "",
    height: dimensions[2] || "",
    sizeUnit: unitMatch
      ? unitMatch[1].toLowerCase()
      : "cm",
  };
};

const buildSize = (form) => {
  const parts = [
    form.length,
    form.breadth,
    form.height,
  ].filter(
    (value) =>
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
  );

  return parts.length
    ? `${parts.join(" × ")} ${form.sizeUnit}`
    : "";
};

// ==========================================
// EDIT PRODUCT
// ==========================================

export default function EditProduct({
  productId,
  onClose,
  onSaved,
  embedded = false,
}) {
  const navigate = useNavigate();
  const params = useParams();

  const id = productId ?? params.id;

  const [form, setForm] = useState(blankForm);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageError, setImageError] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ========================================
  // CLOSE POPUP
  // ========================================

  const closePopup = () => {
    if (saving) return;

    if (typeof onClose === "function") {
      onClose();
    } else {
      navigate("/admin/products");
    }
  };

  // ========================================
  // BODY SCROLL LOCK
  // ========================================

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  // ========================================
  // ESC KEY
  // ========================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && !saving) {
        if (typeof onClose === "function") {
          onClose();
        } else {
          navigate("/admin/products");
        }
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [saving, navigate, onClose]);

  // ========================================
  // IMAGE PREVIEW CLEANUP
  // ========================================

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // ========================================
  // LOAD PRODUCT
  // ========================================

  useEffect(() => {
    let mounted = true;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setLoaded(false);
        setError("");

        if (!id) {
          throw new Error("Product ID is missing.");
        }

        let response;

        if (
          typeof productAdminAPI.getById === "function"
        ) {
          response = await productAdminAPI.getById(id);
        } else if (
          typeof productAdminAPI.get === "function"
        ) {
          response = await productAdminAPI.get(id);
        } else {
          const { default: api } = await import(
            "../services/api"
          );

          response = await api.get(
            `/products/${encodeURIComponent(id)}`
          );
        }

        if (!mounted) return;

        const result = response?.data ?? response;

        if (result?.success === false) {
          throw new Error(
            result.message || "Unable to load product."
          );
        }

        const product =
          result?.product ||
          result?.data?.product ||
          result?.data ||
          result;

        if (!product || !product.sku) {
          throw new Error("Product not found.");
        }

        const parsedSize = parseSize(product.size);

        setForm({
          name: String(product.name || ""),
          sku: normalizeSku(product.sku || ""),
          hsnCode: normalizeHsn(product.hsnCode || ""),
          category: String(product.category || ""),
          subcategory: String(product.subcategory || ""),

          length:
            product.length ?? parsedSize.length,

          breadth:
            product.breadth ?? parsedSize.breadth,

          height:
            product.height ?? parsedSize.height,

          sizeUnit:
            product.sizeUnit || parsedSize.sizeUnit,

          description:
            String(product.description || ""),

          sellingPrice:
            product.sellingPrice ?? product.price ?? "",

          stock: product.stock ?? "",
          minimumStock: product.minimumStock ?? 5,

          status:
            product.status === "inactive"
              ? "inactive"
              : "active",

          image: String(
            product.image || product.imageUrl || ""
          ),
        });

        setImageFile(null);
        setImagePreview("");
        setImageError(false);
        setLoaded(true);
      } catch (err) {
        if (mounted) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Failed to load product."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      mounted = false;
    };
  }, [id]);

  // ========================================
  // HANDLE INPUT
  // ========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "sku") {
      updatedValue = normalizeSku(value);
    }

    if (name === "hsnCode") {
      updatedValue = normalizeHsn(value);
    }

    if (name === "image") {
      setImageFile(null);
      setImagePreview("");
      setImageError(false);
    }

    setForm((previous) => ({
      ...previous,
      [name]: updatedValue,
    }));

    setError("");
    setSuccess("");
  };

  // ========================================
  // IMAGE FILE SELECT
  // ========================================

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageError(false);
    setError("");
    setSuccess("");

    event.target.value = "";
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
    setImageError(false);

    setForm((previous) => ({
      ...previous,
      image: "",
    }));
  };

  const previewSource =
    imagePreview || getProductImage(form.image);

  // ========================================
  // VALIDATION
  // ========================================

  const validateForm = () => {
    if (!form.name.trim()) {
      return "Product name is required.";
    }

    if (!form.sku.trim()) {
      return "SKU is required.";
    }

    if (!CATEGORY_OPTIONS.includes(form.category)) {
      return "Please select a valid category.";
    }

    if (
      form.hsnCode &&
      ![4, 6, 8].includes(form.hsnCode.length)
    ) {
      return "HSN Code must be 4, 6 or 8 digits.";
    }

    if (
      form.sellingPrice === "" ||
      !Number.isFinite(Number(form.sellingPrice)) ||
      Number(form.sellingPrice) < 0
    ) {
      return "Please enter a valid selling price.";
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      return "Please enter a valid stock quantity.";
    }

    if (
      form.minimumStock === "" ||
      !Number.isInteger(Number(form.minimumStock)) ||
      Number(form.minimumStock) < 0
    ) {
      return "Please enter a valid minimum stock.";
    }

    if (
      form.image.trim() &&
      !getProductImage(form.image)
    ) {
      return "Please enter a valid image URL or path.";
    }

    return "";
  };

  // ========================================
  // UPDATE PRODUCT
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || !loaded) return;

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    // Google Sheets stores the image URL as text.
    // A selected local file requires an upload service.

    if (imageFile) {
      setError(
        "Local image selected. Please upload it to an image hosting service and paste its public image URL before saving."
      );
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();

      data.append("name", form.name.trim());
      data.append("sku", normalizeSku(form.sku));
      data.append("hsnCode", form.hsnCode.trim());

      data.append("category", form.category);
      data.append("subcategory", form.subcategory.trim());

      data.append("size", buildSize(form));

      data.append("length", form.length);
      data.append("breadth", form.breadth);
      data.append("height", form.height);
      data.append("sizeUnit", form.sizeUnit);

      data.append("description", form.description.trim());

      data.append(
        "sellingPrice",
        String(Number(form.sellingPrice))
      );

      data.append("stock", String(Number(form.stock)));

      data.append(
        "minimumStock",
        String(Number(form.minimumStock))
      );

      data.append("status", form.status);

      // Image URL / path stored as text
      data.append("image", form.image.trim());

      let response;

      if (
        typeof productAdminAPI.update === "function"
      ) {
        response = await productAdminAPI.update(id, data);
      } else {
        const { default: api } = await import(
          "../services/api"
        );

        response = await api.put(
          `/products/${encodeURIComponent(id)}`,
          data
        );
      }

      const result = response?.data ?? response;

      if (result?.success === false) {
        throw new Error(
          result.message || "Product update failed."
        );
      }

      setSuccess("Product updated successfully.");

      if (typeof onSaved === "function") {
        await onSaved();
      }

      if (typeof onClose === "function") {
        onClose();
      } else {
        navigate("/admin/products");
      }
    } catch (err) {
      console.error("Update Product Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // POPUP UI
  // ========================================

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 p-2 backdrop-blur-sm sm:p-5"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closePopup();
        }
      }}
    >
      <style>{`
        @keyframes productModalIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .product-modal {
          animation: productModalIn .25s ease-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .product-modal {
            animation: none;
          }
        }
      `}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-product-title"
        className="product-modal relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#f7efe3] text-[#38271d] shadow-2xl dark:bg-[#15100d] dark:text-[#f3e5d4]"
      >
        {/* POPUP HEADER */}

        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#eadbc7] bg-white px-4 py-4 dark:border-[#33251d] dark:bg-[#211914] sm:px-6">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#8f3424] text-white">
              <FiPackage size={22} />
            </div>

            <div>
              <h2
                id="edit-product-title"
                className="text-lg font-bold sm:text-xl"
              >
                Edit Product
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                Manage product information and inventory
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close popup"
            disabled={saving}
            onClick={closePopup}
            className="rounded-xl bg-gray-100 p-2.5 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-50 dark:bg-[#33251d]"
          >
            <FiX size={22} />
          </button>
        </header>

        {/* ERROR / SUCCESS */}

        {error && (
          <div
            role="alert"
            className="mx-4 mt-4 flex shrink-0 items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            <FiAlertCircle
              size={20}
              className="shrink-0"
            />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mx-4 mt-4 flex shrink-0 items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            <FiCheckCircle size={20} />
            {success}
          </div>
        )}

        {/* POPUP BODY */}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
              <FiLoader
                size={36}
                className="animate-spin text-[#8f3424]"
              />

              <p className="text-sm text-gray-500">
                Loading product details...
              </p>
            </div>
          ) : loaded ? (
            <form
              id="edit-product-form"
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* PRODUCT IMAGE */}

              <section className={sectionClass}>

                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                  <FiImage className="text-[#8f3424]" />
                  Product Image
                </h3>

                <div className="grid gap-5 md:grid-cols-[240px_1fr]">

                  {/* IMAGE PREVIEW */}

                  <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-[#44342a] dark:bg-[#18120f]">

                    {previewSource && !imageError ? (
                      <>
                        <img
                          key={previewSource}
                          src={previewSource}
                          alt={form.name || "Product preview"}
                          onError={() => setImageError(true)}
                          className="h-[220px] w-full object-contain p-3"
                        />

                        <button
                          type="button"
                          aria-label="Remove image"
                          onClick={removeImage}
                          className="absolute right-3 top-3 rounded-full bg-red-600 p-2 text-white shadow-md hover:bg-red-700"
                        >
                          <FiX size={17} />
                        </button>
                      </>
                    ) : (
                      <div className="p-5 text-center text-gray-400">
                        <FiImage
                          size={42}
                          className="mx-auto mb-3"
                        />

                        <p className="text-sm">
                          {imageError
                            ? "Image could not be loaded"
                            : "No image selected"}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">

                    {/* IMAGE TEXT TYPE */}

                    <div>
                      <label
                        htmlFor="product-image-url"
                        className={labelClass}
                      >
                        Image URL / Image Path
                      </label>

                      <div className="relative">
                        <FiLink className="absolute left-4 top-4 text-gray-400" />

                        <input
                          id="product-image-url"
                          type="text"
                          name="image"
                          value={form.image}
                          onChange={handleChange}
                          placeholder="https://example.com/image.webp"
                          className={`${inputClass} pl-11`}
                        />
                      </div>

                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        Paste a public image URL or existing
                        website image path.
                      </p>
                    </div>

                    {/* IMAGE FILE TYPE */}

                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-5 text-center transition hover:border-[#8f3424] dark:border-[#44342a] dark:bg-[#18120f]">

                      <FiUpload
                        size={25}
                        className="mb-2 text-[#8f3424]"
                      />

                      <span className="text-sm font-semibold">
                        Choose Image File
                      </span>

                      <span className="mt-1 text-xs text-gray-500">
                        JPG, PNG, WEBP • Maximum 5MB
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>

                    {imageFile && (
                      <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-[#33251d] dark:text-amber-300">

                        Selected: {imageFile.name}

                        <p className="mt-1">
                          File preview only. Paste a hosted image
                          URL to save it in Google Sheets.
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview("");
                            setImageError(false);
                          }}
                          className="mt-2 font-semibold underline"
                        >
                          Cancel file selection
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* BASIC INFORMATION */}

              <section className={sectionClass}>

                <h3 className="mb-5 text-lg font-semibold">
                  Basic Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label htmlFor="product-sku" className={labelClass}>
                      SKU *
                    </label>

                    <input
                      id="product-sku"
                      type="text"
                      name="sku"
                      value={form.sku}
                      onChange={handleChange}
                      placeholder="VRJ-1001"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="product-hsn" className={labelClass}>
                      HSN Code
                    </label>

                    <input
                      id="product-hsn"
                      type="text"
                      inputMode="numeric"
                      name="hsnCode"
                      value={form.hsnCode}
                      onChange={handleChange}
                      maxLength={8}
                      placeholder="HSN Code"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="product-name" className={labelClass}>
                      Product Name *
                    </label>

                    <input
                      id="product-name"
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter product name"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="product-category" className={labelClass}>
                      Category *
                    </label>

                    <select
                      id="product-category"
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      className={`${inputClass} capitalize`}
                    >
                      <option value="">
                        Select Category
                      </option>

                      {CATEGORY_OPTIONS.map((category) => (
                        <option
                          key={category}
                          value={category}
                        >
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="product-subcategory" className={labelClass}>
                      Subcategory
                    </label>

                    <input
                      id="product-subcategory"
                      type="text"
                      name="subcategory"
                      value={form.subcategory}
                      onChange={handleChange}
                      placeholder="Enter subcategory"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* PRODUCT SIZE */}

              <section className={sectionClass}>

                <h3 className="mb-5 text-lg font-semibold">
                  Product Dimensions
                </h3>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

                  {["length", "breadth", "height"].map(
                    (field) => (
                      <div key={field}>
                        <label
                          htmlFor={`product-${field}`}
                          className={`${labelClass} capitalize`}
                        >
                          {field}
                        </label>

                        <input
                          id={`product-${field}`}
                          type="number"
                          name={field}
                          min="0"
                          step="any"
                          value={form[field]}
                          onChange={handleChange}
                          placeholder="0"
                          className={inputClass}
                        />
                      </div>
                    )
                  )}

                  <div>
                    <label htmlFor="product-unit" className={labelClass}>
                      Unit
                    </label>

                    <select
                      id="product-unit"
                      name="sizeUnit"
                      value={form.sizeUnit}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {SIZE_UNITS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {buildSize(form) && (
                  <div className="mt-4 rounded-xl bg-[#f7efe3] p-3 text-sm dark:bg-[#18120f]">

                    <strong>Size Preview:</strong>{" "}
                    {buildSize(form)}
                  </div>
                )}
              </section>

              {/* PRICE AND STOCK */}

              <section className={sectionClass}>

                <h3 className="mb-5 text-lg font-semibold">
                  Price & Inventory
                </h3>

                <div className="grid gap-4 sm:grid-cols-3">

                  <div>
                    <label htmlFor="product-price" className={labelClass}>
                      Selling Price (₹) *
                    </label>

                    <input
                      id="product-price"
                      type="number"
                      name="sellingPrice"
                      value={form.sellingPrice}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="product-stock" className={labelClass}>
                      Stock Quantity *
                    </label>

                    <input
                      id="product-stock"
                      type="number"
                      name="stock"
                      value={form.stock}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="product-min-stock" className={labelClass}>
                      Minimum Stock
                    </label>

                    <input
                      id="product-min-stock"
                      type="number"
                      name="minimumStock"
                      value={form.minimumStock}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* ADDITIONAL DETAILS */}

              <section className={sectionClass}>

                <h3 className="mb-5 text-lg font-semibold">
                  Additional Information
                </h3>

                <div className="space-y-4">

                  <div>
                    <label htmlFor="product-status" className={labelClass}>
                      Product Status
                    </label>

                    <select
                      id="product-status"
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="product-description" className={labelClass}>
                      Product Description
                    </label>

                    <textarea
                      id="product-description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={5}
                      placeholder="Enter product description..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>
              </section>
            </form>
          ) : (
            <div className="py-16 text-center text-gray-500">
              Unable to load product details.
            </div>
          )}
        </div>

        {/* STICKY POPUP FOOTER */}

        <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-[#eadbc7] bg-white px-4 py-4 dark:border-[#33251d] dark:bg-[#211914] sm:flex-row sm:items-center sm:justify-between sm:px-6">

          <p className="hidden text-xs text-gray-500 sm:block">
            * Required fields
          </p>

          <div className="flex gap-3">

            <button
              type="button"
              onClick={closePopup}
              disabled={saving}
              className="flex-1 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold transition hover:bg-gray-100 disabled:opacity-50 dark:border-[#44342a] dark:hover:bg-[#33251d] sm:flex-none"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="edit-product-form"
              disabled={loading || saving || !loaded}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#8f3424] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#713622] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              {saving ? (
                <>
                  <FiLoader className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <FiSave size={17} />
                  Update Product
                </>
              )}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );

  const popup = createPortal(modal, document.body);

  if (embedded) {
    return popup;
  }

  return <AdminLayout>{popup}</AdminLayout>;
}
