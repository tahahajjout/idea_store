import Image from "next/image";

// Client monogram, recoloured to brown-900 on a transparent background so it reads on the
// header's beige glass. Decorative: the link around it carries the name ("Idea, home").
export default function Logo() {
  return <Image src="/logo.png" alt="" width={240} height={150} priority className="h-9 w-auto md:h-12" />;
}
