import { useState } from "react";
import { FiImage } from "react-icons/fi";

// React owns the fallback; a new URL gets a fresh image state automatically.
function ImageContent({ src, alt, className, fallbackClassName, loading, decoding }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return (
    <div className={fallbackClassName || "flex h-full w-full items-center justify-center bg-[#efe8dc] text-[#8c6d53] dark:bg-[#14100e] dark:text-[#b39276]"}>
      <div className="flex flex-col items-center gap-2 px-4 text-center text-[#8c6d53] dark:text-[#b39276]">
        <FiImage size={28} aria-hidden="true" />
        <span className="text-xs">Image not available</span>
      </div>
    </div>
  );
  return <img src={src} alt={alt || "Product image"} className={className} loading={loading} decoding={decoding} onError={() => setFailed(true)} />;
}

export default function CatalogueImage({ loading = "lazy", decoding = "async", ...props }) {
  return <ImageContent key={props.src || "empty"} {...props} loading={loading} decoding={decoding} />;
}
