import Image from "next/image"

type RainfallLogoMarkProps = {
  size?: number
  className?: string
  imageClassName?: string
  priority?: boolean
}

export function RainfallLogoMark({
  size = 36,
  className = "",
  imageClassName = "",
  priority = false,
}: RainfallLogoMarkProps) {
  return (
    <span
      className={`rainfall-logo-spin-target grid shrink-0 place-items-center overflow-hidden ${className}`}
      style={{ width: size, height: size }}
      aria-label="Rainfall"
      role="img"
    >
      <Image
        src="/Logo.png"
        alt=""
        width={size}
        height={size}
        className={`h-full w-full scale-[1.9] object-cover object-center translate-y-[8.5%] ${imageClassName}`}
        priority={priority}
      />
    </span>
  )
}
