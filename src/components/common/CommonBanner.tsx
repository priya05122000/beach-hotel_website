import Image from "next/image";

const CommonBanner = ({
  title,
  eyebrow,
  src = "/home/hotel-poolside-exterior-dusk.webp",
  alt,
  className = "h-[50vh]",
}: {
  title: string;
  eyebrow?: string;
  src?: string;
  alt?: string;
  className?: string;
}) => {
  return (
    <div className="relative w-full">
      <Image
        src={src}
        alt={alt ?? title}
        width={1600}
        height={900}
        quality={90}
        sizes="100vw"
        className={`object-cover ${className}`}
      />
      <div className="absolute inset-x-6 z-10 bottom-10 flex flex-col items-center text-center text-white">
        {eyebrow && (
          <p className="type-body-sm tracking-widest uppercase">{eyebrow}</p>
        )}
        {/* <h1 className="type-body-xl font-semibold">{title}</h1> */}
        <h1 className="mt-2 text-white type-h2">
          {title}
        </h1>
      </div>
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
    </div>
  );
};

export default CommonBanner;
