import Image from "next/image";

export function AccountArtwork({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <aside className="account-visual">
      <Image
        className="account-visual-mountain"
        src="/Triumphant%20Mountain%20Vista%20Adventure.png"
        alt=""
        fill
        priority
        sizes="(max-width: 860px) 100vw, 48vw"
      />
      <div className="account-visual-shade" />
      <div className="account-visual-copy">
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="account-visual-growth">
        <Image
          src="/Holographic%20Growth%20Chart%20Tablet.png"
          alt=""
          width={1163}
          height={703}
          sizes="(max-width: 860px) 75vw, 34vw"
        />
      </div>
    </aside>
  );
}
