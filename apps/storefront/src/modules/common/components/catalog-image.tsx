"use client"

import Image, { ImageProps } from "next/image"
import { useState } from "react"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

export default function CatalogImage({
  src,
  alt,
  onError,
  ...props
}: ImageProps) {
  const [failed, setFailed] = useState<ImageProps["src"]>()
  if (failed === src) {
    return (
      <div
        className="spd-image-placeholder"
        role="img"
        aria-label="Foto niet beschikbaar"
      >
        <PlaceholderImage size={32} />
      </div>
    )
  }
  const optimize =
    typeof src === "string" &&
    src.startsWith("https://files.smartpowerdeals.nl/medusa-files/")
  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      unoptimized={!optimize}
      onError={(event) => {
        setFailed(src)
        onError?.(event)
      }}
    />
  )
}
