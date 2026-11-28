import Image from "next/image";
import Link from "next/link";

type CollectionCardProps = {
  name: string;
  slug: string;
  image: string;
  description?: string;
  large?: boolean;
};

export default function CollectionCard({ name, slug, image, description, large }: CollectionCardProps) {
  return (
    <Link href={`/collections/${slug}`} className="group block">
      <div className={`relative overflow-hidden rounded-xl bg-cream-dark ${large ? "aspect-[4/5]" : "aspect-square"}`}>
        <Image
          src={image}
          alt={name}
          fill
          sizes={large ? "(max-width: 768px) 100vw, 33vw" : "(max-width: 768px) 50vw, 16vw"}
          className="object-cover product-image-hover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          <h3 className="font-heading text-xl sm:text-2xl font-semibold text-white">{name}</h3>
          {description && (
            <p className="text-white/80 text-sm mt-1 line-clamp-2">{description}</p>
          )}
          {large && (
            <span className="inline-block mt-3 text-sm text-white/90 border-b border-white/50 pb-0.5 group-hover:border-terracotta transition-colors">
              Explore →
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
